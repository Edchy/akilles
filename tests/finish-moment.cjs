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
  const sets = lifts.reduce((n, it) => n + it.logged.length, 0);
  const n = store.sessionNumbers(s, start + 52 * 60000);
  assert.equal(n.minutes, 52);
  assert.equal(n.sets, sets);
  assert.equal(n.up, store.goingUp(s).length);
  // Left open for an afternoon: the minutes are not said.
  assert.equal(store.sessionNumbers(s, start + 6 * 60 * 60000).minutes, null);
});

test("time away from an open workout is not counted in how long it took", () => {
  const start = new Date(2026, 11, 2, 18, 0).getTime();
  const min = 60000;
  let s = trained(start);
  // The first thing logged starts the clock (here, straight after Start).
  s = store.touched(s, start);
  assert.equal(s.active.beganAt, start);
  // Twenty minutes at it, touched as it goes; a rest or a run is never time away.
  s = store.touched(s, start + 10 * min);
  s = store.touched(s, start + 20 * min);
  assert.equal(store.sessionNumbers(s, start + 20 * min).minutes, 20);
  // Left for an hour, then ten more minutes at it: thirty, not ninety.
  s = store.touched(s, start + 80 * min);
  s = store.touched(s, start + 90 * min);
  assert.equal(store.sessionNumbers(s, start + 90 * min).minutes, 30);
  // And finished after another hour away, without touching anything in between.
  assert.equal(store.sessionNumbers(s, start + 150 * min).minutes, 30);
  // Within half a minute of the last note, nothing changes.
  assert.equal(store.touched(s, start + 90 * min + 5000), s);
});

test("the clock starts at the first thing logged, not at Start", () => {
  const start = new Date(2026, 11, 2, 18, 0).getTime();
  const min = 60000;
  let s = store.buildWorkout(store.setNextWorkout(fresh(), "pull"));
  s = { ...s, active: { ...s.active, startedAt: start } };
  // Started, then twelve minutes of getting changed: looked at, nothing logged.
  s = store.touched(s, start + 5 * min);
  s = store.touched(s, start + 12 * min);
  assert.equal(s.active.beganAt, undefined);
  // The first set goes in: the clock runs from here.
  const at = s.active.items.findIndex((it) => !it.kind || it.kind === "lift");
  s = { ...s, active: { ...s.active, items: s.active.items.map((it, i) => (i === at ? { ...it, logged: it.logged.map((r, k) => (k === 0 ? 8 : r)) } : it)) } };
  s = store.touched(s, start + 12 * min);
  assert.equal(s.active.beganAt, start + 12 * min);
  assert.equal(store.sessionNumbers(s, start + 42 * min).minutes, 30);
});

test("how long a workout took is kept, and says how long the next one is", () => {
  const start = new Date(2026, 11, 2, 18, 0).getTime();
  const min = 60000;
  const pull = (s) => store.workoutById(s, "pull");
  const before = store.workoutMinutes(fresh(), pull(fresh()));
  let s = store.touched(trained(start), start);
  // What the sum counted for the sets done, and twice that on the clock.
  const sets = s.active.items.filter((it) => !it.kind || it.kind === "lift").reduce((n, it) => n + it.logged.length, 0);
  const counted = sets * 2.25;
  let at = start;
  while (at < start + counted * 2 * min) s = store.touched(s, (at += 10 * min));
  s = store.finishWorkout(s, start + counted * 2 * min);
  const done = s.log.at(-1);
  assert.equal(done.estimate, counted);
  assert.equal(done.minutes, counted * 2);
  assert.equal(store.workoutPace(s, "pull"), 2);
  // Other workouts keep the plain sum; this one is said at your pace.
  assert.equal(store.workoutPace(s, "push"), 1);
  const after = store.workoutMinutes(s, pull(s));
  assert.ok(after > before * 1.6 && after <= before * 2 + 5, `${before} -> ${after}`);
  // An exercise taken out: shorter, by that exercise at your pace, not the old total.
  const w = pull(s);
  const cut = { ...s, workouts: s.workouts.map((x) => (x.id === "pull" ? { ...x, exercises: x.exercises.slice(1) } : x)) };
  assert.ok(store.workoutMinutes(cut, pull(cut)) < after);
});

