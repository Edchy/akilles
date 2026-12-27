const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// Lifts you cannot load progress by holding; a plank counts real seconds.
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

const exercises = load("@/data/exercises");
const guides = load("@/data/guides");
const prog = load("@/lib/progression");
const warmup = load("@/lib/weight-label");
const store = load("@/store/session");
const storage = load("@/store/storage");

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const SCHEME = "6-12";
const record = (exerciseId, weight, extra = {}) => ({ exerciseId, weight, rung: 0, downStreak: 0, deloads: 0, ...extra });
const target = (st) => prog.ladderOf(exercises.byId(st.exerciseId), SCHEME)[st.rung];
const hit = (st) => prog.applyResult(st, SCHEME, [target(st), target(st)], NOW);
const miss = (st) => prog.applyResult(st, SCHEME, [target(st), target(st) - 1], NOW);

test("a hanging leg raise earns a second's hold at the top, never kilograms, and stops at five", () => {
  let st = record("hanging_leg_raise", 0);
  const seen = [];
  for (let i = 0; i < 30; i++) {
    seen.push(`${st.weight}s x${target(st)}${st.reloading ? " reload" : ""}`);
    st = hit(st);
  }
  // Core work: 10 → 12 → 14 even in a 6–12 slot.
  assert.deepEqual(seen.slice(0, 17), [
    "0s x10", "0s x12", "0s x14",
    "1s x10", "1s x12", "1s x14",
    "2s x10", "2s x12", "2s x14",
    "2s x12 reload", "2s x14 reload",
    "3s x10", "3s x12", "3s x14",
    "4s x10", "4s x12", "4s x14",
  ]);
  // Five seconds is the top: fourteen reps there, every time after.
  assert.equal(st.weight, prog.HOLD_MAX);
  assert.equal(target(st), 14);
  assert.deepEqual(seen.slice(-2), ["5s x14", "5s x14"]);
  assert.ok(!st.reloading);
});

test("the lifts nobody can load are holds lifts; the ones with a belt or a plate keep kilograms", () => {
  for (const id of ["push_up", "hanging_leg_raise", "nordic_curl", "inverted_row", "bench_dip", "ab_wheel", "lying_leg_raise", "captains_chair"]) {
    const ex = exercises.byId(id);
    assert.ok(ex.holds, `${id} holds`);
    assert.equal(ex.increment, 1, `${id} steps a second`);
  }
  for (const id of ["pullup", "chinup", "dips", "back_ext"]) {
    assert.ok(!exercises.byId(id).holds, `${id} keeps kg`);
  }
  assert.equal(warmup.weightLabel(exercises.byId("hanging_leg_raise"), 0), "Bodyweight");
  assert.equal(warmup.weightLabel(exercises.byId("hanging_leg_raise"), 2), "2 s hold");
});

test("two misses take the reps down a rung; on the bottom rung, a second off the hold, never below one once earned", () => {
  const twice = (st) => miss(miss(st));
  assert.equal(twice(record("hanging_leg_raise", 3, { rung: 2 })).weight, 3);
  assert.equal(twice(record("hanging_leg_raise", 3, { rung: 2 })).rung, 1);
  assert.equal(twice(record("hanging_leg_raise", 3, { rung: 0 })).weight, 2);
  assert.equal(twice(record("hanging_leg_raise", 1, { rung: 0 })).weight, 1);
  assert.equal(twice(record("hanging_leg_raise", 0, { rung: 0 })).weight, 0);
});

test("a plank holds 30, 40, 50, then 60 seconds, and stays at a minute", () => {
  assert.deepEqual([...prog.ladderOf(exercises.byId("plank"), SCHEME)], [30, 40, 50, 60]);
  let st = record("plank", 0);
  const seen = [];
  for (let i = 0; i < 6; i++) {
    seen.push(target(st));
    st = hit(st);
  }
  assert.deepEqual(seen, [30, 40, 50, 60, 60, 60]);
  assert.equal(st.weight, 0);
  assert.equal(prog.prescribe(record("plank", 0, { rung: 1 }), SCHEME, 2).reps, 40);
  // Logged in seconds, a 55-second hold short of a minute is short.
  assert.equal(prog.applyResult(record("plank", 0, { rung: 3 }), SCHEME, [60, 55], NOW).downStreak, 1);
});

