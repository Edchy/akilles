const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// Exercise the real store, progression engine and save format without a native runtime.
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

const pullDay = (state) => store.buildWorkout(store.setNextWorkout(state, "pull"));
const chainItem = (state, id) => state.active.items.findIndex((it) => it.chain === id);

test("the first time, a chain is built at its start and asks where you are", () => {
  const built = pullDay(store.resetToDefault());
  const at = chainItem(built, "pullup");
  assert.ok(at >= 0, "Pull has the pull-up chain");
  const item = built.active.items[at];
  assert.equal(item.exerciseId, "dead_hang");
  assert.equal(item.placing, true);
  // The pulldown is still there beside it, and nothing is in twice.
  const ids = built.active.items.filter(store.isLift).map((it) => it.exerciseId);
  assert.ok(ids.includes("lat_pulldown"));
  assert.equal(new Set(ids).size, ids.length);
});

test("your answer, Easier or Harder is your step everywhere from then on", () => {
  let state = pullDay(store.resetToDefault());
  state = store.goToCard(state, chainItem(state, "pullup"));
  state = store.goToStep(state, 2);
  const item = state.active.items[state.active.cursor];
  assert.equal(item.exerciseId, "pullup_negative");
  assert.equal(item.placing, undefined);
  assert.equal(state.steps.pullup, 2);
  const here = store.stepHere(state);
  assert.equal(here.chain.id, "pullup");
  assert.equal(here.at, 2);
  // A workout of your own with a pull-up in it is done at the same step.
  let own = store.addWorkoutOfKind({ ...store.resetToDefault(), steps: state.steps }, "mine", "free");
  own = store.addExerciseToWorkout(own, "mine", "pullup");
  own = store.buildWorkout(store.setNextWorkout(own, "mine"));
  const mine = own.active.items[chainItem(own, "pullup")];
  assert.equal(mine.exerciseId, "pullup_negative");
  assert.equal(mine.placing, undefined);
  // Steps stop at the ends.
  assert.equal(store.goToStep(state, 9).steps.pullup, 3);
  assert.equal(store.goToStep(state, -1).steps.pullup, 0);
});

test("a step is owned at the top of its ladder, on target, and then the next is offered", () => {
  let state = { ...store.resetToDefault(), steps: { push_up: 2 } };
  state = store.buildWorkout(store.setNextWorkout(state, "push"));
  state = store.goToCard(state, chainItem(state, "push_up"));
  const item = state.active.items[state.active.cursor];
  assert.equal(item.exerciseId, "knee_push_up");
  assert.equal(store.stepHere(state).owned, false);
  const k = store.key("knee_push_up", item.scheme);
  const owned = { ...state, history: { ...state.history, [k]: { exerciseId: "knee_push_up", weight: 0, rung: 0, downStreak: 0, deloads: 0, maxed: true, lastPerformed: { weight: 0, reps: [12, 12, 12], target: 12 } } } };
  assert.equal(store.stepHere(owned).owned, true);
});

test("a chain's step counts as in the workout: adding it again is refused, not silently dropped", () => {
  const state = store.resetToDefault();
  const push = store.workoutById(state, "push");
  const built = store.buildWorkout(store.setNextWorkout(state, "push"));
  const step = built.active.items.find((it) => it.chain === "push_up").exerciseId;
  assert.ok(store.servedIn(state, push).has(step), `${step} is served by the push-up chain`);
  const added = store.addExerciseToWorkout(state, "push", step, "s_again");
  assert.equal(store.workoutById(added, "push").exercises.length, push.exercises.length);
});

