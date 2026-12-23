const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// The real store and data, without a native runtime.
const modules = new Map();
function load(name) {
  if (name === "@react-native-async-storage/async-storage") return {};
  if (!name.startsWith("@/")) return require(name);
  const filename = path.resolve(__dirname, "../src", name.slice(2)) + ".ts";
  if (modules.has(filename)) return modules.get(filename).exports;
  const module = { exports: {} };
  modules.set(filename, module);
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  vm.runInNewContext(outputText, { module, exports: module.exports, require: load, process, console, Date }, { filename });
  return module.exports;
}

const store = load("@/store/session");
const exercises = load("@/data/exercises");
const find = load("@/lib/find-exercise");
const { REVIEWED_GUIDES } = load("@/data/reviewed-guides");
const { VIDEOS } = load("@/data/videos");
const { LINES } = load("@/data/spoken");

test("a combo is one exercise with its moves in order, each with a sourced guide", () => {
  for (const id of exercises.COMBO_IDS) {
    const combo = exercises.byId(id);
    assert.ok(combo?.combo, id);
    assert.ok(combo.combo.moves.length >= 2);
    assert.ok(REVIEWED_GUIDES[id]?.sources?.length, `${id} has a sourced guide`);
    for (const move of combo.combo.moves) {
      const guide = REVIEWED_GUIDES[move.id];
      assert.ok(guide?.sources?.length, `${move.id} has a sourced guide`);
      assert.ok(guide.steps.length <= 4, move.id);
      assert.ok(guide.avoid, move.id);
      assert.ok(VIDEOS[move.id], `${move.id} has a video`);
      // A move is an exercise of its own: a combo only puts existing ones in a row.
      const own = exercises.byId(move.id);
      assert.ok(own, `${move.id} is an exercise`);
      assert.ok(!own.combo, `${move.id} is not itself a combo`);
      if (combo.perHand) {
        assert.ok(own.perHand, `${move.id} uses the shared weight per hand`);
        // A one-arm move says it may be done one arm or both (23 December 2026; it said to switch arms, which ruled out both).
        if (own.sides) assert.match(move.line, /One arm or both/);
      } else {
        assert.equal(own.sides, combo.sides, move.id);
      }
    }
    // Each move is called what its exercise is called.
    assert.deepEqual(exercises.comboMoves(combo).map((m) => m.name), combo.combo.moves.map((m) => exercises.byId(m.id).name));
    {
    }
    assert.equal(exercises.comboNote(combo), `Combo: ${combo.combo.moves.length} moves, one set`);
  }
  assert.equal(exercises.comboNote(exercises.byId("bench")), undefined);
});

test("the triple's moves can be added to a workout alone, like any lift", () => {
  const fresh = store.resetToDefault();
  for (const id of exercises.COMBO_MOVE_IDS) {
    assert.ok(fresh.hidden.includes(id), `${id} starts in the library`);
    let state = store.buildWorkout(store.setNextWorkout(store.addExerciseToWorkout(fresh, "push", id), "push"));
    const at = state.active.items.findIndex((it) => it.exerciseId === id);
    assert.ok(at >= 0, id);
    state = store.goToCard(state, at);
    const p = store.currentPrescription(state);
    assert.equal(p.exercise.id, id);
    assert.ok(p.weight > 0, id);
  }
});

test("the shoulder triple starts in the library and is found by its moves' names", () => {
  const s = store.resetToDefault();
  assert.ok(s.hidden.includes("shoulder_triple"));
  for (const typed of ["shoulder triple", "cable front raise", "cable reverse fly", "single arm cable lateral raise"]) {
    assert.ok(find.searchExercises(exercises.EXERCISES, typed).some((e) => e.id === "shoulder_triple"), typed);
  }
  // The single move still comes first under its own name.
  assert.equal(find.searchExercises(exercises.EXERCISES, "cable lateral raise")[0].id, "cable_lateral_raise");
});

