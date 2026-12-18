const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// Four built-in plans: Push, pull, legs to start; the advanced one (id "pplppl"), Kettlebell Flow and Glutes at home to switch to.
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
const conditioning = load("@/data/conditioning");
const { guideFor } = load("@/data/guides");
const kit = load("@/data/kit");
const { PLANS } = load("@/data/plans");
const store = load("@/store/session");
const storage = load("@/store/storage");

const ids = (list) => list.map((w) => w.id).join();
const paused = (state) => state.removedWorkouts.map((r) => r.workout.id);

test("everyone starts on Push, pull, legs, with the advanced plan, Kettlebell Flow and Glutes at home waiting", () => {
  const state = store.resetToDefault();
  assert.equal(store.loopInUse(state), "ppl");
  assert.equal(ids(state.workouts), "push,pull,legs");
  const plans = store.loopsOf(state);
  assert.equal(plans.map((p) => p.name).join("|"), "PPL|PPL advanced|Kettlebell Flow|Glutes at home");
  assert.equal(ids(plans[1].workouts), ids(PLANS.pplppl));
});

test("every built-in plan's lift and routine is one the app knows", () => {
  for (const w of [...PLANS.pplppl, ...PLANS.kettlebell_flow, ...PLANS.glutes_home]) {
    for (const e of w.exercises) {
      for (const id of e.options) {
        const ex = exercises.byId(id);
        assert.ok(ex, `${w.id}/${id}`);
        assert.ok(ex.patterns.includes(e.pattern), `${w.id}/${id} is not ${e.pattern}`);
        assert.ok(guideFor(id), `${id} has no guide`);
        assert.notEqual(kit.needsOf({ id, equipment: ["unlisted"] })[0], "unlisted", `${id} has no equipment listed`);
      }
    }
    if (w.cardio.open) assert.ok(conditioning.cardioById(w.cardio.open.machine), w.id);
    if (w.warmup !== null) assert.equal(conditioning.routineUse(conditioning.mobilityById(w.warmup)), "warmup", w.warmup);
    assert.equal(conditioning.routineUse(conditioning.mobilityById(w.mobility)), "end", w.mobility);
  }
  assert.equal(PLANS.pplppl.map((w) => w.name).join(), "Push,Pull,Legs");
});

test("switching to PPLPPL keeps Push, pull, legs waiting as it was, and weights carry over", () => {
  let state = store.resetToDefault();
  state = store.setNextWorkout(store.renameWorkout(state, "push", { name: "My push" }), "pull");
  state = { ...state, history: { "db_bench:6-10": { exerciseId: "db_bench", weight: 30, rung: 1, downStreak: 0, deloads: 0 } } };
  const switched = store.switchLoop(state, "pplppl");
  assert.equal(store.loopInUse(switched), "pplppl");
  assert.equal(ids(switched.workouts), "push_a,pull_a,legs_a");
  assert.equal(paused(switched).length, 0, "nothing of the other plan is paused here");
  assert.equal(switched.nextWorkout, "push_a");
  assert.deepEqual(switched.history, state.history);
  // Its lifts and routines are in your lists, so nothing it names is missing.
  for (const w of PLANS.pplppl) for (const e of w.exercises) assert.ok(!switched.hidden.includes(e.options[0]), e.options[0]);
  for (const w of PLANS.pplppl) for (const r of [w.warmup, w.mobility, ...(w.extras ?? []).map((x) => x.routine)]) assert.ok(!switched.hiddenConditioning.includes(r), r);
  const bench = store.buildWorkout(switched).active.items.find((it) => it.exerciseId === "db_bench");
  assert.equal(bench.weight, 30, "the same bench, the same weight");

  // And back: your own push, pull and legs, where you left off.
  const back = store.switchLoop(switched, "ppl");
  assert.equal(ids(back.workouts), "push,pull,legs");
  assert.equal(store.workoutById(back, "push").name, "My push");
  assert.equal(back.nextWorkout, "pull");
});

test("a plan of your own: added empty, used, filled on Plan, and kept when you switch away", () => {
  let state = store.newLoop(store.resetToDefault(), "travel", "Travel");
  assert.equal(store.loopInUse(state), "ppl", "a new plan waits until you use it");
  state = store.switchLoop(state, "travel");
  assert.equal(state.workouts.length, 0);
  assert.equal(store.upNext(state), undefined);
  assert.equal(store.buildWorkout(state), state, "nothing to start");
  assert.equal(store.upcomingWorkouts(state, 3).length, 0);
  state = store.addWorkoutOfKind(state, "bw1", "bodyweight");
  assert.equal(store.upNext(state).id, "bw1");
  state = store.switchLoop(store.switchLoop(state, "pplppl"), "travel");
  assert.equal(ids(state.workouts), "bw1", "it comes back with its workout");
  assert.equal(store.loopsOf(state).map((p) => p.name).join("|"), "PPL|PPL advanced|Kettlebell Flow|Glutes at home|Travel");
});

