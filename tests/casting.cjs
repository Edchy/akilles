const assert = require("node:assert/strict");
const { test } = require("node:test");
const { pickCast, pools } = require("../art/casting.cjs");
const cast = require("../art/clay/cast.json");
const expansion = require("../art/clay/expansion.json");
const classic = require("../art/clay/classic.json");
const { difficultyOf } = require("../scripts/load-data.cjs")("@/data/difficulty");

test("Klay casting stays stable per exercise, with a known character from its difficulty pool", () => {
  for (const pool of Object.values(pools)) {
    assert.ok(pool.length > 1);
    for (const person of pool) assert.ok(cast[person]);
  }
  for (const id of Object.keys(expansion)) {
    const person = pickCast(id);
    assert.ok(pools[difficultyOf(id)].includes(person), id);
    assert.equal(pickCast(id, person), person);
  }
  assert.equal(pickCast("custom_lift"), undefined);
});

test("band, landmine and new advanced illustrations have a cast member and a movement reference", () => {
  for (const [id, entry] of Object.entries({...classic, ...expansion})) {
    if (!/^(band|landmine)_/.test(id) && !(expansion[id] && difficultyOf(id) === "Advanced")) continue;
    assert.ok(pools[difficultyOf(id)].includes(entry.cast), id);
    assert.match(entry.poseReference, /^https:\/\//, id);
    if (id.startsWith("landmine_")) assert.equal(entry.renderer, "art/landmine.mjs");
  }
});
