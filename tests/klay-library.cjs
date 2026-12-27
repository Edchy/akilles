const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('../scripts/load-data.cjs');
const { MOBILITY, ROUTINE_MOVES, pictureOf } = load('@/data/conditioning');
const { EXERCISES, byId } = load('@/data/exercises');
const { guideFor } = load('@/data/guides');
const { exerciseDetails, detailTags } = load('@/data/exercise-details');
const { needsOf } = load('@/data/kit');
const { rows, clay } = require('../scripts/ymove/local.cjs');

test('every routine picture has a guide, a sequence and discoverable details, including embedded drills', () => {
  const ids = new Set(rows.map(r => r.id));
  for (const routine of MOBILITY) for (const move of routine.moves) ids.add(pictureOf(move));
  for (const id of ids) {
    const guide = guideFor(id);
    assert.ok(guide?.steps.length && guide.steps.every(s => s.trim()) && guide.avoid.trim(), id);
    assert.ok(clay[id]?.frames.length, id);
    const { rows, activities, muscles } = exerciseDetails(id, byId(id));
    const tags = Object.fromEntries(rows);
    for (const label of ['Family', 'Body area', 'Equipment', 'Difficulty'])
      assert.ok(tags[label]?.length && tags[label].every(Boolean), id + ' ' + label);
    assert.ok(activities.length && muscles.length, id);
  }
  for (const id of ['alligator_crawl', 'back_bend', 'cobra_pushup'])
    assert.ok(!ROUTINE_MOVES.some(m => m.id === id), id);
});

test('strength cards distinguish targets from supporting muscles and show the intended movement', () => {
  for (const lift of EXERCISES.filter(e => e.enabled !== false)) {
    const {primary, supporting, muscles} = exerciseDetails(lift.id, lift);
    assert.ok(primary.length && primary.every(m => muscles.includes(m) && !supporting.includes(m)), lift.id);
  }
  for (const [id,label] of [['kb_halo','Shoulder circle'],['dead_hang','Hang'],['superman','Back extension'],['turkish_get_up','Get-up']])
    assert.ok(detailTags(id,byId(id)).includes(label),id);
});

test('setup supports appear on cards independently of home equipment requirements', () => {
  for (const id of ['bench_dip','sit_to_stand','bw_step_up','wall_push_up']) {
    assert.equal(needsOf(byId(id)).length,0,id);
    assert.ok(!detailTags(id,byId(id)).includes('No equipment'),id);
  }
  assert.ok(needsOf(byId('cable_fly')).includes('bench'));
  assert.ok(detailTags('hip_airplane').includes('Stable support'));
});
