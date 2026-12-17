const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// The real starting-weight rules, store and exercise list, without a native runtime.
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

const { EXERCISES, byId } = load("@/data/exercises");
const { START_RATIO } = load("@/data/start-ratios");
const start = load("@/lib/start-weight");
const store = load("@/store/session");

const loaded = EXERCISES.filter((e) => !e.bodyweight && !e.holds && !e.timed && !e.unloaded);

test("every loaded exercise has an existing ratio or an explicit starting placeholder", () => {
  for (const e of loaded) assert.ok(START_RATIO[e.id] || e.startWeight > 0, `${e.id} has no starting load`);
  const ids = new Set(EXERCISES.map((e) => e.id));
  for (const id of Object.keys(START_RATIO)) assert.ok(ids.has(id), `${id} is not an exercise`);
  for (const e of EXERCISES.filter((x) => x.bodyweight || x.unloaded)) assert.equal(START_RATIO[e.id], undefined, e.id);
});

test("a light newcomer starts far lighter than a heavy, experienced lifter", () => {
  const small = { experience: "new", bodyweight: 50, sex: "woman" };
  const big = { experience: "lots", bodyweight: 100, sex: "man" };
  for (const e of loaded) {
    const a = start.startGuess(e, small);
    const b = start.startGuess(e, big);
    assert.ok(a <= b, `${e.id}: ${a} > ${b}`);
    assert.ok(a >= (START_RATIO[e.id]?.bar ?? 0), `${e.id} goes under the bar`);
    assert.equal(Math.round(a / e.increment) * e.increment, a, `${e.id} is not a weight there is`);
  }
  // The goblet squat that used to open at 50 kg for everyone.
  assert.ok(start.startGuess(byId("goblet_squat"), small) <= 6);
  assert.ok(start.startGuess(byId("goblet_squat"), big) <= 25);
});

test("skipping weight and sex starts lighter than an average man who said them", () => {
  const skipped = { experience: "some" };
  const said = { experience: "some", bodyweight: 80, sex: "man" };
  for (const e of loaded) assert.ok(start.startGuess(e, skipped) <= start.startGuess(e, said), e.id);
});

test("a phone set up before the questions keeps a man's guess at 75 kg", () => {
  assert.equal(start.startGuess(byId("leg_press")), 75);
  assert.equal(start.startGuess(byId("deadlift")), 52.5);
});

test("your own lifts outweigh the questions for a lift you have never done", () => {
  const lifter = { experience: "new", bodyweight: 60, sex: "woman" };
  const press = byId("leg_press");
  const guess = start.startGuess(press, lifter);
  // Goblet squats at twice what Klay would have guessed: the leg press follows, on the light side.
  const goblet = byId("goblet_squat");
  const trained = [{ exercise: goblet, weight: start.startGuess(goblet, lifter) * 2 }];
  const learnt = start.firstWeight(press, trained, lifter);
  assert.ok(learnt > guess && learnt < guess * 2, `${guess} → ${learnt}`);
  // Legs say nothing about arms while there are arms to go on, but stand in when there aren't.
  assert.ok(start.firstWeight(byId("db_curl"), trained, lifter) > start.startGuess(byId("db_curl"), lifter));
  const arms = [...trained, { exercise: byId("db_bench"), weight: start.startGuess(byId("db_bench"), lifter) }];
  assert.equal(start.firstWeight(byId("db_curl"), arms, lifter), start.startGuess(byId("db_curl"), lifter));
});