test("a new plan is made whole from what you have: workouts there at once, all doable, started by Use", () => {
  const fresh = store.resetToDefault();
  const home = { gear: ["dumbbells", "bench"] };
  // Shown before it exists: looking changes nothing.
  assert.equal(store.workoutsForKit(fresh, "new", home).length, 3);
  let state = store.addPlan(fresh, "home", "Dumbbell PPL", home);
  assert.equal(store.loopInUse(state), "ppl", "it waits until you use it");
  const plan = store.loopsOf(state).find((p) => p.id === "home");
  assert.equal(plan.name, "Dumbbell PPL");
  assert.equal(ids(plan.workouts), "home_push,home_pull,home_legs", "no workout id shared with another plan");
  for (const w of plan.workouts) {
    assert.ok(w.exercises.length > 0, w.id);
    for (const e of w.exercises) assert.ok(kit.fits({ id: e.options[0] }, home), `${w.id} ${e.options[0]}`);
  }
  assert.equal(JSON.stringify(store.kitOfLoop(state, "home")), JSON.stringify(home));
  state = store.switchLoop(state, "home");
  assert.equal(store.upNext(state).id, "home_push");
  assert.ok(store.buildWorkout(state).active, "it starts");
  assert.equal(store.workoutFamily(state, state.workouts[1]), "pull", "each day keeps its kind");
  // A second with the same name gets a number; the same id is refused.
  assert.equal(store.addPlan(state, "home", "X", home), state);
  assert.equal(store.loopName(store.addPlan(state, "gym2", "PPL", undefined), "gym2"), "PPL 2");
});

test("plans can be renamed, and deleted when not in use; names stay unique", () => {
  let state = store.newLoop(store.resetToDefault(), "a", "Home");
  state = store.newLoop(state, "b", "Home");
  assert.equal(store.loopName(state, "b"), "Home 2");
  state = store.renameLoop(state, "ppl", "Gym");
  assert.equal(store.loopName(state, "ppl"), "Gym");
  assert.equal(store.renameLoop(state, "ppl", "  "), state, "a blank name is ignored");
  assert.equal(store.deleteLoop(state, "ppl"), state, "not the plan in use");
  state = store.deleteLoop(store.deleteLoop(store.deleteLoop(state, "pplppl"), "kettlebell_flow"), "glutes_home");
  assert.equal(store.loopsOf(state).map((p) => p.name).join("|"), "Gym|Home|Home 2");
  // Down to the one in use, it keeps its name.
  state = store.deleteLoop(store.deleteLoop(state, "a"), "b");
  assert.equal(store.loopsOf(state).map((p) => p.name).join(), "Gym");
});

test("each PPLPPL day opens with its cardio and drills and ends on one stretch", () => {
  let state = store.switchLoop(store.resetToDefault(), "pplppl");
  for (const w of PLANS.pplppl) {
    const built = store.buildWorkout(store.setNextWorkout(state, w.id));
    const items = built.active.items;
    assert.equal(items[0].exerciseId, w.cardio.open.machine, w.id);
    assert.ok(items.some((it) => it.exerciseId === w.warmup), `${w.id} has its drills`);
    assert.equal(items.at(-1).exerciseId, w.mobility, `${w.id} ends on its stretch`);
    // A pull-up is done at your step of its chain until you say where you are.
    const lifts = items.filter((it) => store.isLift(it)).map((it) => it.chain ?? it.exerciseId);
    assert.equal(lifts.join(), w.exercises.map((e) => e.options[0]).join(), w.id);
  }
});

test("the first lift of each PPLPPL day climbs 6–10 over three sets; small muscles keep to 10–14", () => {
  const state = store.switchLoop(store.resetToDefault(), "pplppl");
  const built = store.buildWorkout(state);
  const reps = (id) => {
    const at = built.active.items.findIndex((it) => it.exerciseId === id);
    return store.currentPrescription({ ...built, active: { ...built.active, cursor: at } });
  };
  assert.deepEqual([reps("db_bench").reps, reps("db_bench").sets], [6, 3]);
  assert.equal(reps("lateral_raise").reps, 10);
  assert.equal(reps("hollow_hold").reps, 20);
});

test("no plan change in the middle of a workout", () => {
  const training = store.buildWorkout(store.resetToDefault());
  assert.equal(store.switchLoop(training, "pplppl"), training);
});

