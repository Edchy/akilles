const test = require("node:test");
const assert = require("node:assert/strict");
const preview = require("../scripts/ymove-preview.cjs");

async function request(handle, move, headers = { "x-klay-preview": "1" }) {
  const res = {
    status: 200, headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    writeHead(status) { this.status = status; return this; },
    end(body) { this.body = body; },
  };
  await handle({ method: "GET", headers, url: "/__klay/ymove/" + move }, res);
  return res;
}

test("trial only permits the two move IDs and rejects cross-origin requests", async () => {
  const handle = preview(assert.fail, assert.fail);
  for (const move of ["", "other", "cat_cow?extra=true", "../hip_switch"]) {
    assert.equal((await request(handle, move)).status, 404);
  }
  assert.equal((await request(handle, "cat_cow", {})).status, 404);
  assert.equal((await request(handle, "cat_cow", {
    "x-klay-preview": "1", host: "localhost:8082", origin: "https://example.org",
  })).status, 404);
});

test("repeated loads share a lookup per clip without persisting responses", async () => {
  const ids = [];
  const handle = preview(assert.fail, async id => { ids.push(id); return "https://example.org/" + id; });
  const result = await Promise.all(["hip_switch", "cat_cow", "hip_switch"].map(m => request(handle, m)));
  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1]);
  assert.equal(result[0].body, result[2].body);
  assert.equal(result[0].headers["Cache-Control"], "no-store");
});

test("upstream errors stay private and can be retried", async () => {
  let calls = 0;
  const handle = preview(assert.fail, async () => {
    if (!calls++) throw new Error("sensitive upstream message");
    return "https://example.org/test";
  });
  const failed = await request(handle, "cat_cow");
  assert.equal(failed.status, 503);
  assert.equal(failed.body, undefined);
  assert.equal((await request(handle, "cat_cow")).status, 200);
});