test("onboarding answers reach the plan and the first weights, and can be forgotten", () => {
  const fresh = store.resetToDefault();
  const answers = (lifter) => ({ home: null, time: "long", easy: [], lifter });
  assert.equal(store.shapeFor(answers({ experience: "new" })), "ppl");
  assert.equal(store.shapeFor(answers({ experience: "some" })), "ppl");
  assert.equal(store.shapeFor({ ...answers({ experience: "new" }), shape: "ppl" }), "ppl");

  const woman = store.applyPlan(fresh, answers({ experience: "new", bodyweight: 55, sex: "woman" }));
  const man = store.applyPlan(fresh, answers({ experience: "lots", bodyweight: 95, sex: "man" }));
  assert.equal(JSON.stringify(woman.lifter), JSON.stringify({ experience: "new", bodyweight: 55, sex: "woman" }));
  assert.ok(store.nextWeight(woman, "goblet_squat") < store.nextWeight(man, "goblet_squat"));

  const forgotten = store.forgetBody(woman);
  assert.equal(JSON.stringify(forgotten.lifter), JSON.stringify({ experience: "new" }));
  assert.ok(store.nextWeight(forgotten, "leg_press") > 0);
});

test("a first time that felt off moves the weight by a step or more, to a weight there is", () => {
  const goblet = byId("goblet_squat");
  assert.equal(start.feelWeight(goblet, 10, "right", null), 10);
  assert.equal(start.feelWeight(goblet, 10, "light", null), 12.5);
  assert.equal(start.feelWeight(goblet, 20, "light", null), 25);
  assert.equal(start.feelWeight(goblet, 10, "heavy", null), 7.5);
  assert.equal(start.feelWeight(goblet, 2.5, "heavy", null), 2.5, "never under the smallest weight");
  assert.equal(start.feelWeight(byId("bench"), 22.5, "heavy", null), 20, "never under the bar");
  assert.equal(start.feelWeight(goblet, 10, "light", [8, 12, 16]), 12);
  assert.equal(start.feelWeight(goblet, 16, "heavy", [8, 12, 16]), 12);
});

test("Klay asks how a lift's first time felt, and the answer carries to next time", () => {
  const run = (feel) => {
    let state = store.buildWorkout(store.setNextWorkout(store.resetToDefault(), "legs"));
    const at = state.active.items.findIndex((it) => it.exerciseId === "goblet_squat");
    state = store.goToCard(state, at);
    assert.equal(store.asksFeel(state), false, "not before every set is in");
    for (let i = 0; i < state.active.items[at].logged.length; i++) state = store.tapSet(state, i);
    assert.equal(store.asksFeel(state), true);
    if (feel) state = store.setFeel(state, feel);
    const fact = store.nextTime(state)?.fact;
    const weight = state.active.items[at].weight;
    const done = store.finishWorkout(state);
    return { fact, weight, next: store.nextWeight(done, "goblet_squat"), done };
  };
  const light = run("light");
  assert.match(light.fact, /^Heavier next time/);
  assert.ok(light.next > light.weight);
  const heavy = run("heavy");
  assert.match(heavy.fact, /^Lighter next time/);
  assert.ok(heavy.next < heavy.weight);
  const right = run("right");
  assert.equal(right.next, right.weight, "about right keeps the weight; the reps climb");
  // Once trained, it never asks again for that lift.
  let again = store.buildWorkout(store.setNextWorkout(right.done, "legs"));
  const at = again.active.items.findIndex((it) => it.exerciseId === "goblet_squat");
  again = store.goToCard(again, at);
  for (let i = 0; i < again.active.items[at].logged.length; i++) again = store.tapSet(again, i);
  assert.equal(store.asksFeel(again), false);
});

test("push-ups speak for the upper body: 80 kg and 11 to 25 opens the DB bench at 15 kg, 17.5 kg after a while", () => {
  const bench = byId("db_bench");
  const guess = (lifter) => start.startGuess(bench, lifter);
  assert.equal(guess({ experience: "some", bodyweight: 80, sex: "man", pushUps: "some" }), 15);
  assert.equal(guess({ experience: "lots", bodyweight: 80, sex: "man", pushUps: "some" }), 17.5);
  assert.equal(guess({ experience: "some", bodyweight: 80, sex: "man", pushUps: "none" }), 7.5);
  // More push-ups, more weight; the legs are left to sex and experience.
  const ranks = ["none", "few", "some", "many"].map((p) => guess({ experience: "some", bodyweight: 70, pushUps: p }));
  for (let i = 1; i < ranks.length; i++) assert.ok(ranks[i] >= ranks[i - 1], ranks.join());
  const squat = byId("goblet_squat");
  assert.equal(start.startGuess(squat, { experience: "some", bodyweight: 80, pushUps: "many" }), start.startGuess(squat, { experience: "some", bodyweight: 80 }));
});