test("a dead hang starts at 10 seconds and climbs five at a time, to a minute", () => {
  assert.deepEqual([...prog.ladderOf(exercises.byId("dead_hang"), SCHEME)], [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60]);
  // Its own ladder, whatever range the slot is set to.
  assert.deepEqual([...prog.ladderOf(exercises.byId("dead_hang"), "volume")].slice(0, 3), [10, 15, 20]);
  let st = record("dead_hang", 0);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    seen.push(target(st));
    st = hit(st);
  }
  assert.deepEqual(seen, [10, 15, 20, 25]);
  // Falling short twice takes it back down five.
  const short = prog.applyResult(prog.applyResult(record("dead_hang", 0, { rung: 2 }), SCHEME, [20, 14, 12], NOW), SCHEME, [20, 14, 12], NOW);
  assert.equal(target(short), 15);
});

/** Push's abs, done: every set at its target, with the slot holding `rec`. */
const absDone = (rec, reps) => {
  const base = store.resetToDefault();
  let state = store.buildWorkout({ ...base, history: { [`${rec.exerciseId}:6-10`]: rec } });
  const at = state.active.items.findIndex(
    (it) => it.exerciseId && exercises.byId(it.exerciseId)?.patterns.includes("abs"),
  );
  assert.ok(at >= 0, "Push has an abs exercise");
  const goal = prog.ladderOf(exercises.byId(rec.exerciseId), SCHEME)[rec.rung];
  const items = state.active.items.map((it, i) =>
    i === at
      ? { ...it, exerciseId: rec.exerciseId, weight: rec.weight, logged: it.logged.map(() => reps ?? goal) }
      : it,
  );
  return { ...state, active: { ...state.active, items, cursor: at } };
};

test("what next time says, in seconds and holds", () => {
  const fact = (rec, reps) => store.nextTime(absDone({ lastTrainedAt: NOW - 3 * DAY, ...rec }, reps)).fact;
  assert.equal(fact(record("hanging_leg_raise", 1, { rung: 2 })), "Up to 2 s hold next time.");
  assert.equal(fact(record("hanging_leg_raise", 0, { rung: 0 })), "12 reps next time.");
  assert.equal(fact(record("hanging_leg_raise", 5, { rung: 2 })), "14 reps with a 5 s hold again next time. That's the top.");
  assert.equal(fact(record("hanging_leg_raise", 2, { rung: 2, climbs: 2 })), "Next time: 2 s hold again, starting from 12 reps.");
  // Close (10 of 12): the same again. Far short, once is enough to step back.
  assert.equal(fact(record("hanging_leg_raise", 2, { rung: 1 }), 10), "Same hold and reps next time.");
  assert.equal(fact(record("hanging_leg_raise", 3, { rung: 1 }), 6), "Same hold, back to 10 reps next time.");
  assert.equal(fact(record("hanging_leg_raise", 3, { rung: 1, downStreak: 1 }), 6), "Same hold, back to 10 reps next time.");
  assert.equal(fact(record("hanging_leg_raise", 3, { rung: 0, downStreak: 1 }), 6), "Back to a 2 s hold next time.");
  assert.equal(fact(record("hanging_leg_raise", 0, { rung: 1, downStreak: 1 }), 6), "Back to 10 reps next time.");
  assert.equal(fact(record("plank", 0, { rung: 0 })), "40 s next time.");
  assert.equal(fact(record("plank", 0, { rung: 2 })), "50 s again next time. That's the top.");
  assert.equal(fact(record("plank", 0, { rung: 2 }), 45), "The same again next time.");
});