test("plans survive a save and a load, and a backup restores them", () => {
  let state = store.switchLoop(store.newLoop(store.resetToDefault(), "travel", "Travel"), "pplppl");
  state = store.inLoop(state, "travel", (s) => store.addWorkoutOfKind(s, "bw1", "bodyweight"));
  const again = storage.fromSaved(storage.toSaved(state));
  assert.equal(store.loopInUse(again), "pplppl");
  assert.equal(ids(again.workouts), ids(state.workouts));
  assert.equal(JSON.stringify(store.loopsOf(again)), JSON.stringify(store.loopsOf(state)));
});

test("a save from before plans becomes two: the one in use, and the other from its paused workouts", () => {
  const v22 = (state) => JSON.stringify({ version: 22, state: { ...state, loops: undefined } });
  // On Push, pull, legs, with PPLPPL never tried: PPLPPL arrives fresh.
  let old = store.addWorkoutOfKind(store.resetToDefault(), "mine", "full");
  let now = storage.fromSaved(v22(old));
  assert.equal(store.loopInUse(now), "ppl");
  assert.equal(ids(now.workouts), "push,pull,legs,mine", "your own stay with the plan in use");
  assert.equal(ids(store.loopsOf(now)[1].workouts), ids(PLANS.pplppl));
  // On PPLPPL, switched to the old way: Push, pull, legs comes back from paused.
  const pausedPpl = {
    ...old,
    workouts: PLANS.pplppl,
    nextWorkout: "pull_a",
    removedWorkouts: old.workouts.map((workout, at) => ({ workout, at: 6 + at })),
    planOrder: [...ids(PLANS.pplppl).split(","), ...ids(old.workouts).split(",")],
  };
  now = storage.fromSaved(v22(pausedPpl));
  assert.equal(store.loopInUse(now), "pplppl");
  assert.equal(now.nextWorkout, "pull_a");
  assert.equal(ids(now.removedWorkouts.map((r) => r.workout)), "mine", "your own stay, paused, with the plan in use");
  const ppl = store.loopsOf(now).find((p) => p.id === "ppl");
  assert.equal(ids(ppl.workouts), "push,pull,legs");
});

test("a save whose PPLPPL days named their own routines gets the day mobility and the everyday stretch", () => {
  const old = PLANS.pplppl.map((w) => ({ ...w, warmup: `pplppl_${w.kind}`, mobility: `pplppl_${w.kind}_end` }));
  const state = { ...store.resetToDefault(), loops: undefined, workouts: old, nextWorkout: "push_a", hiddenConditioning: ["pplppl_push"], mobilityEdits: { pplppl_pull: { name: "Mine" } } };
  const now = storage.fromSaved(JSON.stringify({ version: 22, state }));
  assert.equal(store.loopInUse(now), "pplppl");
  for (const w of now.workouts) {
    assert.equal(w.warmup, conditioning.WARMUP[w.kind], w.id);
    assert.equal(w.mobility, "everyday", w.id);
  }
  assert.ok(!now.hiddenConditioning.some((id) => id.startsWith("pplppl_")));
  assert.equal(Object.keys(now.mobilityEdits).length, 0);
});

test("Push, Pull and Legs saved on the general warm-up open on their own day's", () => {
  const old = store.resetToDefault().workouts.map((w) => ({ ...w, warmup: "warmup" }));
  const state = { ...store.resetToDefault(), loops: undefined, workouts: old };
  const now = storage.fromSaved(JSON.stringify({ version: 22, state }));
  assert.equal(now.workouts.map((w) => w.warmup).join(), "warmup_push,warmup_pull,warmup_legs");
});

test("where you trained before plans becomes each plan's own kit", () => {
  const home = { gear: ["dumbbells"], weights: { dumbbells: [10, 20] } };
  const base = { ...store.resetToDefault(), loops: undefined };
  // Away with nothing: the plan in use is trained with nothing; the other at home.
  let now = storage.fromSaved(JSON.stringify({ version: 22, state: { ...base, place: "away", kits: { usual: home, away: { gear: [] } } } }));
  assert.equal(store.kitOfLoop(now, "ppl").gear.length, 0);
  assert.equal(store.kitOfLoop(now, "pplppl").gear.join(), "dumbbells");
  assert.equal(now.place, undefined);
  assert.equal(now.kits, undefined);
  // At the gym: both plans at a full gym.
  now = storage.fromSaved(JSON.stringify({ version: 22, state: base }));
  assert.equal(store.kitOfLoop(now, "ppl"), undefined);
  assert.equal(store.kitOfLoop(now, "pplppl"), undefined);
});