test("after a workout, Today knows it was today, and the week counts it", () => {
  const wed = new Date(2026, 11, 2, 18, 0).getTime();
  let s = store.finishWorkout(trained(wed - 60 * 60000), wed);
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

// Klay counts the other way: time under control, honest sets, and the short
// sets that came back stronger.
const insights = load("@/lib/insights");
const lift = (exerciseId, weight, reps, target, outcome) => ({ kind: "lift", exerciseId, scheme: "6-10", weight, reps, target, outcome });
const session = (at, entries) => ({ workoutId: "pull", name: "Pull", startedAt: at, finishedAt: at + 3600000, entries });

test("time under control counts every rep alike, and every second of a hold", () => {
  const log = [session(0, [lift("db_row", 12.5, [8, 8, 8], 8, "hit"), lift("push_up", 0, [5, 5], 8, "miss"), lift("plank", 0, [30, 30], 30, "hit"), lift("box_jump", 0, [5], 5, "hit")])];
  // 24 + 10 reps at 4 s, 60 s held; the jumps left out.
  assert.equal(insights.secondsUnderControl(log), 34 * insights.REP_SECONDS + 60);
  assert.deepEqual(JSON.parse(JSON.stringify(insights.controlTime(3 * 3600 + 47 * 60 + 20))), { hours: 3, minutes: 47 });
  assert.match(insights.controlLike(100 * 60), /football match/);
});

test("an honest set is some reps short of the target: not a 0, not a full one", () => {
  const log = [session(0, [lift("db_row", 12.5, [8, 6, 0], 8, "miss"), lift("db_curl", 8, [10, 9, 7], 10, "miss"), lift("cable_row", 30, [4, 4, 4], 8, "skipped")])];
  assert.equal(insights.honestSets(log), 3);
});

test("a short set beaten later, at the same weight or more, came back stronger", () => {
  const log = [
    session(1, [lift("db_row", 12.5, [5, 6, 4], 8, "miss")]),
    session(2, [lift("db_row", 12.5, [8, 8, 8], 8, "hit")]),
    session(3, [lift("db_curl", 10, [9, 7, 6], 10, "miss")]),
    // Lighter since: not the proof.
    session(4, [lift("db_curl", 8, [10, 10, 10], 10, "hit")]),
  ];
  const back = insights.comebacks(log);
  assert.equal(back.length, 1);
  assert.equal(back[0].exerciseId, "db_row");
  assert.equal(back[0].before, "5 · 6 · 4");
  assert.equal(back[0].after, "8 · 8 · 8");
  assert.match(back[0].note, /12\.5 kg per hand, since/);
});

test("the first short set ever gets its own line, and so do the 10th and beyond, once each", () => {
  const spoken = load("@/data/spoken");
  let s = store.buildWorkout(store.setNextWorkout(fresh(), "pull"));
  const at = s.active.items.findIndex((it) => it.exerciseId === "lat_pulldown");
  s = store.goToCard(s, at);
  const due = store.currentPrescription(s).reps;
  const logAll = (st, reps) => ({ ...st, active: { ...st.active, items: st.active.items.map((it, i) => (i === at ? { ...it, logged: it.logged.map(() => reps) } : it)) } });
  assert.equal(store.honestMilestone(logAll(s, due)), null, "on target: nothing special");
  assert.equal(store.honestMilestone(logAll(s, due - 2)), 1);
  assert.ok(spoken.HONEST_LINES[1].startsWith("First short set"));
  // Eight honest sets already: three more pass ten.
  const past = { ...s, log: [session(1, [lift("db_row", 12.5, [5, 5, 5, 5, 5, 5, 5, 5], 8, "miss")])] };
  assert.equal(store.honestMilestone(logAll(past, due - 2)), 10);
  // Nine already, and one more short: the 10th is this one; with eleven, it was earlier.
  const later = { ...s, log: [session(1, [lift("db_row", 12.5, Array(11).fill(5), 8, "miss")])] };
  assert.equal(store.honestMilestone(logAll(later, due - 2)), null);
});
