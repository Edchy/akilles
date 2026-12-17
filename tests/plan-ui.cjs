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
      resume: row.onResume,
      remove: row.onRemove,
    };
  });
  const undo = findAll(tree, (n) => n.type === "UndoLine")[0]?.props;
  const said = findAll(tree, (n) => n.props?.accessibilityLiveRegion === "polite")[0]?.props.children;
  const add = findAll(tree, (n) => n.props?.accessibilityLabel === "Add a workout")[0]?.props;
  // The ready-made plan you are on, once changed, is the way to start over.
  const over = findAll(tree, (n) => /Start over with it\.$/.test(n.props?.accessibilityLabel ?? ""))[0]?.props;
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

test("what changes the list is only there while it is edited", () => {
  fresh();
  const shut = draw(false);
  assert.equal(shut.add, undefined);
  assert.equal(shut.over, undefined);
  assert.equal(shut.ready.length, 0);
  assert.ok(shut.rows.every((r) => r.editing === false));
  const editing = draw(true);
  assert.ok(editing.rows.every((r) => r.editing === true));
  assert.equal(editing.over, undefined, "nothing to start over from yet");
  assert.equal(editing.ready.length, 3);
  assert.equal(editing.ready.filter((r) => r.current).length, 1, "the one you are on is not a button until it has changed");
  editing.add.onPress();
  assert.equal(pushed.at(-1), "/new-workout");
});

test("removing a workout says so, and Undo puts it back exactly", () => {
  fresh();
  const before = state;
  const victim = draw().rows[0];
  victim.remove();
  let drawn = draw();
  assert.ok(!state.workouts.some((w) => w.id === victim.id));
  assert.equal(drawn.undo.text, `${victim.name} removed.`);
  drawn.undo.onUndo();
  assert.equal(state, before);
  assert.equal(draw().undo, undefined, "the line goes once it is undone");
});

test("Start over is offered once the list has changed, and puts all three back, with Undo", () => {
  fresh();
  const whole = state.workouts.map((w) => w.id);
  draw().rows[0].remove();
  const cut = state;
  const { over } = draw();
  assert.ok(over, "offered after a change");
  over.onPress();
  assert.equal(state.workouts.map((w) => w.id).join(), whole.join());
  const drawn = draw();
  assert.equal(drawn.over, undefined);
  drawn.undo.onUndo();
  assert.equal(state, cut);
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

test("a workout paused before is under the line, and Put back returns it", () => {
  fresh();
  const target = state.workouts[1];
  state = store.pauseWorkout(state, target.id);
  let rows = draw().rows;
  assert.equal(names(rows).slice(-2).join(","), `|,${target.name} (paused)`);
  rows.at(-1).resume();
  rows = draw().rows;
  assert.ok(rows.some((r) => r.id === target.id && !r.paused));
  assert.ok(!rows.some((r) => r.divider));
});

test("dragging reorders; a paused one dragged up comes back; nothing is paused by a drag", () => {
  fresh();
  const ids = state.workouts.map((w) => w.id);
  draw().drop(2, 0);
  assert.equal(state.workouts.map((w) => w.id).join(), [ids[2], ids[0], ids[1]].join());
  state = store.pauseWorkout(state, ids[1]);
  let { rows, drop } = draw();
  const before = state;
  drop(0, rows.length - 1);
  assert.equal(state, before, "an active workout dropped under the line stays where it was");
  drop(rows.findIndex((r) => r.id === ids[1]), 0);
  assert.equal(state.workouts[0].id, ids[1]);
  assert.equal(state.removedWorkouts.length, 0);
});

test("a ready-made plan is one tap, and Undo puts back what was there", () => {
  fresh();
  const before = state;
  const advanced = draw().ready.find((r) => /^Advanced/.test(r.accessibilityLabel));
  advanced.onPress();
  assert.equal(store.readyNow(state), "advanced");
  const drawn = draw();
  assert.equal(drawn.undo.text, "Now on Advanced.");
  assert.ok(drawn.ready.find((r) => /^Advanced/.test(r.accessibilityLabel)).current);
  drawn.undo.onUndo();
  assert.equal(state, before);
});