test("a new lift starts from the same lift on other gear, at 85%", () => {
  // A year of DB bench up to 80 kg: BB bench starts near 190, not at a beginner's guess.
  const trained = [{ exercise: byId("db_bench"), weight: 80 }];
  assert.equal(start.firstWeight(byId("bench"), trained), 190);
  // And back: a 100 kg bar bench says DB bench at about 30 per hand.
  assert.equal(start.firstWeight(byId("db_bench"), [{ exercise: byId("bench"), weight: 100 }]), 30);
  // A twin moves weight for weight.
  assert.equal(start.firstWeight(byId("kb_press"), [{ exercise: byId("db_shoulder"), weight: 16 }]), 16);
  // A different lift of the same movement is not the same lift: the usual estimate.
  const other = start.firstWeight(byId("bench"), [{ exercise: byId("db_floor_press"), weight: 80 }]);
  assert.notEqual(other, 190);
});

test("explicit relationships survive renames and distinguish related movement from equipment changes", () => {
  const { relationshipOf, relatedExerciseIds } = load("@/data/exercise-relations");
  const { similarity } = load("@/lib/similar");
  for (const id of relatedExerciseIds()) assert.ok(byId(id), id);
  assert.equal(relationshipOf(byId("rdl"), byId("db_rdl")), "same");
  assert.equal(relationshipOf(byId("deadlift"), byId("kb_single_leg_rdl")), "related");
  assert.equal(relationshipOf(byId("bench"), byId("kb_floor_press")), "related");
  assert.equal(relationshipOf(byId("deadlift"), byId("db_curl")), undefined);
  const renamed = { ...byId("rdl"), name: "My favourite lift" };
  const trained = [{ exercise: renamed, weight: 100 }];
  assert.equal(start.firstWeight(byId("db_rdl"), trained), start.firstWeight(byId("db_rdl"), [{ ...trained[0], exercise: byId("rdl") }]));
  assert.equal(similarity(byId("db_rdl"), renamed), similarity(byId("db_rdl"), byId("rdl")));
  // An unregistered custom exercise gets no inferred conversion from its name.
  assert.equal(relationshipOf({ id: "custom_deadlift", name: "Deadlift" }, byId("deadlift")), undefined);
});

test("the new single-leg kettlebell lift learns conservatively from actual deadlift training", () => {
  let state = store.resetToDefault();
  const empty = store.nextWeight(state, "kb_single_leg_rdl");
  const record = (id, weight) => ({ exerciseId: id, weight, rung: 0, downStreak: 0, deloads: 0, lastTrainedAt: 100 });
  state = { ...state, history: { [store.key("deadlift", "6-10")]: record("deadlift", 150) } };
  const learnt = store.nextWeight(state, "kb_single_leg_rdl");
  assert.ok(learnt > empty && learnt < 150 / 4, `${empty} → ${learnt}`);
  assert.equal(learnt % byId("kb_single_leg_rdl").increment, 0);
  state.history[store.key("kb_single_leg_rdl", "6-10")] = record("kb_single_leg_rdl", 12);
  state.history[store.key("deadlift", "6-10")].weight = 250;
  assert.equal(store.nextWeight(state, "kb_single_leg_rdl"), 12, "own history wins");
  state = store.setExerciseWeight(state, "kb_single_leg_rdl", 8);
  assert.equal(store.nextWeight(state, "kb_single_leg_rdl"), 8, "manual weight wins");
});

test("related evidence beats unrelated strength and invalid weights do not seed a new lift", () => {
  const target = byId("kb_single_leg_rdl");
  const relative = { exercise: byId("deadlift"), weight: 100 };
  const withUnrelated = [relative, { exercise: byId("leg_press"), weight: 1000 }];
  assert.equal(start.firstWeight(target, [relative]), start.firstWeight(target, withUnrelated));
  const invalid = [NaN, Infinity, -10, 0].map((weight) => ({ exercise: byId("deadlift"), weight }));
  assert.equal(start.firstWeight(target, invalid), start.startGuess(target));
});