test("a step owned moves up by itself the next time, says so, and Easier isn't undone by it", () => {
  // December 2026: before, the next step waited on "Try harder" for good.
  const scheme = store.workoutById(store.resetToDefault(), "push").exercises.find((e) => e.options.includes("push_up")).scheme;
  const k = store.key("knee_push_up", scheme);
  const ownedKnee = (at) => ({ exerciseId: "knee_push_up", weight: 0, rung: 0, downStreak: 0, deloads: 0, maxed: true, lastTrainedAt: at, lastPerformed: { weight: 0, reps: [12, 12, 12], target: 12 } });
  let state = { ...store.resetToDefault(), steps: { push_up: 2 }, stepSince: { push_up: 1000 } };
  state = { ...state, history: { ...state.history, [k]: ownedKnee(2000) } };
  state = store.buildWorkout(store.setNextWorkout(state, "push"), 3000);
  const item = state.active.items[chainItem(state, "push_up")];
  assert.equal(item.exerciseId, "push_up", "on to the whole push-up");
  assert.equal(item.steppedUp, true);
  assert.equal(state.steps.push_up, 3);
  assert.equal(state.stepSince.push_up, 3000);
  // Back to the knees by hand: owned long ago, so it stays there until owned again.
  state = store.goToCard(state, chainItem(state, "push_up"));
  state = store.goToStep(state, 2);
  const after = { ...state, active: null };
  const again = store.buildWorkout(store.setNextWorkout(after, "push"), Date.now() + 1000);
  const knee = again.active.items[chainItem(again, "push_up")];
  assert.equal(knee.exerciseId, "knee_push_up");
  assert.equal(knee.steppedUp, undefined);
  // The top step stays the top.
  let top = { ...store.resetToDefault(), steps: { push_up: 4 }, stepSince: { push_up: 0 } };
  const dk = store.key("decline_push_up", scheme);
  top = { ...top, history: { ...top.history, [dk]: { ...ownedKnee(5000), exerciseId: "decline_push_up" } } };
  top = store.buildWorkout(store.setNextWorkout(top, "push"), 6000);
  assert.equal(top.active.items[chainItem(top, "push_up")].exerciseId, "decline_push_up");
});

test("a ladder's row says your level on it, not the ladder's top", () => {
  const fresh = store.resetToDefault();
  const pull = fresh.workouts.find((w) => w.id === "pull");
  const row = (s) => store.workoutPreview(s, pull).find((r) => r.level);
  // Before you are placed: where the ladder starts you.
  assert.deepEqual({ ...row(fresh).level }, { at: 1, of: 4, name: "Dead hang" });
  // Placed on negatives: level 3.
  const placed = { ...fresh, steps: { ...fresh.steps, pullup: 2 } };
  assert.equal(row(placed).level.at, 3);
  // An ordinary lift has no level.
  assert.equal(store.levelOf(fresh, "db_row"), undefined);
});

test("a ladder made before making your own was retired still works", () => {
  const chains = load("@/data/chains");
  let s = store.resetToDefault();
  // As a save from then holds it: its exercise among yours, the ladder, your level.
  const id = "ladder_old";
  const top = store.lookup(s, "push_up");
  s = store.addExercise(s, { ...top, id, name: "Push-up path" });
  const ladder = { id, name: "Push-up path", start: 1, steps: ["wall_push_up", "incline_push_up", "push_up"].map((exerciseId) => ({ exerciseId, why: "" })), place: { question: "", answers: [] } };
  s = { ...s, ladders: [ladder], steps: { ...s.steps, [id]: 1 } };
  chains.setCustomChains(s.ladders);
  assert.equal(store.levelOf(s, id).at, 2);
  // On Legs: Push has a push-up ladder of its own, at this very level.
  s = store.addExerciseToWorkout(s, "legs", id);
  const built = store.buildWorkout(store.setNextWorkout(s, "legs"));
  const item = built.active.items.find((it) => it.chain === id);
  assert.equal(item.exerciseId, "incline_push_up");
  assert.equal(item.placing, undefined);
  // Removing its exercise removes the ladder.
  assert.equal(store.removeExercise(s, id).ladders.length, 0);
});

test("a list says which exercises have levels, and which are a level of one", () => {
  const chains = load("@/data/chains");
  assert.equal(chains.levelsNote("pullup"), "4 levels");
  // A step met on its own is an exercise like any other (23 December 2026; it said "Level 2 of Pull-up").
  assert.equal(chains.levelsNote("scap_pullup"), undefined);
  assert.equal(chains.levelsNote("db_row"), undefined);
});

test("the new ladders are made of exercises Klay has, and start on the top level", () => {
  const chains = load("@/data/chains");
  const exercises = load("@/data/exercises");
  for (const id of ["dips", "hanging_leg_raise", "ab_wheel", "bw_bulgarian"]) {
    const chain = chains.chainFor(id);
    assert.ok(chain, id);
    for (const step of chain.steps) assert.ok(exercises.byId(step.exerciseId), step.exerciseId);
    assert.equal(chain.steps[chain.start].exerciseId, id);
  }
});