test("saves before version 25: a PPLPPL day's first lift at four sets goes to three; any other count stays", () => {
  const state = store.switchLoop(store.resetToDefault(), "pplppl");
  const set = (w, sets) => ({ ...w, exercises: [{ ...w.exercises[0], sets }, ...w.exercises.slice(1)] });
  const old = { ...state, workouts: state.workouts.map((w) => (w.id === "push_a" ? set(w, 4) : w.id === "pull_a" ? set(w, 5) : w)) };
  const fixed = storage.toThreeSets(old);
  const first = (id) => fixed.workouts.find((w) => w.id === id).exercises[0];
  assert.equal(first("push_a").sets, undefined);
  assert.equal(first("pull_a").sets, 5);
  const built = store.buildWorkout(fixed);
  assert.equal(store.currentPrescription({ ...built, active: { ...built.active, cursor: built.active.items.findIndex((it) => it.exerciseId === "db_bench") } }).sets, 3);
});

test("saves before version 26: the six PPLPPL days become three, on the same kind of day", () => {
  const six = ["push_a", "pull_a", "legs_a", "push_b", "pull_b", "legs_b"].map((id) => ({
    ...PLANS.pplppl.find((w) => w.id.split("_")[0] === id.split("_")[0]),
    id,
  }));
  let state = store.switchLoop(store.resetToDefault(), "pplppl");
  state = store.addWorkoutOfKind({ ...state, workouts: six, nextWorkout: "legs_a" }, "mine", "full");
  state = {
    ...state,
    loops: state.loops.map((l) => (l.id === "pplppl" ? { ...l, name: "Push, pull, legs, twice over" } : l)),
    choices: { "pull_a/Row": "kb_row", "push_b/Dips": "bench_dip" },
    history: { "db_bench:6-10": { exerciseId: "db_bench", weight: 30, rung: 1, downStreak: 0, deloads: 0 } },
  };
  const now = storage.fromSaved(JSON.stringify({ version: 25, state }));
  assert.equal(store.loopInUse(now), "pplppl");
  assert.equal(ids(now.workouts), "push_a,pull_a,legs_a,mine", "your own workout stays");
  assert.equal(now.nextWorkout, "legs_a", "after a Pull, Legs");
  assert.equal(store.loopName(now, "pplppl"), "PPL advanced");
  assert.equal(JSON.stringify(now.choices), JSON.stringify({ "pull_a/Row": "kb_row" }), "swaps on the kept days stay");
  assert.equal(now.history["db_bench:6-10"].weight, 30);
  assert.ok(!now.hiddenConditioning.includes("animal"));
  // The one-bell lifts on Legs, the carry at two sets, and in your list.
  const legs = now.workouts.find((w) => w.id === "legs_a").exercises;
  // Version 33 adds the pistol after the single-leg hinge.
  assert.equal(legs.map((e) => e.options[0]).join(), "goblet_squat,db_rdl,kb_single_leg_rdl,pistol_squat,single_leg_ext,kb_suitcase_carry");
  assert.equal(legs.at(-1).sets, 2);
  assert.ok(!now.hidden.includes("kb_suitcase_carry") && !now.hidden.includes("kb_single_leg_rdl"));
  // From a second-version day, the first version of the same.
  const fromB = storage.fromSaved(JSON.stringify({ version: 25, state: { ...state, nextWorkout: "push_b" } }));
  assert.equal(fromB.nextWorkout, "push_a");
  // Waiting, renamed: its name stays, and Push, pull, legs is untouched.
  const waiting = store.renameLoop(store.switchLoop(state, "ppl"), "pplppl", "Mine");
  const later = storage.fromSaved(JSON.stringify({ version: 25, state: waiting }));
  assert.equal(store.loopInUse(later), "ppl");
  assert.equal(ids(later.workouts), "push,pull,legs");
  assert.equal(store.loopName(later, "pplppl"), "Mine");
  assert.equal(ids(store.loopsOf(later).find((l) => l.id === "pplppl").workouts), "push_a,pull_a,legs_a,mine");
});

test("a waiting plan keeps its kit when you switch to it and back", () => {
  const home = { gear: ["dumbbells"], weights: { dumbbells: [10, 20] } };
  let state = store.setLoopKit(store.resetToDefault(), "pplppl", home);
  state = store.switchLoop(store.switchLoop(state, "pplppl"), "ppl");
  assert.equal(store.kitOfLoop(state, "pplppl").gear.join(), "dumbbells");
});

test("Push opens with the animal routine, the get-up at its end", () => {
  const state = store.switchLoop(store.resetToDefault(), "pplppl");
  const built = store.buildWorkout(state);
  const at = (id) => built.active.items.findIndex((it) => it.exerciseId === id);
  assert.ok(at("warmup_push") >= 0 && at("animal") > at("warmup_push"), "after the shoulders");
  assert.ok(at("animal") < at("db_bench"), "before the first lift");
  assert.equal(conditioning.mobilityById("animal").moves.at(-1).id, "turkish_get_up");
});