test("the most recent close equipment alternative supplies the estimate, independent of list order", () => {
  const trained = [{ exercise: byId("rdl"), weight: 100, lastTrainedAt: 200 },
    { exercise: byId("db_rdl"), weight: 10, lastTrainedAt: 100 }];
  assert.equal(start.firstWeight(byId("kb_rdl"), trained), start.firstWeight(byId("kb_rdl"), trained.slice().reverse()));
  assert.equal(start.firstWeight(byId("kb_rdl"), trained), 40);
});

test("estimates use the weight actually performed rather than an unperformed increase", () => {
  let state = store.resetToDefault();
  state.history[store.key("rdl", "6-10")] = {
    exerciseId: "rdl", weight: 200, rung: 0, downStreak: 0, deloads: 0, lastTrainedAt: 100,
    lastPerformed: { weight: 100, reps: [8, 8, 8], target: 8 },
  };
  assert.equal(store.nextWeight(state, "kb_rdl"), 40);
});

test("the first time on a lift, Klay asks after each set and moves the weight for the next one, until one is about right", () => {
  let state = store.buildWorkout(store.setNextWorkout(store.resetToDefault(), "legs"));
  const at = state.active.items.findIndex((it) => it.exerciseId === "goblet_squat");
  state = store.goToCard(state, at);
  const item = () => state.active.items[at];
  const start = item().weight;
  assert.equal(store.asksFeelNow(state), false, "not before a set is in");

  state = store.tapSet(state, 0);
  assert.equal(store.asksFeelNow(state), true);
  state = store.feelNow(state, "light");
  const heavier = item().weight;
  assert.ok(heavier > start, "too light: the next set is heavier, today");
  assert.equal(store.asksFeelNow(state), false, "answered: it waits for the next set");

  state = store.tapSet(state, 1);
  assert.equal(store.asksFeelNow(state), true, "and asks again after it");
  state = store.feelNow(state, "right");
  assert.equal(item().weight, heavier, "about right keeps it");

  for (let i = 2; i < item().logged.length; i++) state = store.tapSet(state, i);
  assert.equal(store.asksFeelNow(state), false);
  assert.equal(store.asksFeel(state), false, "the weight is found: nothing more is asked at the end");
  const done = store.finishWorkout(state);
  assert.ok(store.nextWeight(done, "goblet_squat") >= heavier, "the weight found is where next time starts");

  // Too heavy goes the other way; never answered right, the end still asks.
  let other = store.buildWorkout(store.setNextWorkout(store.resetToDefault(), "legs"));
  other = store.goToCard(other, at);
  other = store.feelNow(store.tapSet(other, 0), "heavy");
  assert.ok(other.active.items[at].weight <= start);
  for (let i = 1; i < other.active.items[at].logged.length; i++) other = store.tapSet(other, i);
  assert.equal(store.asksFeel(other), true);
});

test("from the card: a swap from now on changes the plan too, and Remove takes the lift out of both", () => {
  let s = store.buildWorkout(store.resetToDefault(), Date.now());
  const at = s.active.items.findIndex((i) => store.isLift(i));
  s = { ...s, active: { ...s.active, cursor: at } };
  const item = s.active.items[at];
  const workoutId = s.active.workoutId;
  const other = store.swapAnywhere(s).find((e) => e.id !== item.exerciseId && !store.currentTaken(s).has(e.id) && !e.restricted);
  // For today only: the plan keeps its exercise.
  const today = store.swapForSession(s, other.id);
  assert.equal(today.active.items[at].exerciseId, other.id);
  assert.equal(store.buildWorkout({ ...today, active: null }, Date.now()).active.items.find((i) => i.id === item.id).exerciseId, item.exerciseId);
  // From now on: the next run of the workout has it too.
  const good = store.swapForGood(s, other.id);
  assert.equal(good.active.items[at].exerciseId, other.id);
  assert.equal(store.buildWorkout({ ...good, active: null }, Date.now()).active.items.find((i) => i.id === item.id).exerciseId, other.id);
  // Remove: gone from today and from the plan; not once a set is in.
  assert.equal(store.canRemoveHere(s), true);
  const gone = store.removeForGood(s);
  assert.equal(gone.active.items.length, s.active.items.length - 1);
  assert.ok(!gone.active.items.some((i) => i.id === item.id));
  assert.ok(!gone.workouts.find((w) => w.id === workoutId).exercises.some((e) => e.id === item.id));
  const begun = store.tapSet(s, 0, "main");
  assert.equal(store.canRemoveHere(begun), false);
  assert.equal(store.removeForGood(begun), begun);
});

