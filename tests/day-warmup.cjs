const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// Every day opens with its warm-up, right after the cardio: moves for what
// that day works — shoulders and chest, the back and lats, or the legs.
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
const conditioning = load("@/data/conditioning");
const guides = load("@/data/guides");

const fresh = () => store.resetToDefault();
const plain = (value) => JSON.parse(JSON.stringify(value));
const started = (state, id) => store.buildWorkout(store.setNextWorkout(state, id)).active.items;
const warmupOf = (state, id) => started(state, id).find((it) => it.slot === store.WARMUP_SLOT);
/** The workouts with no warm-up of their own, so each takes its day's. */
const byDay = (state) => ({ ...state, workouts: state.workouts.map(({ warmup: _own, ...w }) => w) });

test("the easy plan opens each day on Quick daily, then that day's mobility, straight after the cardio", () => {
  const items = started(fresh(), "push");
  assert.equal(items[1].slot, "Daily");
  assert.equal(items[1].exerciseId, "daily_quick");
  assert.equal(items[2].slot, "Warm-up");
  assert.equal(items[2].exerciseId, "warmup_push");
  assert.equal(items[3].exerciseId, "db_bench");
  assert.equal(warmupOf(fresh(), "pull").exerciseId, "warmup_pull");
  assert.equal(warmupOf(fresh(), "legs").exerciseId, "warmup_legs");
  const preview = store.workoutPreview(fresh(), store.workoutById(fresh(), "push"));
  assert.deepEqual(plain(preview.slice(0, 3).map((r) => r.name)), ["Treadmill", "Quick daily", "Push mobility"]);
  // The general warm-up is retired for Daily, but a session started with it still reads.
  assert.ok(!conditioning.MOBILITY.some((m) => m.id === "warmup"));
  assert.equal(conditioning.mobilityById("warmup").moves.length, 4);
});

test("Daily is ten to twelve minutes: spine, hips on the floor, standing, then kicks", () => {
  const daily = conditioning.mobilityById("daily");
  assert.equal(conditioning.routineUse(daily), "warmup");
  assert.deepEqual(plain(daily.moves.map((m) => m.id)), [
    "cat_cow", "worlds_greatest", "hip_switch", "hip_ir", "hip_opener", "kickups",
    "wide_stance", "side_stance", "box_stretch", "front_kick_swing", "side_kick_swing",
  ]);
  const minutes = store.routineMinutes(daily);
  assert.ok(minutes >= 8 && minutes <= 12, `Daily is ${minutes} min`);
  // The wide stance is bounced, as the kung fu class does it: fifty, about a minute.
  const wide = daily.moves.find((m) => m.id === "wide_stance");
  assert.equal(wide.reps, 50);
  assert.equal(wide.seconds, 60);
});

test("Quick daily is four of Daily's moves, in about three minutes, with a voice", () => {
  const daily = conditioning.mobilityById("daily");
  const quick = conditioning.mobilityById("daily_quick");
  assert.equal(conditioning.routineUse(quick), "warmup");
  assert.deepEqual(plain(quick.moves.map((m) => m.id)), ["cat_cow", "worlds_greatest", "hip_switch", "front_kick_swing"]);
  for (const m of quick.moves) assert.ok(daily.moves.some((d) => d.id === m.id), `${m.id} is one of Daily's`);
  const minutes = store.routineMinutes(quick);
  assert.ok(minutes >= 2 && minutes <= 4, `Quick daily is ${minutes} min`);
  // Every workout of the advanced plan and Kettlebell Flow still open on the whole of Daily.
  for (const id of ["pplppl", "kettlebell_flow"]) {
    store.inLoop(fresh(), id, (s) => {
      for (const w of s.workouts) assert.equal(store.dailyPlan(s, w).id, "daily", `${id}: ${w.id}`);
      return s;
    });
  }
});

test("every routine is talked through: its name at each end, every move's name, every line recorded", () => {
  const recorded = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../assets/voice/index.json"), "utf8"));
  const spoken = load("@/data/spoken");
  for (const r of conditioning.MOBILITY) {
    assert.ok(recorded[`start:${r.id}`] && recorded[`finished:${r.id}`], r.id);
    for (const m of r.moves) assert.ok(recorded[`next:${conditioning.pictureOf(m)}`], `${r.id}: ${m.id}`);
  }
  for (const s of conditioning.STRETCHES) assert.ok(recorded[`next:${s.id}`], s.id);
  for (const k of Object.keys(spoken.LINES)) assert.equal(recorded[k]?.text, spoken.LINES[k], k);
  for (const k of ["left", "go", ...Object.values(spoken.VARIANTS).flat()]) assert.ok(recorded[k], k);
});