test("Kettlebell Flow: one workout of six kettlebell lifts, Daily first and no cardio", () => {
  const state = store.switchLoop(store.resetToDefault(), "kettlebell_flow");
  assert.equal(ids(state.workouts), "kb_flow");
  const built = store.buildWorkout(state);
  const items = built.active.items;
  assert.equal(items[0].exerciseId, "daily");
  assert.equal(items[1].exerciseId, "kb_goblet_squat", "no day warm-up after Daily");
  assert.equal(items.at(-1).exerciseId, "everyday");
  assert.ok(!items.some((it) => conditioning.cardioById(it.exerciseId)), "no cardio");
  const lifts = items.filter((it) => store.isLift(it)).map((it) => it.exerciseId);
  assert.equal(lifts.join(), "kb_goblet_squat,kb_press,kb_single_leg_rdl,kb_swing,kb_row,kb_suitcase_carry");
  for (const id of lifts) assert.ok(!state.hidden.includes(id), id);
  // Finished, it comes round again.
  assert.equal(store.upNext(store.finishWorkout(built, Date.now())).id, "kb_flow");
});

test("saves before version 27 get Kettlebell Flow, waiting; the plan in use stays", () => {
  const state = store.switchLoop(store.resetToDefault(), "pplppl");
  const old = { ...state, loops: state.loops.filter((l) => l.id !== "kettlebell_flow" && l.id !== "glutes_home") };
  const now = storage.fromSaved(JSON.stringify({ version: 26, state: old }));
  assert.equal(store.loopInUse(now), "pplppl");
  assert.equal(store.loopsOf(now).map((p) => p.id).join(), "ppl,pplppl,kettlebell_flow,glutes_home");
  assert.equal(ids(store.loopsOf(now)[2].workouts), "kb_flow");
  // Once there, never added twice.
  assert.equal(store.loopsOf(storage.fromSaved(storage.toSaved(now))).length, 4);
});

test("saves before version 31 get Glutes at home, waiting, once", () => {
  const state = store.resetToDefault();
  const old = { ...state, loops: state.loops.filter((l) => l.id !== "glutes_home") };
  const now = storage.fromSaved(JSON.stringify({ version: 30, state: old }));
  assert.equal(store.loopInUse(now), "ppl");
  assert.equal(store.loopsOf(now).map((p) => p.id).join(), "ppl,pplppl,kettlebell_flow,glutes_home");
  assert.equal(store.loopsOf(storage.fromSaved(storage.toSaved(now))).length, 4);
});

test("Glutes at home: one workout at home, warmed up for the hips, swing first and the bridge last", () => {
  const state = store.switchLoop(store.resetToDefault(), "glutes_home");
  assert.equal(ids(state.workouts), "glutes_home");
  const built = store.buildWorkout(state);
  const items = built.active.items;
  assert.ok(!items.some((it) => conditioning.cardioById(it.exerciseId)), "no cardio at home");
  assert.equal(items.at(-1).exerciseId, "everyday");
  const lifts = items.filter((it) => store.isLift(it)).map((it) => it.exerciseId);
  assert.equal(lifts.join(), "kb_swing,kb_goblet_squat,bw_split_squat,kb_single_leg_rdl,glute_bridge,side_lying_leg_raise");
  for (const id of lifts) {
    assert.ok(!state.hidden.includes(id), id);
    for (const need of kit.needsOf({ id })) assert.equal(need, "kettlebell", `${id} needs ${need}`);
  }
  for (const id of exercises.GLUTE_IDS) assert.ok(guideFor(id).reviewedOn, `${id} has a checked guide`);
  assert.equal(store.upNext(store.finishWorkout(built, Date.now())).id, "glutes_home");
});

test("the KB suitcase carry is a minute a side, two sets, and its bell goes up when both make the minute", () => {
  const state = store.switchLoop(store.resetToDefault(), "kettlebell_flow");
  const built = store.buildWorkout(state);
  const at = built.active.items.findIndex((it) => it.exerciseId === "kb_suitcase_carry");
  const carry = store.currentPrescription({ ...built, active: { ...built.active, cursor: at } });
  assert.deepEqual([carry.reps, carry.sets], [60, 2]);
});