test("tapping a plank's circle counts down five seconds at a time", () => {
  let state = absDone(record("plank", 0, { rung: 1 }));
  const at = state.active.cursor;
  state = { ...state, active: { ...state.active, items: state.active.items.map((it, i) => (i === at ? { ...it, logged: it.logged.map(() => null) } : it)) } };
  const taps = [];
  for (let i = 0; i < 11; i++) {
    state = store.tapSet(state, 0);
    taps.push(state.active.items[at].logged[0]);
  }
  // Past five seconds, 0: a hold not done; then empty again.
  assert.deepEqual(taps, [40, 35, 30, 25, 20, 15, 10, 5, 0, null, 40]);
});

test("a hold can be set by hand, but only in whole seconds up to five", () => {
  const base = store.resetToDefault();
  const set = (w) => store.setExerciseWeight(base, "hanging_leg_raise", w).exerciseEdits.hanging_leg_raise.startWeight;
  assert.equal(set(9), prog.HOLD_MAX);
  assert.equal(set(2.4), 2);
  assert.equal(set(-3), 0);
});

test("a bodyweight exercise of your own progresses by holds", () => {
  const base = store.resetToDefault();
  const made = store.addExercise(base, {
    id: "custom_l_sit", name: "L-sit", patterns: ["abs"], increment: 1, bodyweight: true, holds: true,
  });
  const mine = store.lookup(made, made.custom.at(-1).id);
  assert.equal(prog.freshState(mine).weight, 0);
  assert.equal(warmup.weightLabel(mine, 3), "3 s hold");
  assert.equal(guides.ownCue(mine.id, 3), "Hold where it's hardest for 3 seconds.");
});

test("Own it says how long to hold", () => {
  assert.equal(guides.ownCue("hanging_leg_raise", 2), "Hold the legs up for 2 seconds. No swing.");
  assert.equal(guides.ownCue("push_up", 1), "Pause for 1 second with your chest just off the floor.");
  assert.equal(guides.ownCue("hanging_leg_raise", 0), guides.ownCue("hanging_leg_raise"));
});

test("a version 11 save turns kilograms on a holds lift into seconds, and leaves loaded lifts alone", () => {
  const base = store.resetToDefault();
  const old = {
    ...base,
    custom: [
      { id: "custom_l_sit", name: "L-sit", patterns: ["abs"], increment: 2.5, bodyweight: true, startWeight: 5 },
      { id: "custom_ring_dip", name: "Ring dip", patterns: ["triceps"], increment: 2.5, bodyweight: true, assistable: true },
    ],
    exerciseEdits: { hanging_leg_raise: { name: "HLR", increment: 2.5 }, dips: { increment: 5 } },
    history: {
      "hanging_leg_raise:6-12": record("hanging_leg_raise", 2.5, { rung: 1, lastTrainedAt: NOW - 2 * DAY }),
      "custom_l_sit:6-12": record("custom_l_sit", 20, { lastTrainedAt: NOW - 2 * DAY }),
      "dips:6-12": record("dips", 10, { lastTrainedAt: NOW - 2 * DAY }),
    },
    log: [{
      workoutId: "push", name: "Push A", startedAt: NOW - 2 * DAY, finishedAt: NOW - 2 * DAY,
      entries: [
        { kind: "lift", exerciseId: "hanging_leg_raise", scheme: "6-12", weight: 2.5, reps: [12, 12], target: 12, outcome: "hit" },
        { kind: "lift", exerciseId: "dips", scheme: "6-12", weight: 10, reps: [8, 8, 8], target: 8, outcome: "hit" },
      ],
    }],
  };
  const state = storage.fromSaved(JSON.stringify({ version: 11, state: old }));

  assert.equal(state.history["hanging_leg_raise:6-10"].weight, 1);
  assert.equal(state.history["custom_l_sit:6-10"].weight, prog.HOLD_MAX);
  assert.equal(state.history["dips:6-10"].weight, 10);
  assert.deepEqual([...state.log[0].entries.map((e) => e.weight)], [1, 10]);
  assert.deepEqual({ ...state.exerciseEdits.hanging_leg_raise }, { name: "HLR" });
  assert.deepEqual({ ...state.exerciseEdits.dips }, { increment: 5 });

  const lsit = state.custom.find((e) => e.id === "custom_l_sit");
  assert.equal(lsit.holds, true);
  assert.equal(lsit.increment, 1);
  assert.equal(lsit.startWeight, 2);
  assert.ok(!state.custom.find((e) => e.id === "custom_ring_dip").holds);

  // And a save already in seconds is left as it is.
  const again = storage.fromSaved(storage.toSaved(state));
  assert.equal(again.history["hanging_leg_raise:6-10"].weight, 1);
});

