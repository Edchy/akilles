const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test, mock } = require("node:test");
const ts = require("typescript");

// The routine card run for real — its effects, its timers, its clock — on a
// pretend clock, with every word it asks the voice for written down, when.
// A small hooks runtime stands in for React: enough to run one component.

let slots = [], at = 0, effects = [], dirty = false, rendering = false, flushing = false, rerender = () => {};
const changed = (a, b) => !a || !b || a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]));
const hook = (kind) => (fn, deps) => {
  const i = at++;
  const prev = slots[i];
  if (!prev || changed(prev.deps, deps)) effects.push({ i, kind, fn, deps });
  else slots[i] = prev;
};
const react = {
  ...require("react"),
  useState(initial) {
    const i = at++;
    if (!(i in slots)) slots[i] = { v: typeof initial === "function" ? initial() : initial };
    const slot = slots[i];
    return [slot.v, (v) => {
      const next = typeof v === "function" ? v(slot.v) : v;
      if (Object.is(next, slot.v)) return;
      slot.v = next;
      dirty = true;
      if (!rendering && !flushing) rerender();
    }];
  },
  useRef(initial) { const i = at++; return (slots[i] ??= { current: initial }); },
  useMemo(fn, deps) { const i = at++; if (!slots[i] || changed(slots[i].deps, deps)) slots[i] = { v: fn(), deps }; return slots[i].v; },
  useCallback(fn) { return fn; },
  useContext() { return undefined; },
  useEffect: hook("effect"),
  useLayoutEffect: hook("layout"),
  useSyncExternalStore(_w, get) { return get(); },
};

const said = [];
const clips = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../assets/voice/index.json"), "utf8"));
const ms = (line) => clips[line]?.ms ?? 0;
const chime = {
  warm() {}, cue(which) { said.push([Date.now(), `(${which})`]); }, hush() { said.push([Date.now(), "(hush)"]); },
  sayMs: ms,
  say(line) { if (!ms(line)) return false; said.push([Date.now(), line]); return true; },
  sayAllMs: (lines) => { const m = lines.map(ms).filter(Boolean); return m.length ? m.reduce((a, b) => a + b, 0) + 150 * (m.length - 1) : 0; },
  sayAll(lines) { const total = chime.sayAllMs(lines); if (total) said.push([Date.now(), lines.join(" + ")]); return total; },
};

// The clock as the test has it, read at the moment of asking.
const FakeDate = new Proxy(function () {}, {
  construct: (_t, args) => new globalThis.Date(...args),
  get: (_t, key) => globalThis.Date[key],
});

let state;
const cache = new Map();
function load(name) {
  if (name === "react") return react;
  if (name === "react/jsx-runtime") return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: "Fragment" };
  if (name === "react-native") return { View: "View", Pressable: "Pressable", ScrollView: "ScrollView", Animated: {}, StyleSheet: { create: (v) => v }, AccessibilityInfo: { isReduceMotionEnabled: () => ({ then() {} }), addEventListener: () => ({ remove() {} }) } };
  if (name === "react-native-reanimated") return {
    __esModule: true, default: { View: "AnimatedView", ScrollView: "ScrollView" }, useAnimatedStyle: (fn) => fn(),
    useSharedValue: (value) => { const r = react.useRef(null); return (r.current ??= { value }); },
    withTiming: (to, _c, done) => { if (done) setTimeout(() => done(true), 0); return to; },
    withSpring: (to) => to, withSequence: (...s) => s.at(-1),
    Easing: { bezier: () => (t) => t, out: (f) => f, inOut: (f) => f, cubic: (t) => t, quad: (t) => t },
    FadeIn: { duration: () => ({}) }, FadeOut: { duration: () => ({}) }, FadeInDown: { duration: () => ({}) },
  };
  if (name === "react-native-worklets") return { scheduleOnRN: (fn, ...args) => fn(...args) };
  if (name === "react-native-gesture-handler") { const c = new Proxy({}, { get: () => () => c }); return { Gesture: { Pan: () => c }, GestureDetector: "GestureDetector" }; }
  if (name === "@/lib/haptics") return { haptic: new Proxy({}, { get: () => () => {} }) };
  if (name.startsWith("expo-") || name.startsWith("react-native-") || name === "@react-native-async-storage/async-storage") return {};
  if (name === "@/store/session" && store) return { ...store, useSession: () => ({ state, setState() {} }) };
  if (name === "@/components/field") return { useColors: () => load("@/constants/theme").colors };
  if (name === "@/components/card-context") return { useCardActive: () => true };
  if (name.startsWith("@/components/")) return new Proxy({}, { get: (_, key) => String(key) });
  if (name === "@/lib/chime") return chime;
  if (!name.startsWith("@/")) return require(name);
  const base = path.resolve(__dirname, "../src", name.slice(2));
  const file = fs.existsSync(base + ".ts") ? base + ".ts" : base + ".tsx";
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} }; cache.set(file, module);
  let source = fs.readFileSync(file, "utf8");
  if (name === "@/app/workout") source += "\nexport { MobilityDeck };";
  const timers = {
    setTimeout: (...a) => globalThis.setTimeout(...a), clearTimeout: (t) => globalThis.clearTimeout(t),
    setInterval: (...a) => globalThis.setInterval(...a), clearInterval: (t) => globalThis.clearInterval(t),
  };
  vm.runInNewContext(ts.transpileModule(source, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText,
    { module, exports: module.exports, require: load, console, process, Date: FakeDate, ...timers });
  return module.exports;
}
let store = null;
store = load("@/store/session");
const conditioning = load("@/data/conditioning");
const { MobilityDeck } = load("@/app/workout");
state = store.resetToDefault();