test("saves before version 27: the one-bell lifts start in the library, and a Legs day you changed stays", () => {
  let state = store.resetToDefault();
  const old = { ...state, loops: state.loops.filter((l) => l.id !== "kettlebell_flow"), hidden: state.hidden.filter((id) => !id.startsWith("kb_s")) };
  const now = storage.fromSaved(JSON.stringify({ version: 26, state: old }));
  assert.ok(now.hidden.includes("kb_suitcase_carry") && now.hidden.includes("kb_single_leg_rdl"), "not on Push, pull, legs");
  const waitingLegs = store.loopsOf(now).find((l) => l.id === "pplppl").workouts.find((w) => w.id === "legs_a");
  assert.equal(waitingLegs.exercises.at(-1).options[0], "kb_suitcase_carry");
  // A carry slot you set to one set keeps it.
  const mine = store.inLoop(old, "pplppl", (s) => ({ ...s, workouts: s.workouts.map((w) => (w.id === "legs_a" ? { ...w, exercises: w.exercises.map((e) => (e.id === "Carry" ? { ...e, options: ["suitcase_carry"], sets: 1 } : e)) } : w)) }));
  const kept = store.loopsOf(storage.fromSaved(JSON.stringify({ version: 26, state: mine }))).find((l) => l.id === "pplppl").workouts.find((w) => w.id === "legs_a");
  assert.equal(kept.exercises.at(-1).sets, 1);
});

test("saves before version 28 open every workout on Daily; the general warm-up and changed moves give way", () => {
  // Before Quick daily, as a version 27 save was.
  let state = store.resetToDefault();
  state = { ...state, workouts: state.workouts.map(({ daily: _quick, ...w }) => w) };
  // As a version 27 save had them: Kettlebell Flow on the kung fu mobility,
  // a workout that chose the general warm-up, and a reworked built-in changed.
  state = store.inLoop(state, "kettlebell_flow", (s) => ({ ...s, workouts: s.workouts.map((w) => ({ ...w, warmup: "kung_fu" })) }));
  state = store.setWarmup(state, "push", "warmup");
  state = { ...state, mobilityEdits: { warmup_push: { name: "Shoulders", moves: [] }, warmup: { moves: [] }, yoga: { moves: [] } } };
  const now = storage.fromSaved(JSON.stringify({ version: 27, state }));
  assert.equal(store.workoutById(now, "push").warmup, undefined, "back to its day's own");
  const kb = store.inLoop(now, "kettlebell_flow", (s) => {
    assert.equal(s.workouts[0].warmup, null);
    return s;
  });
  assert.equal(kb, now);
  assert.deepEqual(JSON.parse(JSON.stringify(now.mobilityEdits)), { warmup_push: { name: "Shoulders" }, yoga: { moves: [] } });
  const items = store.buildWorkout(store.setNextWorkout(now, "push")).active.items;
  // Daily, then version 29 makes it the quick one on the easy plan.
  assert.equal(items[1].exerciseId, "daily_quick");
  assert.equal(items[2].exerciseId, "warmup_push");
});

test("saves before version 29 open the easy plan on Quick daily, unless a day chose its own", () => {
  let state = store.resetToDefault();
  state = { ...state, workouts: state.workouts.map(({ daily: _quick, ...w }) => w) };
  state = store.setDaily(state, "pull", "kung_fu");
  state = store.setDaily(state, "legs", null);
  const now = storage.fromSaved(JSON.stringify({ version: 28, state }));
  assert.equal(store.workoutById(now, "push").daily, "daily_quick");
  assert.equal(store.workoutById(now, "pull").daily, "kung_fu", "chosen, kept");
  assert.equal(store.workoutById(now, "legs").daily, null, "taken out, stays out");
  // The advanced plan, waiting, keeps the whole of Daily.
  store.inLoop(now, "pplppl", (s) => {
    for (const w of s.workouts) assert.equal(store.dailyPlan(s, w).id, "daily");
    return s;
  });
});

test("saves before version 32: the new glute lifts wait in the library, and a waiting Glutes at home gains its last slot", () => {
  const fresh = store.resetToDefault();
  const glutes = fresh.loops.find((l) => l.id === "glutes_home");
  const v31 = glutes.body.workouts.map((w) => ({ ...w, exercises: w.exercises.filter((e) => e.id !== "Side of the hip") }));
  const old = {
    ...fresh,
    hidden: fresh.hidden.filter((id) => !exercises.GLUTE_IDS.includes(id)),
    loops: fresh.loops.map((l) => (l.id === "glutes_home" ? { ...l, body: { ...l.body, workouts: v31 } } : l)),
  };
  const now = storage.fromSaved(JSON.stringify({ version: 31, state: old }));
  for (const id of exercises.GLUTE_IDS) assert.ok(now.hidden.includes(id), id);
  const used = store.switchLoop(now, "glutes_home");
  assert.equal(used.workouts[0].exercises.at(-1).options[0], "side_lying_leg_raise");
  assert.ok(!used.hidden.includes("side_lying_leg_raise"), "in use, it leaves the library");
  // Run again, nothing is added twice.
  const again = storage.fromSaved(JSON.stringify({ version: 31, state: storage.fromSaved(storage.toSaved(now)) }));
  assert.equal(again.loops.find((l) => l.id === "glutes_home").body.workouts[0].exercises.length, 6);
});

