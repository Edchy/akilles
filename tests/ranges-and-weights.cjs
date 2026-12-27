const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");
const { nativeStub } = require("./native-stubs.cjs");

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
const split = load("@/data/split");

const DAY = 24 * 60 * 60 * 1000;
const lifts = (state) => state.active.items.filter((item) => !store.isConditioning(item));

test("every rep target is 6, 8, 10 or 12, and abs are two sets", () => {
  assert.deepEqual([...split.ladderFor("6-12")], [6, 8, 10, 12]);
  assert.deepEqual([...split.ladderFor("10-12")], [10, 12]);
  assert.equal(split.rangeScheme(5, 13), "6-12");
  assert.equal(split.rangeScheme(9, 11), "10-12");
  for (const workout of split.DEFAULT_WORKOUTS) {
    for (const entry of workout.exercises) {
      for (const reps of split.ladderFor(entry.scheme)) assert.ok([6, 8, 10, 12].includes(reps), `${workout.id} ${entry.slot}`);
      if (entry.pattern === "abs") assert.equal(split.setsFor(entry), 2);
    }
  }
  const state = store.addExerciseToWorkout(store.resetToDefault(), "legs", "cable_crunch");
  assert.equal(split.setsFor(state.workouts.find((w) => w.id === "legs").exercises.at(-1)), 2);
});

test("an old save moves to 6–10 and keeps each lift's weight", () => {
  const now = Date.now();
  const base = store.resetToDefault();
  const record = (exerciseId, weight, rung, lastTrainedAt) => ({ exerciseId, weight, rung, downStreak: 0, deloads: 0, lastTrainedAt });
  const old = {
    ...base,
    workouts: base.workouts.map((w) => ({
      ...w,
      exercises: w.exercises.map((e) => ({ ...e, scheme: e.pattern === "abs" ? "10-15" : "10-12" })),
    })),
    history: {
      // Heavy day at 8 reps, light day more recently: the heavy weight is kept.
      "db_bench:6-10": record("db_bench", 22, 1, now - 3 * DAY),
      "db_bench:10-12": record("db_bench", 18, 0, now - 1 * DAY),
      // On the old 6-9-12 ladder, rung 1 was 9 reps.
      "dips:6-12": record("dips", -10, 1, now - 2 * DAY),
      // A range left for weeks is not the weight you lift now.
      "rdl:6-10": record("rdl", 100, 0, now - 60 * DAY),
      "rdl:8-10": record("rdl", 70, 2, now - 2 * DAY),
    },
  };
  const restored = storage.fromSaved(JSON.stringify({ version: 8, state: old }));

  for (const w of restored.workouts) {
    for (const e of w.exercises) {
      assert.equal(e.scheme, "6-10");
      if (e.pattern === "abs") assert.equal(e.sets, 2);
    }
  }
  assert.deepEqual(Object.keys(restored.history).sort(), ["db_bench:6-10", "dips:6-10", "rdl:6-10"]);
  assert.equal(restored.history["db_bench:6-10"].weight, 22);
  assert.equal(restored.history["db_bench:6-10"].rung, 1);
  assert.equal(restored.history["db_bench:6-10"].lastTrainedAt, now - 1 * DAY);
  assert.equal(restored.history["dips:6-10"].rung, 1);
  assert.equal(restored.history["rdl:6-10"].weight, 70);
  assert.equal(restored.history["rdl:6-10"].rung, 2);
  // Already on the new shape: a second load changes nothing.
  const plain = (value) => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(storage.fromSaved(storage.toSaved(restored)).history), plain(restored.history));
});

test("a starting weight set before training is what the workout opens at", () => {
  let state = store.addExercise(store.resetToDefault(), {
    id: "custom_kb_clean", name: "KB clean", patterns: ["hinge"], increment: 4, startWeight: 16,
  });
  assert.equal(store.nextWeight(state, "custom_kb_clean"), 16);

  state = store.setExerciseWeight(state, "db_bench", 14);
  const started = store.buildWorkout(state);
  assert.equal(lifts(started).find((it) => it.exerciseId === "db_bench").weight, 14);
});