test("a one-side-at-a-time hold runs the first side to its target, a switch, then the second", () => {
  const T = 30;
  const hold = { startAt: 0, sides: T };
  assert.deepEqual({ ...store.holdPhase(hold, -2500) }, { side: "first", at: -3 });
  assert.deepEqual({ ...store.holdPhase(hold, 12000) }, { side: "first", at: 12 });
  assert.deepEqual({ ...store.holdPhase(hold, T * 1000) }, { side: "switch", at: -5 });
  assert.deepEqual({ ...store.holdPhase(hold, (T + 4.5) * 1000) }, { side: "switch", at: -1 });
  assert.deepEqual({ ...store.holdPhase(hold, (T + store.SWITCH + 7) * 1000) }, { side: "second", at: 7 });
  // Both sides at once: no side, the plain count.
  assert.deepEqual({ ...store.holdPhase({ startAt: 0 }, 41000) }, { side: null, at: 41 });
});

test("a side plank logs its weaker side", () => {
  let state = absDone(record("side_plank", 0, { rung: 0 }));
  const at = state.active.cursor;
  state = { ...state, active: { ...state.active, items: state.active.items.map((it, i) => (i === at ? { ...it, logged: it.logged.map(() => null) } : it)) } };
  assert.equal(exercises.byId("side_plank").sides, true);
  const T = 30;
  const started = store.startHold(state, 0, 0, T);
  const startAt = started.active.hold.startAt;
  const stopAt = (s) => store.stopHold(started, startAt + s * 1000).active.items[at].logged[0];
  // Second side held 20: 20.
  assert.equal(stopAt(T + store.SWITCH + 20), 20);
  // Second side past the first's 30: still 30, the weaker side.
  assert.equal(stopAt(T + store.SWITCH + 45), 30);
  // Stopped while changing sides: nothing logged.
  assert.equal(stopAt(T + 2), null);
  // Stopped on the first side at 18: 18.
  assert.equal(stopAt(18), 18);
});

test("a hold never logs past its target: the clock stops there, even left running", () => {
  let state = absDone(record("side_plank", 0, { rung: 0 }));
  const at = state.active.cursor;
  state = { ...state, active: { ...state.active, items: state.active.items.map((it, i) => (i === at ? { ...it, logged: it.logged.map(() => null) } : it)) } };
  const T = 30;
  // Both sides at once, with the target as the goal: five minutes behind a locked phone is still 30.
  const plain = store.startHold(state, 0, 0, undefined, T);
  assert.equal(store.stopHold(plain, plain.active.hold.startAt + 300 * 1000).active.items[at].logged[0], T);
  // Stopped early: what was held, short of the target.
  assert.equal(store.stopHold(plain, plain.active.hold.startAt + 22 * 1000).active.items[at].logged[0], 22);
});

test("a loaded carry at the top says the weight goes up and its time starts again", () => {
  const ladder = prog.ladderOf(exercises.byId("suitcase_carry"), SCHEME);
  const top = ladder.length - 1;
  const fact = store.nextTime(absDone({ lastTrainedAt: NOW - 3 * DAY, ...record("suitcase_carry", 12.5, { rung: top }) })).fact;
  assert.match(fact, /^Heavier next time: 15 kg, for \d+ s\.$/);
});