test("saves before version 33: the advanced Legs gains the pistol, its Push opens on raises, in use or waiting", () => {
  // The advanced plan as it was: no pistol, raises fourth.
  const old = PLANS.pplppl.map((w) => ({
    ...w,
    exercises: w.id === "legs_a"
      ? w.exercises.filter((e) => e.id !== "Pistol squat")
      : w.id === "push_a"
        ? [...w.exercises.slice(1, 4), w.exercises[0], ...w.exercises.slice(4)]
        : w.exercises,
  }));
  const check = (state, label) => {
    const now = storage.fromSaved(JSON.stringify({ version: 32, state }));
    const plan = store.viewLoop(now, "pplppl");
    const legs = plan.workouts.find((w) => w.id === "legs_a").exercises.map((e) => e.id);
    assert.equal(legs[legs.indexOf("Single-leg hinge") + 1], "Pistol squat", label);
    assert.equal(plan.workouts.find((w) => w.id === "push_a").exercises[0].id, "Shoulders", label);
    assert.ok(now.hidden.includes("pistol_squat"), `${label}: the steps wait in the library`);
  };
  const inUse = store.switchLoop(store.resetToDefault(), "pplppl");
  check({ ...inUse, workouts: old }, "in use");
  const waiting = store.resetToDefault();
  check({ ...waiting, loops: waiting.loops.map((l) => (l.id === "pplppl" ? { ...l, body: { ...l.body, workouts: old } } : l)) }, "waiting");
});

test("saves before version 34: the push-pull-legs plans are called PPL and PPL advanced, unless you named them", () => {
  const state = store.resetToDefault();
  const named = (ppl, adv) => ({ ...state, loops: state.loops.map((l) => (l.id === "ppl" ? { ...l, name: ppl } : l.id === "pplppl" ? { ...l, name: adv } : l)) });
  let now = storage.fromSaved(JSON.stringify({ version: 33, state: named("Push, pull, legs", "Push, pull, legs, advanced") }));
  assert.equal(store.loopName(now, "ppl"), "PPL");
  assert.equal(store.loopName(now, "pplppl"), "PPL advanced");
  now = storage.fromSaved(JSON.stringify({ version: 33, state: named("Gym days", "Push, pull, legs, advanced") }));
  assert.equal(store.loopName(now, "ppl"), "Gym days", "a name of your own stays");
});

test("Home is two workouts that need nothing, taking turns; made for a kettlebell it is the Flow and a bodyweight day", () => {
  const fresh = store.resetToDefault();
  assert.equal(store.homeMade(fresh), false);
  const names = (s) => s.workouts.map((w) => w.name).join(" / ");
  const lifts = (s, i) => store.liftsToRun(s, s.workouts[i]).map((l) => l.exerciseId);
  // Nothing is asked: two full-body days, every lift done with nothing at all.
  const bare = store.goToPlace(fresh, "home");
  assert.equal(store.placeNow(bare), "home");
  assert.equal(names(bare), "Full body A / Full body B");
  assert.equal(lifts(bare, 0).join(), "bw_squat,push_up,superman,bw_split_squat,plank");
  assert.equal(lifts(bare, 1).join(), "glute_bridge,pike_push_up,bird_dog,side_lying_leg_raise,dead_bug");
  for (const i of [0, 1]) for (const id of lifts(bare, i)) assert.deepEqual([...kit.needsOf({ id })], [], `${id} needs something`);
  // No bar, no pull: an inverted row needs something to hang under.
  assert.deepEqual([...kit.needsOf({ id: "inverted_row" })], ["pullup_bar"]);
  // Made for a kettlebell (a plan made for you, later): the Flow as written, then a day without the bell.
  const bell = store.goToPlace(fresh, "home", { gear: ["kettlebell"] });
  assert.equal(names(bell), "Kettlebell Flow / Bodyweight");
  assert.equal(lifts(bell, 0).join(), "kb_goblet_squat,kb_press,kb_single_leg_rdl,kb_swing,kb_row,kb_suitcase_carry");
  assert.ok(lifts(bell, 1).includes("superman"));
  assert.ok(lifts(store.goToPlace(fresh, "home", { gear: ["kettlebell", "pullup_bar"] }), 1).includes("pullup"));
  // Made, it is as Klay makes it; going there again changes nothing.
  assert.equal(store.canStartOver(bare), false);
  assert.equal(names(store.goToPlace(store.goToPlace(bell, "gym"), "home")), "Kettlebell Flow / Bodyweight");
});

