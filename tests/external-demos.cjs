const { test } = require("node:test");
const assert = require("node:assert/strict");
const load = require("../scripts/load-data.cjs");
const { fallbackDemo } = load("@/data/external-demos");
const { videoFor } = load("@/data/videos");
const { guideFor } = load("@/data/guides");
const rows = require("../scripts/ymove/coverage.cjs");
const clips = require("../src/data/ymove-clips.json");
const notes = require("../scripts/ymove/review-notes.json");
const strength = require("../scripts/ymove/strength-review.json");
const timed = require("../scripts/ymove/timed-review.json");

test("reviewed mappings and guide links match the offline exercise review files", () => {
  assert.ok(Object.keys(timed).every(id => !Object.hasOwn(strength,id)));
  for (const [id, decision] of Object.entries({...strength, ...timed})) {
    const row = rows.find(x => x.id === id);
    assert.ok(row, id);
    if (decision.clip) {
      assert.equal(clips[id],decision.clip,id);
      assert.equal(notes[id],undefined,id);
    } else {
      assert.equal(notes[id],decision.reason,id);
      assert.equal(row.video,"Variant check",id);
      assert.ok(row.fallback,id);
    }
    if (decision.demonstration) {
      const demo = fallbackDemo(id,true);
      assert.equal(demo.kind,"reference",id);
      assert.equal(demo.title,decision.demonstration.title,id);
      assert.equal(demo.url,decision.demonstration.url,id);
      assert.equal(row.fallback,demo.url,id);
      if (decision.replaceYouTube) {
        assert.equal(fallbackDemo(id,false).url,demo.url,id);
        assert.equal(fallbackDemo(id,false).kind,"reference",id);
      }
    }
  }
});

test("Klay keeps its inline YouTube option and YMove uses the new reference for the same exercise", () => {
  const id = "tripod_headstand";
  const local = fallbackDemo(id,false);
  const remote = fallbackDemo(id,true);
  assert.equal(local.kind,"youtube");
  assert.ok(local.url.endsWith(videoFor(id).youtube));
  assert.equal(remote.url,strength[id].demonstration.url);
  assert.notEqual(remote.url,guideFor(id).demonstration.url);
  assert.notEqual(local.url,remote.url);
  assert.equal(fallbackDemo("band_good_morning",true).url.split("&t=")[1],"734s");
  assert.equal(fallbackDemo("band_good_morning",false).url,strength.band_good_morning.demonstration.url);
  assert.equal(fallbackDemo("custom_nonexistent",true),undefined);
});

test("the media inventory includes timed entries, distinguishes partial demos and excludes searches", () => {
  for (const mode of [false,true]) {
    const demo = fallbackDemo("hip_opener",mode);
    assert.equal(demo.partial,false);
    assert.equal(demo.url,timed.hip_opener.demonstration.url);
  }
  for (const id of ["hamstring_bounce","kickups","wide_stance","box_stretch"]) {
    assert.equal(fallbackDemo(id,true).partial,true,id);
    assert.equal(rows.find(r=>r.id===id).partial,true,id);
  }
  for (const row of rows) {
    if (!row.fallback) continue;
    const url = new URL(row.fallback);
    assert.equal(url.protocol,"https:",row.id);
    assert.equal(url.searchParams.has("search_query"),false,row.id);
    if (url.hostname.endsWith("youtube.com")) {
      assert.equal(url.pathname,"/watch",row.id);
      assert.match(url.searchParams.get("v"),/^[\w-]{11}$/,row.id);
    }
  }
});
