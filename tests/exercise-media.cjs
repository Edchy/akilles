const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const { createMediaHandler } = require("../server/media.cjs");
const clips = require("../src/data/ymove-clips.json");
const env = { KLAY_MEDIA: "ymove", YMOVE_API_KEY: "test-secret", KLAY_WEB_ORIGIN: "https://app.example.org" };
const origin = "https://media.example.org";
const path = "/v1/exercise-media";
const json = data => ({ ok: true, json: async () => ({ data }) });

async function call(handler, move, { method = "GET", headers = { "x-klay-media": "1" } } = {}) {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    writeHead(status) { this.status = status; },
    end(body) { this.body = body && JSON.parse(body); },
  };
  await handler({ method, headers, url: path + (move ? "/" + move : "") }, res);
  assert.ok(!JSON.stringify(res).includes(env.YMOVE_API_KEY));
  return res;
}

test("unconfigured backend is Klay-only, including with a stray key", async () => {
  for (const settings of [{}, { ...env, KLAY_MEDIA: "klay" }, { ...env, YMOVE_API_KEY: "" }]) {
    const handler = createMediaHandler({ env: settings, request: assert.fail });
    assert.deepEqual((await call(handler)).body, { mode: "klay" });
    assert.equal((await call(handler, "bench")).status, 403);
  }
});

test("active accounts only, no video requests when checking subscription, no billing data exposed", async () => {
  for (const [status, trialEndsAt, mode] of [
    ["active", null, "ymove"], ["trial", "2099-01-01", "ymove"], ["trial", "2005-01-01", "klay"],
    ["trial", "invalid", "klay"], ["expired", null, "klay"], ["canceled", null, "klay"],
  ]) {
    const calls = [];
    const handler = createMediaHandler({ env, request: async (url, options) => {
      calls.push(url);
      assert.equal(options.headers["X-API-Key"], env.YMOVE_API_KEY);
      return json({ status, trialEndsAt, minutesRemaining: 987 });
    }});
    const responses = await Promise.all([call(handler), call(handler)]);
    for (const r of responses) assert.deepEqual(r.body, { mode });
    if (mode === "klay") assert.equal((await call(handler, "bench")).status, 403);
    assert.deepEqual(calls, ["https://exercise-api.ymove.app/api/v2/usage"]);
  }
  const offline = createMediaHandler({ env, request: async () => { throw Error("offline"); } });
  assert.equal((await call(offline)).body.mode, "klay");
});

test("media requests require a known exercise, expected header and allowed web origin", async () => {
  const handler = createMediaHandler({ env, request: assert.fail });
  const allowed = await call(handler, "bench", { method:"OPTIONS", headers:{ origin:env.KLAY_WEB_ORIGIN } });
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers["Access-Control-Allow-Origin"], env.KLAY_WEB_ORIGIN);
  assert.equal((await call(handler, "bench", { headers: {} })).status, 403);
  assert.equal((await call(handler, "bench", { headers: { origin: origin, "x-klay-media": "1" } })).status, 403);
  assert.equal((await call(handler, "bench", { method: "POST" })).status, 405);
  for (const id of ["../bench", "bench?src=test", "__proto__", clips.bench, "made_up"]) {
    assert.equal((await call(handler, id)).status, 404);
  }
});

test("concurrent video lookups coalesce and only return a signed URL, with a per-process budget", async () => {
  const stream = "https://cdn.example.org/demo.mp4";
  let uses = 0;
  const handler = createMediaHandler({
    env: { ...env, KLAY_MEDIA_REQUESTS_PER_MINUTE: "1" },
    request: async (url, options) => {
      if (url.endsWith("/usage")) return json({status:"active"});
      assert.equal(url, "https://exercise-api.ymove.app/api/v2/exercises/" + clips.bench);
      assert.equal(options.redirect, "error");
      uses++;
      return json({ id: clips.bench, videoUrl: stream, privateData: "test-secret" });
    },
  });
  const both = await Promise.all([call(handler,"bench"),call(handler,"bench")]);
  for(const r of both){
    assert.deepEqual(r.body, {url: stream});
    assert.match(r.headers["Cache-Control"], /no-store/);
  }
  assert.equal((await call(handler,"bench")).status,429);
  assert.equal(uses,1);
});

test("wrong clip, unsafe links, quota exhaustion and upstream errors stay private", async () => {
  for (const data of [
    {id:clips.cat_cow,videoUrl:"https://cdn.example.org/demo.mp4"},
    {id:clips.bench,videoUrl:"http://example.org"},
    {id:clips.bench,videoUrl:"https://user:pass@example.org"},
    {id:clips.bench},
    null,
  ]) {
    const handler = createMediaHandler({ env, request: async url => {
      if (url.endsWith("/usage")) return json({status:"active"});
      if (!data) throw Error(env.YMOVE_API_KEY);
      return json(data);
    }});
    const r = await call(handler,"bench");
    assert.equal(r.status,503);
    assert.equal(r.body,undefined);
  }
});

function client(value, request, dev = false){
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync("src/lib/exercise-media.ts", "utf8"), {
    compilerOptions:{ module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2020 },
  }).outputText;
  const context = {
    __DEV__: dev, exports, fetch: request, URL, AbortController, setTimeout, clearTimeout,
    process: { env: { EXPO_PUBLIC_KLAY_MEDIA_ORIGIN:value, EXPO_PUBLIC_YMOVE_PREVIEW:"1" } },
  };
  vm.runInNewContext(code,context);
  return exports;
}

test("default, bad server config and local previews do not depend on a hosted service",async()=>{
  for(const url of [undefined, "", "http://example.org", "https://key@example.org","https://example.org/secret","garbage"]){
    const c = client(url,assert.fail);
    await c.initializeExerciseMedia();
    assert.equal(c.ymoveMode,false);
    assert.equal(c.mediaEndpoint,null);
  }
  const local = client(origin,assert.fail,true);
  await local.initializeExerciseMedia();
  assert.equal(local.ymoveMode,true);
  assert.equal(local.mediaEndpoint,null);
});

test("the app chooses one style at launch, staying local after network failures", async()=>{
  for(const mode of ["ymove","klay","unknown",null]){
    let calls = 0;
    const c = client(origin,async url=>{
      calls++;
      assert.equal(url,origin+path);
      if(!mode)throw Error("offline");
      return {ok:true,json:async()=>({mode})};
    });
    await Promise.all([c.initializeExerciseMedia(), c.initializeExerciseMedia()]);
    assert.equal(calls,1);
    assert.equal(c.ymoveMode,mode==="ymove");
  }
});
