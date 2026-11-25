const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

/*
 * Plan's list of workouts, drawn by the real `Modules` with React stood in
 * for (no effects; state in slots), and every row's action pressed the way
 * a thumb would: open, pause, resume, delete, undo, drag across the line.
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
  if (name === "@/components/tips") return { InlineTip: "InlineTip", HINT_LABELS: {}, playedHint: (s) => s };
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

/** Draw Plan's list; each row as `{ name, paused, isNext, canDelete, open, pause, remove }`. */
function draw() {
  at = 0;
  const tree = Modules({ onDragChange() {} });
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
      canDelete: row.canDelete,
      open: row.onOpen,
      pause: row.onPause,
      remove: row.onDelete,
    };
  });
  const undo = findAll(tree, (n) => n.type === "UndoLine")[0]?.props;
  const said = findAll(tree, (n) => n.props?.accessibilityLiveRegion === "polite")[0]?.props.children;
  return { rows, drop: list.props.onMove, undo, said };
}
const fresh = () => {
  slots = [];
  pushed = [];
  state = store.resetToDefault();
};
const names = (rows) => rows.map((r) => (r.divider ? "|" : r.name + (r.paused ? " (paused)" : ""))).slice();

test("the list is the plan in order, the next one marked, then the line before paused ones", () => {
  fresh();
  const { rows } = draw();
  const active = state.workouts.map((w) => w.name);
  assert.equal(names(rows).join(","), [...active, "|"].join(","));
  assert.equal(rows.filter((r) => r.isNext).map((r) => r.id).join(","), store.upNext(state).id);
});

test("tapping a workout opens its editor", () => {
  fresh();
  const { rows } = draw();
  rows[1].open();
  assert.equal(pushed.length, 1);
  assert.equal(pushed[0].pathname, "/plan-editor");
  assert.equal(pushed[0].params.id, rows[1].id);
});

test("deleting a workout says so, and Undo puts it back exactly", () => {
  fresh();
  const before = state;
  const victim = draw().rows[0];
  assert.equal(victim.canDelete, true);
  victim.remove();
  let drawn = draw();
  assert.ok(!state.workouts.some((w) => w.id === victim.id));
  assert.equal(drawn.undo.text, `${victim.name} deleted.`);
  drawn.undo.onUndo();
  assert.equal(state, before);
  assert.equal(draw().undo, undefined, "the line goes once it is undone");
});

test("pausing moves a workout below the line, and resuming brings it back", () => {
  fresh();
  const target = draw().rows[1];
  target.pause();
  let rows = draw().rows;
  assert.equal(names(rows).slice(-2).join(","), `|,${target.name} (paused)`);
  rows.at(-1).pause();
  rows = draw().rows;
  assert.ok(rows.some((r) => r.id === target.id && !r.paused));
});

test("the last active workout can't be paused or deleted, and the list says why", () => {
  fresh();
  for (const r of draw().rows.slice(1).filter((r) => !r.divider)) {
    draw().rows.find((x) => x.id === r.id).pause();
  }
  const last = draw().rows[0];
  assert.equal(last.paused, false);
  assert.equal(last.canDelete, false);
  last.pause();
  const drawn = draw();
  assert.equal(drawn.rows[0].paused, false);
  assert.match(drawn.said, /Something has to be active/);
});

test("the workout you're training says so instead of pausing", () => {
  fresh();
  state = store.buildWorkout(state);
  const training = draw().rows.find((r) => r.id === state.active.workoutId);
  assert.equal(training.canDelete, false);
  training.pause();
  const drawn = draw();
  assert.equal(drawn.rows.find((r) => r.id === training.id).paused, false);
  assert.equal(drawn.said, "You're training it right now. Finish it first.");
});

test("dragging a paused workout above the line resumes it in that place", () => {
  fresh();
  const moving = draw().rows[2];
  moving.pause();
  const { rows, drop } = draw();
  const from = rows.findIndex((r) => r.id === moving.id);
  drop(from, 0);
  assert.equal(state.workouts[0].id, moving.id);
  assert.equal(state.removedWorkouts.length, 0);
});
