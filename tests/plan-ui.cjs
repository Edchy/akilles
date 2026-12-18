const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

/*
 * Plan's list of workouts, drawn by the real `Modules` with React stood in
 * for (no effects; state in slots), and every row's action pressed the way
 * a thumb would: open, remove, undo, add, start over, drag.
 */

let state;
let slots = [];
let at = 0;
let pushed = [];
const react = {
  ...require("react"),
  useEffect() {},
  useLayoutEffect() {},
  useState(initial) {
    const i = at++;
    if (!(i in slots)) slots[i] = typeof initial === "function" ? initial() : initial;
    return [slots[i], (v) => { slots[i] = typeof v === "function" ? v(slots[i]) : v; }];
  },
  useRef(initial) {
    const i = at++;
    return (slots[i] ??= { current: initial });
  },
  useMemo: (fn) => fn(),
  useCallback: (fn) => fn,
};
const setState = (v) => { state = typeof v === "function" ? v(state) : v; };

const cache = new Map();
let store;
function load(name) {
  if (name === "react") return react;
  if (name === "react-native") return { View: "View", Pressable: "Pressable", ScrollView: "ScrollView", Animated: {}, StyleSheet: { create: (v) => v }, Easing: {}, Platform: { OS: "ios", select: (o) => o.ios ?? o.default } };
  if (name === "expo-router") return { router: { push: (to) => pushed.push(to) } };
  if (name === "react-native-reanimated") {
    // Anything asked for is a function that hands back something callable.
    const any = new Proxy(function () {}, { get: (_, k) => (k === "__esModule" ? true : any), apply: () => any });
    return any;
  }
  if (name === "react-native-svg") return new Proxy({}, { get: (_, k) => String(k) });
  if (name === "@react-native-async-storage/async-storage") return {};
  if (name.startsWith("expo-") || name.startsWith("react-native-")) return {};
  if (name === "@/store/session" && store) return { ...store, useSession: () => ({ state, setState }) };
  if (name === "@/lib/use-reduce-motion") return { useReduceMotion: () => true };
  if (name === "@/components/tour") return { useTourTarget: () => null };
  if (name === "@/components/swipe") return { Swipe: "Swipe", swipedRecently: () => false };
  if (name.startsWith("@/components/") && name !== "@/components/modules") return new Proxy({}, { get: (_, key) => String(key) });
  if (!name.startsWith("@/")) return require(name);
  const base = path.resolve(__dirname, "../src", name.slice(2));
  const file = fs.existsSync(base + ".ts") ? base + ".ts" : base + ".tsx";
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} };
  cache.set(file, module);
  const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  vm.runInNewContext(outputText, { module, exports: module.exports, require: load, console, process, Date, setTimeout: () => 0, clearTimeout() {} }, { filename: file });
  return module.exports;
}
store = load("@/store/session");
const { Modules } = load("@/components/modules");

function findAll(node, predicate) {
  if (Array.isArray(node)) return node.flatMap((n) => findAll(n, predicate));
  if (!node || typeof node !== "object") return [];
  return [...(predicate(node) ? [node] : []), ...findAll(node.props?.children, predicate)];
}

/** Draw Plan's list; each row as `{ name, paused, isNext, open, resume, remove }`. */
function draw(editing = true) {
  at = 0;
  const tree = Modules({ editing, onDragChange() {} });
  const list = findAll(tree, (n) => n.props?.renderItem && n.props?.data)[0];
  const rows = list.props.data.map((item, i) => {
    if (!item.workout) return { divider: true, index: i };
    const drawn = list.props.renderItem(item, {});
    const row = findAll(drawn, (n) => n.props?.workout && n.props?.onOpen)[0].props;
    return {
      index: i,
      id: row.workout.id,
      name: row.workout.name,
      paused: row.paused,
      isNext: row.isNext,
      editing: row.editing,
      open: row.onOpen,
      pause: row.onPause,
      remove: row.onRemove,
    };
  });
  const undo = findAll(tree, (n) => n.type === "UndoLine")[0]?.props;
  const said = findAll(tree, (n) => n.props?.accessibilityLiveRegion === "polite")[0]?.props.children;
  const add = findAll(tree, (n) => n.props?.accessibilityLabel === "Add a workout")[0]?.props;
  // Start over, once the list has changed: a button under the list.
  const over = findAll(tree, (n) => n.props?.label === "Start over" && typeof n.props?.onPress === "function")[0]?.props;
  const ready = findAll(tree, (n) => /^(Beginner|Intermediate|Advanced)\. /.test(n.props?.accessibilityLabel ?? "")).map((n) => n.props);
  return { rows, drop: list.props.onMove, undo, said, add, over, ready };
}
const fresh = () => {
  slots = [];
  pushed = [];
  state = store.resetToDefault();
};
const names = (rows) => rows.map((r) => (r.divider ? "|" : r.name + (r.paused ? " (paused)" : ""))).slice();