test("a ladder on an exercise you already do places you by your history, and never asks", () => {
  let s = store.resetToDefault();
  const chain = load("@/data/chains").chainFor("dips");
  assert.equal(store.placedOn(s, chain), undefined);
  // Dips done before Dips had levels: placed on the top, no question.
  s = { ...s, history: { "dips/x": { exerciseId: "dips", rung: 0, weight: 0, lastPerformed: { date: 1, weight: 0, reps: [6, 6, 6] } } } };
  assert.equal(store.placedOn(s, chain), 1);
  const built = store.buildWorkout(store.setNextWorkout(s, "push"));
  const item = built.active.items.find((it) => it.chain === "dips");
  assert.equal(item.exerciseId, "dips");
  assert.equal(item.placing, undefined);
});

test("the L-sit, the bridge, the crow, the front lever and the muscle-up: skills with levels, each with a picture and a guide", () => {
  const chains = load("@/data/chains");
  const exercises = load("@/data/exercises");
  const { REVIEWED_GUIDES } = load("@/data/reviewed-guides");
  for (const [id, levels] of [["lsit", 4], ["full_bridge", 4], ["crow", 3], ["front_lever", 4], ["muscle_up", 4]]) {
    const chain = chains.chainFor(id);
    assert.equal(chain.steps.length, levels);
    assert.equal(chain.steps[chain.steps.length - 1].exerciseId, id);
    for (const step of chain.steps) assert.ok(exercises.byId(step.exerciseId), step.exerciseId);
  }
  for (const id of exercises.SKILL_IDS) {
    assert.ok(exercises.byId(id), id);
    assert.ok(REVIEWED_GUIDES[id]?.sources?.length, `${id} has a sourced guide`);
  }
  // A fresh start finds them in the library, not in a workout.
  const s = store.resetToDefault();
  for (const id of exercises.SKILL_IDS) assert.ok(s.hidden.includes(id), id);
});

test("every level resolves once and a directly chosen level prevents a duplicate progression", () => {
  const { EXERCISES, byId } = load("@/data/exercises");
  const { chainFor } = load("@/data/chains");
  for (const e of EXERCISES) {
    const chain = chainFor(e.id);
    if (!chain) continue;
    const ids = chain.steps.map(step => step.exerciseId);
    assert.equal(new Set(ids).size, ids.length, e.id);
    for (const id of ids) assert.ok(byId(id) && byId(id).enabled !== false, id);
  }
  const s = store.addExerciseToWorkout(store.resetToDefault(), "legs", "incline_push_up");
  assert.equal(store.addExerciseToWorkout(s, "legs", "push_up"), s);
  const other = store.addExerciseToWorkout(s, "legs", "wall_push_up");
  const session = store.buildWorkout(store.setNextWorkout(other, "legs"));
  const item = session.active.items.find(i => i.exerciseId === "wall_push_up");
  assert.ok(item && !item.chain);
});

test("a ladder's goal is also an exercise of its own: a plain pull-up beside the pull-up ladder", () => {
  // 23 December 2026: until then "Pull-up" was always the ladder.
  const chains = load("@/data/chains");
  const { byId } = load("@/data/exercises");
  const plain = chains.plainId("pullup");
  assert.equal(chains.isPlain(plain), true);
  assert.equal(chains.isPlain("pullup"), false);
  assert.equal(chains.baseId(plain), "pullup");
  assert.equal(chains.chainFor(plain), undefined, "not a ladder");
  assert.equal(byId(plain).name, byId("pullup").name);
  let s = store.resetToDefault();
  assert.ok(store.everyExercise(s).some((e) => e.id === plain), "offered in Add exercise");
  // One record for both: the plain pull-up and the ladder's last step are the same exercise.
  assert.equal(store.key(plain, "strength"), store.key("pullup", "strength"));
  s = store.addExerciseToWorkout(s, "legs", plain);
  const built = store.buildWorkout(store.setNextWorkout(s, "legs"));
  const item = built.active.items.find((it) => it.exerciseId === "pullup");
  assert.ok(item, "the session holds the pull-up itself");
  assert.equal(item.chain, undefined, "and no ladder");
});