test("Daily can be taken out of a workout, swapped, and put back", () => {
  const daily = (state, id) => started(state, id).find((it) => it.slot === store.DAILY_SLOT);
  let state = store.chooseRoutine(fresh(), "push", "daily", null);
  assert.equal(daily(state, "push"), undefined);
  assert.equal(daily(state, "pull").exerciseId, "daily_quick", "only that workout");
  state = store.chooseRoutine(state, "push", "daily", "kung_fu");
  assert.equal(daily(state, "push").exerciseId, "kung_fu");
  state = store.setDaily(state, "push", undefined);
  assert.equal(daily(state, "push").exerciseId, "daily");
  // A workout's own order from before Daily: it goes in straight after the cardio.
  const ordered = { ...state, workouts: state.workouts.map((w) => (w.id === "push" ? { ...w, order: { start: ["Warm-up", "Cardio · open"] } } : w)) };
  assert.deepEqual(plain(store.partIds(store.workoutById(ordered, "push"), "start")), ["Warm-up", "Cardio · open", "Daily"]);
});

test("a workout with no warm-up of its own opens with its day's", () => {
  const state = byDay(fresh());
  assert.equal(warmupOf(state, "push").exerciseId, "warmup_push");
  assert.equal(warmupOf(state, "pull").exerciseId, "warmup_pull");
  assert.equal(warmupOf(state, "legs").exerciseId, "warmup_legs");
});

test("each day's mobility readies what the day works", () => {
  const moves = (id) => plain(conditioning.mobilityById(id).moves.map((m) => m.id));
  assert.deepEqual(moves("warmup_push"), ["wall_slide", "band_pull_apart", "band_external_rotation"]);
  assert.deepEqual(moves("warmup_pull"), ["dead_hang", "scap_pullup", "thread_needle"]);
  assert.deepEqual(moves("warmup_legs"), ["ankle_rock", "goblet_hold"]);
  for (const id of Object.values(conditioning.WARMUP)) {
    const routine = conditioning.mobilityById(id);
    // Two or three moves: Daily has done the rest.
    assert.ok(routine.moves.length <= 3, `${id} is two or three moves`);
    assert.ok(store.routineMinutes(routine) <= 4, `${id} is short`);
    for (const m of routine.moves.filter((m) => m.stretch)) assert.ok(guides.guideFor(m.stretch), `${m.stretch} has a guide`);
  }
});

test("the day is what its lifts mostly are", () => {
  // Legs with two presses added is still mostly legs.
  let state = store.addExerciseToWorkout(byDay(fresh()), "legs", "db_shoulder");
  assert.equal(warmupOf(state, "legs").exerciseId, "warmup_legs");
  state = store.addExerciseToWorkout(state, "legs", "db_bench");
  state = store.addExerciseToWorkout(state, "legs", "dips");
  state = store.addExerciseToWorkout(state, "legs", "machine_chest");
  state = store.addExerciseToWorkout(state, "legs", "ohp");
  assert.equal(store.warmupDay(state, store.workoutById(state, "legs")), "push");
});

test("away from a gym the moves that need a bar or a bell become ones that need nothing", () => {
  const pull = conditioning.awayVersion(conditioning.mobilityById("warmup_pull"));
  assert.equal(pull.id, "warmup_pull:away");
  assert.deepEqual(plain(pull.moves.map((m) => m.id)), ["lat_wall", "prone_y_raise", "thread_needle"]);
  assert.deepEqual(plain(conditioning.mobilityById("warmup_pull:away")), plain(pull));
  const legs = conditioning.awayVersion(conditioning.mobilityById("warmup_legs"));
  assert.equal(legs.moves.at(-1).id, "bodyweight_squat");
  // The bands go; a swap already in the routine is not done twice.
  const push = conditioning.awayVersion(conditioning.mobilityById("warmup_push"));
  assert.deepEqual(plain(push.moves.map((m) => m.id)), ["wall_slide", "prone_y_raise"]);
});