test("a new plan of your own: a copy, one of Klay's, or empty; the one you are on is untouched", () => {
  const begun = store.applyPlan(store.resetToDefault(), { home: null, time: "long", easy: [], lifter: { experience: "new" } });
  // Everyone has one plan, "My plan": Klay's old extras, waiting untouched, are not listed.
  assert.equal(store.plansOf(begun).map((p) => p.name).join("|"), "My plan|Kettlebell Flow|Glutes at home");
  const slot = begun.workouts[0].exercises[0].id;
  const mine = { ...begun, choices: { ...begun.choices, [`push/${slot}`]: "machine_chest" } };
  const before = JSON.stringify([mine.workouts, mine.nextWorkout]);

  // A copy: the same workouts and swaps under ids of its own, waiting.
  const copied = store.addPlanFrom(mine, "p1", "copy");
  assert.equal(JSON.stringify([copied.workouts, copied.nextWorkout]), before);
  assert.equal(store.plansOf(copied).map((p) => p.name).join("|"), "My plan|Kettlebell Flow|Glutes at home|My plan copy");
  const copy = store.plansOf(copied).find((p) => p.id === "p1");
  assert.equal(copy.workouts.map((w) => w.id).join(), "p1_push,p1_pull,p1_legs");
  assert.equal(copied.choices[`p1_push/${slot}`], "machine_chest");
  // Changing the copy leaves the first plan alone, and the other way round.
  let on = store.switchLoop(copied, "p1");
  assert.equal(store.loopInUse(on), "p1");
  on = store.deleteWorkout(on, "p1_legs");
  const back = store.switchLoop(on, "ppl");
  assert.equal(JSON.stringify([back.workouts, back.nextWorkout]), before);
  assert.equal(store.plansOf(back).find((p) => p.id === "p1").workouts.length, 2);
  // A workout builds and runs in the copy.
  assert.ok(store.buildWorkout(on).active.items.length > 0);

  // Klay's own, and empty.
  let all = mine;
  for (const [id, start] of [["a", "simple"], ["b", "advanced"], ["c", "home"], ["d", "home_bell"], ["e", "empty"]]) all = store.addPlanFrom(all, id, start);
  const by = Object.fromEntries(store.plansOf(all).map((p) => [p.id, p]));
  assert.equal(by.a.name, "Simple");
  assert.equal(by.a.workouts.map((w) => w.exercises.length).join(), "3,3,3");
  assert.equal(by.b.name, "Advanced");
  assert.ok(by.b.workouts.every((w) => w.exercises.length >= 5));
  assert.equal(by.c.workouts.map((w) => w.name).join("|"), "Full body A|Full body B");
  assert.equal(by.d.workouts.map((w) => w.name).join("|"), "Kettlebell Flow|Bodyweight");
  assert.equal(by.e.workouts.length, 0);
  for (const id of ["a", "b", "c", "d"]) {
    assert.ok(by[id].workouts.every((w) => w.id.startsWith(`${id}_`)), `${id} shares a workout id`);
    assert.ok(store.buildWorkout(store.switchLoop(all, id)).active.items.length > 0, `${id} does not run`);
  }
  // The same name twice gets a number; the same id twice changes nothing.
  assert.equal(store.loopName(store.addPlanFrom(all, "a2", "simple"), "a2"), "Simple 2");
  assert.equal(store.addPlanFrom(all, "a", "advanced"), all);
});

test("gym lists put away on the shelf for a day become plans of their own", () => {
  const begun = store.applyPlan(store.resetToDefault(), { home: null, time: "long", easy: [], lifter: { experience: "new" } });
  const put = { body: { workouts: begun.workouts.slice(0, 2), nextWorkout: "pull", removedWorkouts: [] }, choices: { "push/x": "machine_chest" }, growth: begun.growth };
  const now = store.shelfToPlans({ ...begun, shelf: { beginner: put } });
  assert.equal(now.shelf, undefined);
  const made = store.plansOf(now).find((p) => p.id === "was_beginner");
  assert.equal(made.name, "Simple");
  assert.equal(made.workouts.map((w) => w.id).join(), "was_beginner_push,was_beginner_pull");
  assert.equal(now.choices["was_beginner_push/x"], "machine_chest");
  assert.equal(JSON.stringify(now.workouts), JSON.stringify(begun.workouts));
  assert.equal(store.shelfToPlans(begun), begun);
});
