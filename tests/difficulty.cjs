const assert = require("node:assert/strict");
const { test } = require("node:test");
const load = require("../scripts/load-data.cjs");
const { DIFFICULTIES, difficultyOf } = load("@/data/difficulty");
const { EXERCISES, byId, comboMoves } = load("@/data/exercises");
const { ROUTINE_MOVES, CARDIO, AWAY_CARDIO, stretchById } = load("@/data/conditioning");
const { chainFor, ladderIds, plainId } = load("@/data/chains");
const { exerciseDetails, detailTags, matchesMove } = load("@/data/exercise-details");
const { searchExercises } = load("@/lib/find-exercise");

test("every active built-in has an explicit, searchable difficulty on the card", () => {
  for (const { id, enabled } of [...EXERCISES, ...ROUTINE_MOVES, ...CARDIO, ...AWAY_CARDIO]) {
    if (enabled === false) continue;
    const level = difficultyOf(id);
    assert.ok(DIFFICULTIES.includes(level), id);
    const lift = byId(id);
    const labels = exerciseDetails(id, lift).rows.filter(([label]) => label === "Difficulty");
    assert.equal(labels.length, 1, id);
    assert.deepEqual([...labels[0][1]], [level], id);
    assert.ok(detailTags(id, lift).includes(level), id);
  }
  for (const unknown of ["custom_lift", "constructor", "toString"]) {
    assert.equal(difficultyOf(unknown), undefined);
  }
});

test("ladders keep each step's rating and plain goals agree with their movement", () => {
  const rank = (id) => DIFFICULTIES.indexOf(difficultyOf(id));
  for (const id of ladderIds()) {
    assert.equal(difficultyOf(plainId(id)), difficultyOf(id), id);
    let previous = 0;
    for (const { exerciseId } of chainFor(id).steps) {
      assert.ok(rank(exerciseId) >= previous, exerciseId);
      previous = rank(exerciseId);
    }
  }
  for (const exercise of EXERCISES.filter(e => e.combo)) {
    for (const move of comboMoves(exercise)) {
      assert.ok(rank(move.id) >= 0 && rank(exercise.id) >= rank(move.id), move.id);
    }
  }
});

test("difficulty works alongside other search terms across exercises and timed moves", () => {
  assert.ok(searchExercises(EXERCISES, "intermediate landmine").some(e => e.id === "landmine_press"));
  assert.ok(searchExercises(EXERCISES, "advanced handstand").some(e => e.id === "handstand"));
  assert.ok(matchesMove(stretchById("ankle_circles"), "beginner ankle"));
  assert.ok(!matchesMove(stretchById("ankle_circles"), "advanced ankle"));
  assert.ok(matchesMove(stretchById("warrior_three"), "advanced", "Balance"));
});