/** Mount the routine card, and keep it rendered as its state changes. */
function mount(props) {
  slots = []; effects = []; said.length = 0;
  const cleanups = new Map();
  let tree;
  rerender = () => {
    let guard = 0;
    flushing = true;
    do {
      dirty = false;
      rendering = true;
      at = 0; effects = [];
      tree = MobilityDeck(props);
      rendering = false;
      const run = effects;
      for (const kind of ["layout", "effect"]) for (const e of run.filter((x) => x.kind === kind)) {
        cleanups.get(e.i)?.();
        const c = e.fn();
        cleanups.set(e.i, typeof c === "function" ? c : undefined);
        slots[e.i] = { deps: e.deps };
      }
      if (++guard > 50) throw new Error("render loop");
    } while (dirty);
    flushing = false;
  };
  rerender();
  return { tree: () => tree };
}

const routine = (id) => conditioning.mobilityById(id);
const run = (seconds) => { for (let i = 0; i < seconds * 10; i++) mock.timers.tick(100); };
const log = () => said.map(([t, l]) => `${(t / 1000).toFixed(1).padStart(6)}  ${l}`).join("\n");

function findAll(node, predicate) {
  if (Array.isArray(node)) return node.flatMap((n) => findAll(n, predicate));
  if (!node || typeof node !== "object") return [];
  return [...(predicate(node) ? [node] : []), ...findAll(node.props?.children, predicate)];
}
const card = (m) => findAll(m.tree(), (n) => n.type?.name === "MobilityCard")[0].props;
const tapTarget = (m) => findAll(m.tree(), (n) => n.type === "Pressable" && n.props.accessibilityActions)[0].props;

/** Pull mobility from its first move, with each hold's start written down. */
function pull(script) {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: 0 });
  const r = routine("warmup_pull");
  const m = mount({ routine: r, barSpace: 0, completed: r.moves.map(() => false), steps: [], onStep() {}, onFinish() {}, onDone() {} });
  // It waits for you: its name and the first move's, then nothing until a tap.
  run(20);
  assert.deepEqual(said.map(([, l]) => l), ["start:warmup_pull + next:dead_hang + ready"], log());
  said.push([Date.now(), "--- tap to start"]);
  tapTarget(m).onPress();
  script(m);
  const out = said.map(([t, l]) => ({ t, l, end: t + chime.sayAllMs(l.split(" + ")) }));
  mock.timers.reset();
  return out;
}

/** Every count-in comes after the words before it are over, with a breath between. */
const countInsClear = (out) => {
  for (const [i, e] of out.entries()) {
    if (e.l !== "go") continue;
    const before = out.slice(0, i).filter((p) => !p.l.startsWith("(") && !p.l.startsWith("---"));
    const last = before.at(-1);
    if (last) assert.ok(e.t >= last.end + 500, `go at ${e.t} starts on "${last.l}", over at ${last.end}\n${log()}`);
  }
};

test("pull mobility by ear: waits for a tap, then a count-in for every hold, never on top of a line", () => {
  const out = pull(() => run(240));
  const holds = 1 + 1 + 2; // the hang, the scapular pull-up, thread the needle on each side
  assert.equal(out.filter((e) => e.l === "go").length, holds, log());
  countInsClear(out);
  // Tapped: you are at the bar, so straight to the count.
  const tap = out.find((e) => e.l === "--- tap to start").t;
  assert.ok(out.find((e) => e.l === "go").t - tap < 1000, log());
  assert.equal(out.at(-1).l, "finished:warmup_pull");
});

for (const [name, at] of [["the scapular pull-up's wait", 70], ["the scapular pull-up's hold", 95]]) {
  test(`pull mobility: moved on by hand in ${name}, the next move still counts in`, () => {
    const out = pull((m) => {
      run(at);
      said.push([Date.now(), "--- next"]);
      card(m).onNext();
      run(60);
    });
    const after = out.filter((e) => e.t >= out.find((p) => p.l === "--- next").t);
    assert.ok(after.some((e) => e.l.startsWith("next:thread_needle")), log());
    assert.equal(after.filter((e) => e.l === "go").length, 2, log());
    countInsClear(out);
  });
}

test("pull mobility: paused in the count-in and carried on, it counts in again, once", () => {
  const out = pull((m) => {
    run(2);
    tapTarget(m).onPress();
    run(5);
    tapTarget(m).onPress();
    run(30);
  });
  assert.ok(out.some((e) => e.l === "paused"));
  const resumed = out.find((e) => e.l === "paused").t;
  assert.equal(out.filter((e) => e.l === "go" && e.t > resumed && e.t < resumed + 30000).length, 1, log());
  countInsClear(out);
});