test("changing a weight mid-session moves only exercises not yet started", () => {
  const started = store.buildWorkout(store.resetToDefault());
  const [first, second] = lifts(started);
  first.logged[0] = 6;
  let state = store.setExerciseWeight(started, first.exerciseId, 99);
  state = store.setExerciseWeight(state, second.exerciseId, 12);
  assert.equal(lifts(state)[0].weight, first.weight);
  assert.equal(lifts(state)[1].weight, 12);

  const trained = store.finishWorkout(state);
  const moved = store.setExerciseWeight(trained, second.exerciseId, 20);
  const records = Object.values(moved.history).filter((r) => r.exerciseId === second.exerciseId);
  assert.ok(records.length > 0 && records.every((r) => r.weight === 20));
});

test("Today continues a workout you stepped out of, and End commits it", () => {
  let state = store.buildWorkout(store.resetToDefault());
  const at = state.active.items.findIndex((item) => !store.isConditioning(item));
  state.active.cursor = at;
  state.active.items[at].logged[0] = 6;
  const workoutId = state.active.workoutId;

  const hooks = [];
  let hookIndex = 0;
  const fakeReact = {
    ...require("react"),
    useEffect: () => {},
    useState: (initial) => {
      const index = hookIndex++;
      if (!(index in hooks)) hooks[index] = initial;
      return [hooks[index], (value) => { hooks[index] = typeof value === "function" ? value(hooks[index]) : value; }];
    },
  };
  let pushed = 0;
  const uiRequire = (name) => {
    if (name === "react") return fakeReact;
    if (nativeStub(name)) return nativeStub(name);
    if (name === "react-native") return { Pressable: "Pressable", ScrollView: "ScrollView", Text: "Text", View: "View", useWindowDimensions: () => ({ width: 390, height: 844 }) };
    // Parts of Today these checks don't look inside.
    if (name === "@/components/dusk") return { DuskGround: "DuskGround", PosterGround: "PosterGround", PosterFrame: "PosterFrame" };
    if (name === "@/components/easy-week") return { EasyWeek: "EasyWeek", easyWeekShowing: () => false };
    if (name === "@/lib/use-reduce-motion") return { useReduceMotion: () => true };
    if (name === "expo-router") return { usePathname: () => "/", router: { push: () => { pushed++; } } };
    if (name === "@/components/tour") return { Tour: "Tour", useTourTarget: () => ({ current: null }) };
    if (name === "react-native-safe-area-context") return { useSafeAreaInsets: () => ({ top: 0 }) };
    if (name === "@/store/session") return { ...store, useSession: () => ({ state, setState: (fn) => { state = fn(state); } }) };
    if (name === "@/components/bottom-bar") return { useBarSpace: () => 80 };
    if (name === "@/components/screen") return { Column: "Column", COLUMN: 460 };
    if (name === "@/components/sheet") return { Sheet: "Sheet", OpenRow: "OpenRow" };
    if (name === "@/components/icon") return { Icon: "Icon" };
    if (name === "@/components/buttons") return { Button: "Button", LinkButton: "LinkButton", Chip: "Chip" };
    if (name === "@/components/fit-text") return { FitText: "FitText" };
    if (name === "@/components/text") return { Text: "Text" };
    if (name === "@/components/mark") return { Mark: "Mark" };
    if (name === "@/components/gear-icon") return { GearIcon: "GearIcon", symbolOf: () => "bodyweight" };
    if (name === "@/components/card-clay") return { ClaySheen: "ClaySheen" };
    if (name === "@/components/place") return { PlaceLine: "PlaceLine" };
    if (name === "@/components/edge-fade") return { EdgeFade: "EdgeFade", FADE: 64 };
    if (name === "@/components/tempo-top") return { TempoTop: "TempoTop" };
    if (name === "@/components/workout-list") return { WorkoutRow: "WorkoutRow" };
    if (name === "@/components/card-pattern") return { FootPrint: "FootPrint", CardHeight: { Provider: ({ children }) => children } };
    return load(name);
  };
  const module = { exports: {} };
  const { outputText } = ts.transpileModule(fs.readFileSync(path.resolve(__dirname, "../src/app/index.tsx"), "utf8"), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  vm.runInNewContext(outputText, { module, exports: module.exports, require: uiRequire, Date });
  // Today is a screen around the deck: open it to reach the deck's buttons.
  const render = () => {
    hookIndex = 0;
    const screen = module.exports.default();
    return typeof screen.type === "function" ? screen.type(screen.props) : screen;
  };
  function find(node, predicate) {
    if (!node || typeof node !== "object") return;
    if (predicate(node)) return node;
    const children = node.props?.children;
    for (const child of Array.isArray(children) ? children : [children]) {
      const found = find(child, predicate);
      if (found) return found;
    }
  }
  // Start, Continue and End are on the card on top (23 December 2026), not under the deck: found there.
  const onCard = (label) => {
    const card = find(render(), (node) => node.props?.onStart && node.props?.workout);
    if (!card) return undefined;
    if (label === (card.props.inProgress ? "Continue" : "Start")) return { props: { onPress: card.props.onStart, primary: true } };
    if (label === "End" && card.props.inProgress) return { props: { onPress: card.props.onEnd } };
    return undefined;
  };
  const button = (label) => find(render(), (node) => node.props?.label === label) ?? onCard(label);

  assert.equal(button("Start"), undefined);
  assert.equal(button("Skip"), undefined);
  button("Continue").props.onPress();
  assert.equal(pushed, 1);
  assert.equal(state.active.cursor, at);
  assert.equal(state.active.items[at].logged[0], 6);

  button("End").props.onPress();
  find(render(), (node) => node.props?.label === "End workout").props.onPress();
  assert.equal(state.active, null);
  assert.equal(state.log.length, 1);
  assert.notEqual(store.upNext(state).id, workoutId);
  // Trained today: the next one starts as any day's does.
  assert.ok(button("Start"));
});

test("a weight you set over the one offered teaches the lift its step", () => {
  const progression = load("@/lib/progression");
  const exercises = load("@/data/exercises");
  // A machine lift in the first workout, whatever it is: no rack of its own.
  const fresh = store.setNextWorkout(store.resetToDefault(), "pull");
  const kit = load("@/data/kit");
  const opened = store.buildWorkout(fresh);
  const pick = lifts(opened).find((it) => {
    const ex = exercises.byId(it.exerciseId);
    return !kit.gymSteps(ex) && !ex.holds && !ex.assistable && !ex.unloaded && ex.increment > 0;
  });
  assert.ok(pick, "Pull day has a lift with no rack");
  const id = pick.exerciseId;
  const top = (item) => item.logged.map(() => 12);
  const session = (state, weight, reps) => {
    let s = store.buildWorkout(store.setNextWorkout(state, "pull"));
    const item = lifts(s).find((it) => it.exerciseId === id);
    if (weight !== undefined) item.weight = weight;
    item.logged = reps ? item.logged.map(() => reps) : top(item);
    return s;
  };
  const record = (state) => Object.values(state.history).find((r) => r.exerciseId === id);

  // First time at 13: nothing to learn from, the step stays as it came.
  let state = store.setExerciseWeight(fresh, id, 13);
  const before = exercises.byId(id).increment;
  let going = session(state, undefined, 6);
  assert.equal(store.stepsLearned(going).length, 0);
  state = store.finishWorkout(going);
  assert.equal(exercises.byId(id).increment, before);
  assert.equal(record(state).lastPerformed.weight, 13);

  // Whatever it offers now, 16 is set: three more than last time. Once is
  // not a habit: it is counted, and the step stays as it came.
  going = session(state, 16);
  assert.equal(store.stepsLearned(going).length, 0);
  state = store.finishWorkout(going);
  assert.equal(exercises.byId(id).increment, before);
  assert.deepEqual({ ...state.stepSeen[id] }, { step: 3, times: 1 });
  // A session at what is offered in between does not lose the count.
  state = store.finishWorkout(session(state, record(state).lastPerformed.weight, 6));
  assert.equal(state.stepSeen[id].times, 1);
  // Three more again, and a third time: now it is the step.
  state = store.finishWorkout(session(state, 19));
  assert.equal(exercises.byId(id).increment, before);
  assert.equal(state.stepSeen[id].times, 2);
  going = session(state, 22);
  assert.equal(store.stepsLearned(going).map((l) => l.step).join(), "3 kg");
  state = store.finishWorkout(going);
  assert.equal(state.exerciseEdits[id].increment, 3);
  assert.equal(state.stepSeen[id], undefined);
  assert.equal(exercises.byId(id).increment, 3);
  assert.ok([22, 25].includes(record(state).weight), "25 next, or 22 held while the reps climb");
  // Left alone at what is offered, nothing more is learned.
  going = session(state);
  assert.equal(store.stepsLearned(going).length, 0);

  // The rule itself.
  const ex = { ...exercises.byId(id), increment: 2.5 };
  const due = (weight, last) => ({ weight, lastPerformed: last === undefined ? undefined : { weight: last, reps: [], target: 6 } });
  assert.equal(progression.learnedStep(ex, due(15.5, 13), 16, false), 3);
  assert.equal(progression.learnedStep(ex, due(13, 13), 19, false), 6, "a jump you made yourself is the step too");
  assert.equal(progression.learnedStep(ex, due(15.5, 13), 15.5, false), null, "took what was offered");
  assert.equal(progression.learnedStep(ex, due(15.5, 13), 12, false), null, "lighter than last time");
  assert.equal(progression.learnedStep(ex, due(15.5, undefined), 16, false), null, "no last time");
  assert.equal(progression.learnedStep(ex, due(15.5, 13), 30, false), null, "too far to be one step");
  assert.equal(progression.learnedStep(ex, due(15.5, 13), 16, true), null, "a rack keeps its own steps");

  // From 16 at the top of the ladder with a step of 3, the next weight is 19; a cut comes down the same stack.
  exercises.setExerciseEdits({ [id]: { increment: 3 } });
  const scheme = pick.scheme;
  const ladder = split.ladderFor(scheme);
  const at = { ...progression.freshState(exercises.byId(id)), weight: 16, rung: ladder.length - 1 };
  assert.equal(progression.applyResult(at, scheme, pick.logged.map(() => ladder.at(-1)), 1).weight, 19);
  const low = { ...at, rung: 0 };
  const cut = progression.applyResult(low, scheme, pick.logged.map(() => 1), 1).weight;
  assert.equal(cut, 13, "13 is on the stack; 15 is not");
  exercises.setExerciseEdits({});
});

test("a weight lowered for today only is logged, and the lift opens where it was next time", () => {
  const exercises = load("@/data/exercises");
  const plain = (it) => {
    const ex = exercises.byId(it.exerciseId);
    return !it.derive && !ex.holds && !ex.assistable && !ex.unloaded && !ex.timed && !ex.bodyweight && it.weight > 0;
  };
  // Once through, so the lift has a weight to go back to.
  let state = store.buildWorkout(store.setNextWorkout(store.resetToDefault(), "push"));
  const id = lifts(state).find(plain).exerciseId;
  const at = (s) => s.active.items.findIndex((it) => it.exerciseId === id);
  const fill = (s, reps) => { const it = s.active.items[at(s)]; it.logged = it.logged.map(() => reps); return s; };
  const record = (s) => Object.values(s.history).find((r) => r.exerciseId === id);
  state = store.finishWorkout(fill(state, 6));
  const due = record(state).weight;
  const rung = record(state).rung;

  const open = () => {
    const s = store.buildWorkout(store.setNextWorkout(state, "push"));
    return { ...s, active: { ...s.active, cursor: at(s) } };
  };
  // Nothing to ask while the weight is the one due.
  let going = open();
  assert.equal(store.lighterToday(going), null);
  going = store.nudgeWeight(going, -1);
  const lighter = going.active.items[at(going)].weight;
  assert.ok(lighter < due);
  assert.deepEqual({ ...store.lighterToday(going) }, { due, todayOnly: false });

  // Just today: said before you move on, logged as lifted, nothing moved.
  const today = fill(store.setTodayOnly(going, true), 6);
  assert.match(store.nextTime(today).fact, /^Back to .* next time\.$/);
  const after = store.finishWorkout(today);
  assert.equal(record(after).weight, due);
  assert.equal(record(after).rung, rung);
  const logged = after.log[after.log.length - 1].entries.find((e) => e.exerciseId === id);
  assert.equal(logged.weight, lighter);
  assert.equal(lifts(store.buildWorkout(store.setNextWorkout(after, "push"))).find((it) => it.exerciseId === id).weight, due);

  // From now on, which is what happens unasked: the lighter weight is the lift's.
  const kept = store.finishWorkout(fill(going, 6));
  assert.equal(record(kept).weight, lighter);

  // Said, then the weight put back up: there is nothing lighter to keep to today.
  const back = store.nudgeWeight(store.setTodayOnly(going, true), 1);
  assert.equal(store.lighterToday(back), null);
});