test("the warm-up can be taken out, put back, or swapped for another", () => {
  let state = store.setWarmup(fresh(), "push", null);
  assert.equal(warmupOf(state, "push"), undefined);
  state = store.setWarmup(state, "push", undefined);
  assert.equal(warmupOf(state, "push").exerciseId, "warmup_push");
  state = store.setWarmup(state, "pull", "warmup_legs");
  assert.equal(warmupOf(state, "pull").exerciseId, "warmup_legs");
});

test("an old save that chose the shoulder warm-up gets the day's warm-up instead", () => {
  const state = store.setWarmup(fresh(), "push", "shoulder_warmup");
  assert.equal(warmupOf(state, "push").exerciseId, "warmup_push");
  // A session started with it still reads.
  assert.equal(conditioning.mobilityById("shoulder_warmup").moves.length, 3);
  assert.equal(conditioning.mobilityById("shoulder_warmup_away").moves.length, 3);
});

test("every move is set by its time, and a move done for reps keeps its pace", () => {
  let state = fresh();
  const move = (routine, id) => conditioning.mobilityById(routine).moves.find((m) => m.id === id);
  const before = move("warmup_push", "wall_slide");
  assert.ok(before.reps, "wall slides are done for reps");
  // One step is fifteen seconds, as for a hold; the reps follow the time.
  state = store.nudgeHold(state, "warmup_push", "wall_slide", 1);
  const longer = move("warmup_push", "wall_slide");
  assert.equal(longer.seconds, before.seconds + 15);
  assert.equal(longer.reps, Math.round((before.reps * longer.seconds) / before.seconds));
  for (let i = 0; i < 40; i++) state = store.nudgeHold(state, "warmup_push", "wall_slide", -1);
  assert.equal(move("warmup_push", "wall_slide").seconds, 15);
  assert.ok(move("warmup_push", "wall_slide").reps >= 1);
  // A hold on the clock steps the same way, and has no reps.
  state = store.nudgeHold(state, "warmup_legs", "goblet_hold", 1);
  assert.equal(move("warmup_legs", "goblet_hold").seconds, 75);
  assert.equal(move("warmup_legs", "goblet_hold").reps, undefined);
});


test("every move runs a whole step of 15 seconds: 15, 30, 45, 60", () => {
  const off = [];
  for (const routine of conditioning.MOBILITY) {
    for (const m of routine.moves) if (m.seconds < 15 || m.seconds % 15 !== 0) off.push(`${routine.id}/${m.id}: ${m.seconds}s`);
  }
  for (const s of conditioning.STRETCHES) if (s.seconds < 15 || s.seconds % 15 !== 0) off.push(`${s.id}: ${s.seconds}s`);
  assert.deepEqual(off, []);
  // Counted in reps, the time still lands on a step; cat-cow is slow, a breath each way.
  assert.equal(conditioning.secondsFor(6), 15);
  assert.equal(conditioning.toStep(36), 30);
  assert.equal(conditioning.toStep(5), 15);
  const daily = conditioning.mobilityById("daily");
  assert.equal(daily.moves.find((m) => m.id === "cat_cow").seconds, 30);
});

test("the dead hang grows 5 seconds each time it is held to the end, from 45 up to a minute", () => {
  /** A pull day with the warm-up's dead hang done or skipped, and one set logged so it commits. */
  const pullDay = (state, status) => {
    let s = store.buildWorkout(store.setNextWorkout(state, "pull"));
    const at = s.active.items.findIndex((it) => it.exerciseId === "warmup_pull");
    s = store.atCard(s, at);
    s = store.resolveRoutineStep(s, 0, status);
    const items = s.active.items.map((it) => (it.logged && !it.kind ? { ...it, logged: it.logged.map(() => 8) } : it));
    return store.finishWorkout({ ...s, active: { ...s.active, items } });
  };
  const hang = (state) => {
    let s = store.buildWorkout(store.setNextWorkout(state, "pull"));
    s = store.atCard(s, s.active.items.findIndex((it) => it.exerciseId === "warmup_pull"));
    return store.currentRoutine(s).moves.find((m) => m.id === "dead_hang").seconds;
  };

  let state = fresh();
  assert.equal(hang(state), 45, "one hang of 45 to start");
  state = pullDay(state, "done");
  assert.equal(hang(state), 50);
  state = pullDay(state, "skipped");
  assert.equal(hang(state), 50, "cut short, it stays");
  for (let i = 0; i < 20; i++) state = pullDay(state, "done");
  assert.equal(hang(state), 60, "up to a minute");
});
