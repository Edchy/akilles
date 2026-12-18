const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// Growth: a plan starts small, and showing up earns more — added by itself,
// said out loud with a "Not yet", and never undoing what you changed yourself.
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
const growth = load("@/data/growth");

const DAY = 24 * 60 * 60 * 1000;
const t0 = Date.UTC(2026, 10, 1);

/** A new person's plan, made on day one. */
const begin = () => store.applyPlan(store.resetToDefault(), { home: null, time: "long", easy: [], lifter: { experience: "new" } }, t0);

/** Train the next workout in full on a day. */
function train(state, now) {
  state = store.buildWorkout(state, now);
  while (!store.isComplete(state)) {
    const it = state.active.items[state.active.cursor];
    if (!store.isLift(it)) { state = store.skipExercise(state); continue; }
    for (let i = 0; i < it.logged.length; i++) state = store.tapSet(state, i);
    state = store.completeExercise(state);
  }
  return store.finishWorkout(state, now);
}

/** Come on `days` of the next three weeks. */
const weeks = (state, days, from = state.growth.since) => {
  for (let d = 1; d <= days; d++) state = train(state, from + d * (21 / days) * DAY - 1000);
  return state;
};

const lifts = (s, id) => store.workoutById(s, id).exercises.map((e) => e.id).join();
// Read from the plan, so these hold whatever the default workouts are.
const START = growth.START_SLOTS;
const GROW = growth.GROWTH_SLOTS;
const nameOf = (entry) => store.lookup(store.resetToDefault(), entry.options[0]).name;
const plus = (id, ...n) => [...START[id], ...n.map((i) => GROW[id][i].id)].join();

test("a new plan starts small: three lifts, cardio to open, nothing to close on", () => {
  const s = begin();
  for (const id of ["push", "pull", "legs"]) {
    assert.equal(START[id].length, 3);
    assert.equal(lifts(s, id), START[id].join());
  }
  // Pull starts on what anyone can do light; the pull-up chain is earned.
  assert.equal(lifts(s, "pull"), "Vertical pull,Row,One-arm row");
  assert.equal(GROW.pull[0].id, "Pull-up");
  for (const w of s.workouts) {
    assert.ok(store.cardioPlan(s, w, "open"), `${w.name} opens with cardio`);
    assert.equal(store.cardioPlan(s, w, "close"), null, `${w.name} has no closing cardio`);
  }
});