test("a hold at its top says so: the hollow hold at 40 seconds, and not a ladder's step with one above", () => {
  const store = load("@/store/session");
  const progression = load("@/lib/progression");
  const at = (state, id) => {
    const i = state.active.items.findIndex((it) => it.exerciseId === id);
    return store.currentPrescription({ ...state, active: { ...state.active, cursor: i } });
  };
  let state = store.startFrom(store.resetToDefault(), "advanced");
  state = store.buildWorkout(store.setNextWorkout(state, "push_a"));
  const item = state.active.items.find((it) => it.exerciseId === "hollow_hold");
  assert.ok(item, "Advanced push has the hollow hold");
  assert.ok(!at(state, "hollow_hold").top, "not at the top to begin with");
  // Up the ladder, every set held: 20, 30, 40, and 40 once more.
  let record = progression.freshState(exercises.byId("hollow_hold"));
  for (const s of [20, 30, 40]) record = progression.applyResult(record, item.scheme, item.logged.map(() => s), 1);
  assert.equal(record.maxed, true);
  const topped = { ...state, history: { ...state.history, [store.key("hollow_hold", item.scheme)]: record } };
  const p = at(topped, "hollow_hold");
  assert.deepEqual([p.reps, p.top], [40, true]);
  // Short of it once: no longer the top.
  const short = progression.applyResult(record, item.scheme, item.logged.map(() => 20), 2);
  assert.ok(!progression.prescribe(short, item.scheme, 2).top);
});

test("a hold's range is yours, in seconds, to three minutes; it carries on from where it was", () => {
  const store = load("@/store/session");
  const split = load("@/data/split");
  const hollow = exercises.byId("hollow_hold");
  const plank = exercises.byId("plank");
  // As it comes: the reps of a slot, five seconds each.
  assert.deepEqual({ ...prog.holdRange(hollow, "6-10") }, { min: 20, max: 40 });
  assert.deepEqual({ ...prog.holdRange(plank, "6-10") }, { min: 30, max: 50 });
  // Set in seconds: ten at a time, never under 20 or over 180.
  assert.equal(split.secondsScheme(20, 120), "20-120");
  assert.equal(split.secondsScheme(5, 400), "20-180");
  assert.equal(split.secondsScheme(34, 96), "30-100");
  assert.deepEqual([...prog.ladderOf(hollow, "20-60")], [20, 30, 40, 50, 60]);
  assert.deepEqual([...prog.ladderOf(plank, "60-60")], [60]);
  assert.equal(split.secondsRange("6-10"), null);
  assert.equal(split.secondsRange("10-14"), null);
  assert.equal(split.secondsRange("volume"), null);
  // A hold with seconds of its own keeps them, and a lift in that slot goes back to reps.
  assert.equal(prog.setsOwnSeconds(exercises.byId("dead_hang")), false);
  assert.deepEqual({ ...prog.holdRange(exercises.byId("farmer_carry"), "20-120") }, { min: 60, max: 60 });
  assert.deepEqual([...prog.ladderOf(exercises.byId("db_bench"), "20-120")], [6, 8, 10]);
  assert.equal(prog.holdRange(exercises.byId("db_bench"), "6-10"), null);

  // Topped out at 40 seconds, then given a top of two minutes in the editor: 50 next, not 20.
  let state = store.startFrom(store.resetToDefault(), "advanced");
  const workout = state.workouts.find((w) => w.exercises.some((e) => e.options.includes("hollow_hold")));
  const entry = workout.exercises.find((e) => e.options.includes("hollow_hold"));
  let record = prog.freshState(hollow);
  for (const s of [20, 30, 40]) record = prog.applyResult(record, entry.scheme, [s, s], 1);
  state = { ...state, history: { ...state.history, [store.key("hollow_hold", entry.scheme)]: record } };
  state = store.updateEntry(state, workout.id, entry.id, { scheme: split.secondsScheme(20, 120) });
  const built = store.buildWorkout(store.setNextWorkout(state, workout.id));
  const at = built.active.items.findIndex((it) => it.exerciseId === "hollow_hold");
  const open = { ...built, active: { ...built.active, cursor: at } };
  const p = store.currentPrescription(open);
  assert.deepEqual([p.reps, !!p.top], [50, false]);
  // Held to the end: 60 next time, under the new range.
  open.active.items[at].logged = open.active.items[at].logged.map(() => 50);
  const done = store.finishWorkout(open);
  const now = done.history[store.key("hollow_hold", "20-120")];
  assert.equal(prog.targetOf(prog.ladderOf(hollow, "20-120"), now), 60);
});
