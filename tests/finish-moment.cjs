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
const storage = load("@/store/storage");
const conditioning = load("@/data/conditioning");
const guides = load("@/data/guides");

const fresh = () => store.resetToDefault();
/** Through JSON, so values made inside the sandbox compare as plain ones. */

// The moment after Finish, Today after it, and routine pictures hidden.

const DAY = 24 * 60 * 60 * 1000;

/** A pull day started at `at`, every lift set logged. */
const trained = (at) => {
  let s = store.buildWorkout(store.setNextWorkout(fresh(), "pull"));
  s = { ...s, active: { ...s.active, startedAt: at, items: s.active.items.map((it) =>
    !it.kind || it.kind === "lift" ? { ...it, logged: it.logged.map(() => 8) } : it,
  ) } };
  return s;
};

test("the moment after Finish counts minutes, sets and lifts going up", () => {
  const start = new Date(2026, 11, 2, 18, 0).getTime();
  const s = trained(start);
  const lifts = s.active.items.filter((it) => !it.kind || it.kind === "lift");
  const sets = lifts.reduce((n, it) => n + it.logged.length + (it.supersetLogged?.length ?? 0), 0);
  const n = store.sessionNumbers(s, start + 52 * 60000);
  assert.equal(n.minutes, 52);
  assert.equal(n.sets, sets);
  assert.equal(n.up, store.goingUp(s).length);
  // Left open for an afternoon: the minutes are not said.
  assert.equal(store.sessionNumbers(s, start + 6 * 60 * 60000).minutes, null);
});

test("after a workout, Today knows it was today, and the week counts it", () => {
  const wed = new Date(2026, 11, 2, 18, 0).getTime();
  let s = store.finishWorkout(trained(wed - 60 * 60000));
  const done = s.log.at(-1);
  assert.equal(store.trainedToday(s, done.finishedAt + 60000).name, "Pull");
  assert.equal(store.trainedToday(s, done.finishedAt + DAY), null, "tomorrow is a new day");
  assert.equal(store.workoutsThisWeek(s, done.finishedAt + 60000), 1);
  // A Monday later it is a new week.
  assert.equal(store.workoutsThisWeek(s, done.finishedAt + 6 * DAY), 0);
});

test("routine pictures can be hidden, and that survives a save", () => {
  let s = fresh();
  assert.equal(store.picturesShown(s), true);
  s = store.setPicturesShown(s, false);
  assert.equal(store.picturesShown(storage.fromSaved(storage.toSaved(s))), false);
  s = store.setPicturesShown(s, true);
  assert.equal(s.pictures, undefined);
});

test("the tempo on a lift card goes the way the lift starts", () => {
  const form = load("@/data/form");
  const ex = load("@/data/exercises");
  const first = (id) => form.tempoFor(ex.byId(id))[0].say;
  const DOWN = form.FORM.tempo.down.say, UP = form.FORM.tempo.up.say;
  // From the top: the way down first.
  for (const id of ["bench", "db_bench", "push_up", "dips", "goblet_squat", "leg_press", "split_squat", "db_rdl", "skullcrusher"]) assert.equal(first(id), DOWN, id);
  // From the bottom, or the hang: the way up first.
  for (const id of ["pullup", "lat_pulldown", "cable_row", "db_row", "db_curl", "pushdown", "ohp", "db_shoulder", "lateral_raise", "deadlift", "hip_thrust", "leg_curl", "step_up", "calf_raise"]) assert.equal(first(id), UP, id);
  for (const id of ["pullup", "bench"]) assert.equal(form.tempoFor(ex.byId(id))[1].say, form.FORM.tempo.pause.say);
});