test("the list is the plan in order, the next one marked, and nothing else", () => {
  fresh();
  const { rows } = draw(false);
  assert.equal(names(rows).join(","), state.workouts.map((w) => w.name).join(","));
  assert.equal(rows.filter((r) => r.isNext).map((r) => r.id).join(","), store.upNext(state).id);
});

test("tapping a workout opens its editor", () => {
  fresh();
  const { rows } = draw(false);
  rows[1].open();
  assert.equal(pushed.length, 1);
  assert.equal(pushed[0].pathname, "/plan-editor");
  assert.equal(pushed[0].params.id, rows[1].id);
});

test("what changes the list is always there: no Edit to turn on", () => {
  fresh();
  const drawn = draw();
  assert.ok(drawn.add, "Add a workout is where the list ends");
  assert.equal(drawn.over, undefined, "nothing to start over from yet");
  // The ready-made plans are picked from the heading's menu, not here.
  assert.equal(drawn.ready.length, 0);
  drawn.add.onPress();
  assert.equal(pushed.at(-1), "/new-workout");
});

test("removing a workout says so, and Undo puts it back exactly", () => {
  fresh();
  const before = state;
  const victim = draw().rows[0];
  victim.remove();
  let drawn = draw();
  assert.ok(!state.workouts.some((w) => w.id === victim.id));
  assert.equal(drawn.undo.text, `${victim.name} day deleted.`);
  drawn.undo.onUndo();
  assert.equal(state, before);
  assert.equal(draw().undo, undefined, "the line goes once it is undone");
});

test("Start over is not on Plan: it is in Settings", () => {
  fresh();
  draw().rows[0].remove();
  assert.ok(store.canStartOver(state));
  assert.equal(draw().over, undefined);
});

test("the last workout can't be removed, and the list says why", () => {
  fresh();
  for (const r of draw().rows.slice(1)) draw().rows.find((x) => x.id === r.id).remove();
  assert.equal(state.workouts.length, 1);
  const before = state;
  draw().rows[0].remove();
  assert.equal(state, before);
  assert.match(draw().said, /A plan needs one workout/);
});

test("the workout you're training says so instead of going", () => {
  fresh();
  state = store.buildWorkout(state);
  const before = state;
  draw().rows.find((r) => r.id === state.active.workoutId).remove();
  assert.equal(state, before);
  assert.equal(draw().said, "You're training it right now. Finish it first.");
});

test("a swipe pauses a workout where it stands, and the same swipe resumes it; Undo too", () => {
  fresh();
  const all = state.workouts.map((w) => w.name);
  const target = state.workouts[1];
  const before = state;
  draw().rows[1].pause();
  let drawn = draw();
  // Still second in the list, grey: no line, nothing moved under the others.
  assert.equal(names(drawn.rows).join(","), [all[0], `${all[1]} (paused)`, all[2]].join(","));
  assert.ok(!state.workouts.some((w) => w.id === target.id), "out of the turn");
  assert.equal(drawn.undo.text, `${target.name} day paused.`);
  // Tapped, it says how to bring it back and opens nothing.
  drawn.rows[1].open();
  assert.equal(pushed.length, 0);
  assert.match(draw().said, /is paused\. Swipe it left to resume it/);
  // The swipe on a paused one resumes it, in its place.
  draw().rows[1].pause();
  assert.equal(state.workouts.map((w) => w.name).join(","), all.join(","));
  assert.equal(state.removedWorkouts.length, 0);
  // And Undo after a pause puts things back exactly.
  fresh();
  const again = state;
  draw().rows[0].pause();
  draw().undo.onUndo();
  assert.equal(state, again);
  assert.ok(before);
});

test("the last workout in turn can't be paused, and a paused one can be deleted", () => {
  fresh();
  draw().rows[0].pause();
  draw().rows[1].pause();
  const one = state;
  draw().rows[2].pause();
  assert.equal(state, one);
  assert.match(draw().said, /A plan needs one workout in turn/);
  draw().rows[0].remove();
  assert.equal(state.removedWorkouts.length, 1);
  assert.equal(draw().rows.length, 2);
});

test("dragging reorders, and a paused one keeps its place and stays paused", () => {
  fresh();
  const ids = state.workouts.map((w) => w.id);
  draw().drop(2, 0);
  assert.equal(state.workouts.map((w) => w.id).join(), [ids[2], ids[0], ids[1]].join());
  // Pause the middle one, then move the last above it: the paused one is still paused, now last.
  draw().rows[1].pause();
  assert.equal(draw().rows.map((r) => r.id).join(), [ids[2], ids[0], ids[1]].join());
  draw().drop(2, 0);
  let rows = draw().rows;
  assert.equal(rows.map((r) => r.id + (r.paused ? "*" : "")).join(), [ids[1], ids[2], `${ids[0]}*`].join());
  assert.equal(state.workouts.map((w) => w.id).join(), [ids[1], ids[2]].join());
  // A paused one can be moved too, and comes back where it now stands.
  draw().drop(2, 0);
  draw().rows[0].pause();
  assert.equal(state.workouts.map((w) => w.id).join(), [ids[0], ids[1], ids[2]].join());
});