test("in a workout a combo is one card: one weight, one circle a set, 8 of each move to start, 10 at most", () => {
  let state = store.addExerciseToWorkout(store.resetToDefault(), "push", "shoulder_triple");
  assert.ok(!state.hidden.includes("shoulder_triple"), "in use, it leaves the library");
  state = store.buildWorkout(store.setNextWorkout(state, "push"));
  const at = state.active.items.findIndex((it) => it.exerciseId === "shoulder_triple");
  assert.ok(at >= 0);
  state = store.goToCard(state, at);
  const p = store.currentPrescription(state);
  assert.equal(p.exercise.id, "shoulder_triple");
  assert.equal(p.reps, 8);
  assert.deepEqual({ ...p.exercise.range }, { min: 8, max: 10 });
  assert.ok(p.weight > 0);
  // One tap a set logs the whole set.
  const sets = state.active.items[at].logged.length;
  for (let i = 0; i < sets; i++) state = store.tapSet(state, i);
  assert.deepEqual([...state.active.items[at].logged], Array(sets).fill(8));
  assert.ok(store.allSetsLogged(state));
});

test("a combo's first card has a line to say", () => {
  assert.match(LINES.combo, /combo/);
});

test("biceps triple reuses three curl guides and logs a single set with a shared per-hand load", () => {
  const storage = load("@/store/storage");
  let s = store.resetToDefault();
  assert.ok(s.hidden.includes("biceps_triple"));
  const old = JSON.parse(storage.toSaved(s));
  old.version = 41;
  old.state.hidden = old.state.hidden.filter(id => id !== "biceps_triple");
  s = storage.fromSaved(JSON.stringify(old));
  assert.ok(s.hidden.includes("biceps_triple"));
  s = store.addExerciseToWorkout(s, "pull", "biceps_triple");
  s = storage.fromSaved(storage.toSaved(s));
  s = store.buildWorkout(store.setNextWorkout(s, "pull"));
  const index = s.active.items.findIndex(i => i.exerciseId === "biceps_triple");
  assert.ok(index >= 0);
  s = store.goToCard(s, index);
  const p = store.currentPrescription(s);
  assert.equal(p.exercise.perHand, true);
  assert.equal(p.reps, 8);
  assert.equal(exercises.comboMoves(p.exercise).map(m => m.id).join(), "db_preacher_curl,incline_db_curl,hammer_curl");
  assert.equal(store.tapSet(s, 0).active.items[index].logged[0], 8);
  assert.equal(find.searchExercises(exercises.EXERCISES, "hammer curl")[0].id, "hammer_curl");
});

test("a combo and one of its own moves can share a workout, either way round", () => {
  // 23 December 2026: until then each refused the other.
  for (const id of exercises.COMBO_IDS) {
    for (const m of exercises.comboMoves(exercises.byId(id))) {
      for (const [first, second] of [[id, m.id], [m.id, id]]) {
        const s = store.addExerciseToWorkout(store.resetToDefault(), "legs", first);
        const before = store.workoutById(s, "legs").exercises.length;
        const both = store.addExerciseToWorkout(s, "legs", second);
        assert.equal(store.workoutById(both, "legs").exercises.length, before + 1, `${first} then ${second}`);
        // The very same thing twice is still refused.
        assert.equal(store.addExerciseToWorkout(both, "legs", second), both);
      }
    }
  }
});

test("library format filters match whole cards, independent of component membership", () => {
  const { chainFor } = load("@/data/chains");
  const ids = format => exercises.EXERCISES.filter(e => find.cardFormat(e) === format).map(e => e.id);
  assert.deepEqual(new Set(ids("combo")), new Set(exercises.COMBO_IDS));
  const ladders = ids("ladder");
  assert.ok(ladders.includes("pullup"));
  assert.ok(!ladders.includes("scap_pullup"));
  assert.ok(ladders.every(id => chainFor(id)?.id === id));
});