test("places: Home has its own list, the Gym list waits untouched, and Start over puts a list right", () => {
  const fresh = store.resetToDefault();
  assert.equal(store.placeNow(fresh), "gym");
  assert.equal(store.canStartOver(fresh), false);
  // Customize the gym list: one workout gone.
  const gymIds = fresh.workouts.map((w) => w.id);
  const cut = store.deleteWorkout(fresh, gymIds[0]);
  assert.equal(cut.workouts.length, gymIds.length - 1);
  assert.equal(store.canStartOver(cut), true);
  // Home: its own workouts, bodyweight only, none of them the gym's.
  const home = store.goToPlace(cut, "home");
  assert.equal(store.placeNow(home), "home");
  assert.ok(home.workouts.length > 0);
  assert.ok(home.workouts.every((w) => !gymIds.includes(w.id)));
  assert.ok(home.workouts.every((w) => w.exercises.length > 0));
  assert.equal(store.canStartOver(home), false);
  // Change home, start over there: home is right again.
  const homeCut = store.deleteWorkout(home, home.workouts[0].id);
  assert.equal(store.canStartOver(homeCut), true);
  assert.deepEqual(store.startOver(homeCut).workouts.map((w) => w.id), home.workouts.map((w) => w.id));
  // Back at the gym: exactly as it was left, one workout short.
  const back = store.goToPlace(homeCut, "gym");
  assert.equal(store.placeNow(back), "gym");
  assert.deepEqual(back.workouts.map((w) => w.id), cut.workouts.map((w) => w.id));
  // Start over at the gym: all three again. Home keeps its own change.
  const whole = store.startOver(back);
  assert.deepEqual(whole.workouts.map((w) => w.id), gymIds);
  assert.equal(store.canStartOver(whole), false);
  assert.equal(store.goToPlace(whole, "home").workouts.length, homeCut.workouts.length);
  // Not while a workout is running.
  const running = store.buildWorkout(fresh, Date.now());
  assert.equal(store.goToPlace(running, "home"), running);
  assert.equal(store.startOver(running), running);
});

test("ready-made plans: beginner is small and grows, intermediate is whole, advanced has more; each can be started from and started over", () => {
  // As the first run leaves you: the small start, growing.
  const fresh = store.startFrom(store.resetToDefault(), "beginner", 1);
  const count = (s) => s.workouts.reduce((n, w) => n + w.exercises.length, 0);
  assert.equal(store.readyNow(fresh), "beginner");
  assert.equal(store.readyNow(store.resetToDefault()), "intermediate");
  const mid = store.startFrom(fresh, "intermediate");
  assert.equal(store.readyNow(mid), "intermediate");
  assert.equal(mid.workouts.map((w) => w.id).join(), fresh.workouts.map((w) => w.id).join());
  assert.ok(count(mid) > count(fresh), "the whole plan has more in it than the small start");
  assert.equal(mid.growth, undefined);
  assert.equal(store.canStartOver(mid), false);
  const adv = store.startFrom(mid, "advanced");
  assert.equal(store.readyNow(adv), "advanced");
  assert.ok(count(adv) >= count(mid));
  assert.equal(store.canStartOver(adv), false);
  // A change, then start over: back to the level you are on, not to beginner.
  for (const [s, level] of [[mid, "intermediate"], [adv, "advanced"]]) {
    const cut = store.deleteWorkout(s, s.workouts[0].id);
    assert.equal(store.canStartOver(cut), true);
    const again = store.startOver(cut);
    assert.equal(store.readyNow(again), level);
    assert.equal(again.workouts.map((w) => w.id).join(), s.workouts.map((w) => w.id).join());
    assert.equal(count(again), count(s));
  }
  // Every workout can be built and run.
  for (const s of [mid, adv]) assert.ok(store.buildWorkout(s, Date.now()).active.items.length > 0);
  // Back to beginner: small again, growing from now.
  const small = store.startFrom(adv, "beginner", 5);
  assert.equal(count(small), count(fresh));
  assert.equal(small.growth.since, 5);
  // Not at home, not mid-workout.
  const home = store.goToPlace(fresh, "home");
  assert.equal(store.startFrom(home, "advanced"), home);
  const running = store.buildWorkout(fresh, Date.now());
  assert.equal(store.startFrom(running, "advanced"), running);
});

test("more exercises is asked after one round on Beginner, never of a plan built out by hand, and yes keeps your swaps", () => {
  const DAY = 24 * 60 * 60 * 1000;
  const start = store.startFrom(store.resetToDefault(), "beginner", 0);
  const later = 30 * DAY;
  const logs = (n, from = 0) => Array.from({ length: n }, (_, i) => ({ finishedAt: from + (i + 1) * DAY }));
  assert.equal(store.moveUpDue({ ...start, log: logs(2) }), false, "not before every workout is done once");
  const done = { ...start, log: logs(3) };
  assert.equal(store.moveUpDue(done), true, "three workouts, however few days");
  // Keep it like this: asked again only twelve workouts on.
  const stayed = store.stayOnBeginner(done, later);
  assert.equal(store.moveUpDue({ ...stayed, log: [...done.log, ...logs(11, later)] }), false);
  assert.equal(store.moveUpDue({ ...stayed, log: [...done.log, ...logs(12, later)] }), true);
  // Built out by hand: a workout removed, or a lift of your own added.
  assert.equal(store.moveUpDue(store.deleteWorkout(done, done.workouts[0].id)), false);
  const w = done.workouts[0];
  const own = { ...done, workouts: [{ ...w, exercises: [...w.exercises, { ...w.exercises[0], id: "mine" }] }, ...done.workouts.slice(1)] };
  assert.equal(store.moveUpDue(own), false);
  // A swap leaves it Beginner, and moving up keeps the swap.
  const key = `${w.id}/${w.exercises[0].id}`;
  const swapped = { ...done, choices: { ...done.choices, [key]: "x" } };
  assert.equal(store.moveUpDue(swapped), true);
  const up = store.moveUp(swapped);
  assert.equal(up.choices[key], "x");
  assert.equal(up.growth, undefined);
  assert.equal(store.readyNow(up), "intermediate");
  const whole = store.readyWorkouts(start, "intermediate");
  for (const full of whole) {
    const mine = up.workouts.find((x) => x.id === full.id);
    assert.equal(mine.exercises.length, full.exercises.length);
    assert.equal(mine.exercises.slice(0, 3).map((e) => e.id).join(), start.workouts.find((x) => x.id === full.id).exercises.map((e) => e.id).join(), "yours first, in your order");
  }
  assert.equal(store.moveUpDue(up), false);
});

test("on a new install the Advanced plan is the plan as written, lift for lift", () => {
  // Its kettlebell press, swing, pistol squat and the rest are in nobody's
  // catalogue on day one. Each slot was ranked from some other lift and
  // filled with that: a barbell bench press in a plan that has no barbell.
  const plans = load("@/data/plans");
  const fresh = store.resetToDefault();
  const made = store.readyWorkouts(fresh, "advanced");
  const lifts = (workouts) => JSON.stringify(workouts.map((w) => w.exercises.map((e) => e.options[0])));
  assert.equal(lifts(made), lifts(plans.PLANS.pplppl));
});
