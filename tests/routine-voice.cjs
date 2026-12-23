const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test, mock } = require("node:test");
const ts = require("typescript");

// The routine card run for real — its effects, its timers, its clock — on a
// pretend clock, with every word it asks the voice for written down, when.
// A small hooks runtime stands in for React: enough to run one component.

// Whether the routine's card is the one on top of the workout's deck.
let onTop = true;
let selected;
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
  useContext(context) { return context === load("@/app/workout").CardSelected ? selected : undefined; },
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
  if (name === "react-native") return { Platform: { OS: "ios" }, View: "View", Pressable: "Pressable", ScrollView: "ScrollView", Animated: {}, StyleSheet: { create: (v) => v }, AccessibilityInfo: { isReduceMotionEnabled: () => ({ then() {} }), addEventListener: () => ({ remove() {} }) } };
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
  if (name === "@/store/session" && store) return { ...store, useSession: () => ({ state, setState(update) { state = update(state); } }) };
  if (name === "@/components/field") return { useColors: () => load("@/constants/theme").colors };
  if (name === "@/components/card-context") return { useCardActive: () => onTop };
  if (name === "@/components/tour") return { Tour: "Tour", useTourTarget: () => ({ current: null }), setTourDue() {}, useTourDue: () => false };
  if (name.startsWith("@/components/")) return new Proxy({}, { get: (_, key) => String(key) });
  if (name === "@/lib/chime") return chime;
  if (!name.startsWith("@/")) return require(name);
  const base = path.resolve(__dirname, "../src", name.slice(2));
  const file = fs.existsSync(base + ".ts") ? base + ".ts" : base + ".tsx";
  if (cache.has(file)) return cache.get(file).exports;
  const module = { exports: {} }; cache.set(file, module);
  let source = fs.readFileSync(file, "utf8");
  if (name === "@/app/workout") source += "\nexport { MobilityDeck, CardSelected };";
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
  slots = []; effects = []; said.length = 0; onTop = true;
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
  return { tree: () => tree, set(more) { Object.assign(props, more); rerender(); } };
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

// ---- every way in and out of a routine ----
//
// Each thing you can do to a routine's card, written down as it is done so
// the rules below can tell what came after what.

const mark = (what) => said.push([Date.now(), `--- ${what}`]);
// Only what can be reached: the card's own buttons when it is on top and
// nothing covers it; with how-to open, only closing it.
let guiding = false;
const free = () => onTop && !guiding;
const act = {
  tap: (m) => { if (!free()) return; mark("tap"); tapTarget(m).onPress(); },
  next: (m) => { if (!free()) return; mark("next"); card(m).onNext(); },
  back: (m) => { if (!free() || !card(m).onBack) return; mark("back"); card(m).onBack(); },
  // Swiped to another card of the workout, or the overview pulled down over it.
  away: (m) => { if (!free()) return; mark("away"); onTop = false; m.set({}); },
  return: (m) => { if (onTop) return; mark("return"); onTop = true; m.set({}); },
  howOpen: (m) => { if (!free()) return; mark("how open"); guiding = true; m.set({ guiding }); },
  howClose: (m) => { if (!guiding) return; mark("how close"); guiding = false; m.set({ guiding }); },
};

/** A routine's card mounted and left on top, with nothing tapped yet. */
function open(id) {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: 0 });
  guiding = false;
  const r = routine(id);
  const finished = [];
  const m = mount({ routine: r, barSpace: 0, completed: r.moves.map(() => false), steps: [], guiding: false, onStep() {}, onFinish() { finished.push(Date.now()); }, onDone() { finished.push(Date.now()); } });
  return { m, r, finished, end: () => { const out = said.map(([t, l]) => ({ t, l, end: t + chime.sayAllMs(l.split(" + ")) })); mock.timers.reset(); return out; } };
}
const words = (out) => out.filter((e) => !e.l.startsWith("---") && e.l !== "(hush)");
/** The stretches of the log from each `from` mark to the next `to` mark, by index. */
const between = (out, from, to) => {
  const spans = [];
  let start = null;
  for (const [i, e] of out.entries()) {
    if (e.l === `--- ${from}` && start === null) start = i;
    if (e.l === `--- ${to}` && start !== null) { spans.push([start, i]); start = null; }
  }
  if (start !== null) spans.push([start, out.length]);
  return spans;
};
const wordsIn = (out, [a, b]) => words(out.slice(a + 1, b)).filter((e) => e.l !== "(hush)").map((e) => e.l);

/** The rules, whatever was done. */
function rules(out) {
  const at = log();
  // 1. A card you've left says nothing — no word, no chime — until you're back.
  for (const span of between(out, "away", "return")) assert.deepEqual(wordsIn(out, span), [], `said while away\n${at}`);
  // 2. Open how-to: the routine waits without a word.
  for (const span of between(out, "how open", "how close")) assert.deepEqual(wordsIn(out, span), [], `said over how-to\n${at}`);
  // ...and opening it cuts off whatever was being said.
  for (const [a] of between(out, "how open", "how close")) assert.equal(out[a + 1]?.l, "(hush)", `how-to opened over words\n${at}`);
  // 3. A count-in never runs over a line: after the last words since your last
  //    touch, with a breath between. (A touch cuts whatever was being said.)
  for (const [i, e] of out.entries()) {
    if (e.l !== "go") continue;
    const since = out.slice(0, i);
    const touch = since.findLastIndex((p) => p.l.startsWith("---") || p.l === "(hush)");
    const last = words(since.slice(touch + 1)).filter((p) => !p.l.startsWith("(")).at(-1);
    if (last) assert.ok(e.t >= last.end + 500, `go at ${e.t} on top of "${last.l}"\n${at}`);
  }
  // 4. One count-in at a time: never a second while the first is still
  //    counting, unless a touch cut the first one off.
  for (const [i, e] of out.entries()) {
    if (e.l !== "go") continue;
    const prev = out.slice(0, i).findLastIndex((p) => p.l === "go");
    if (prev < 0 || out.slice(prev + 1, i).some((p) => p.l.startsWith("---") || p.l === "(hush)")) continue;
    assert.ok(e.t - out[prev].t >= ms("go"), `two count-ins at once\n${at}`);
  }
  // 5. Paused, the only word is "paused", until a tap.
  for (const [i, e] of out.entries()) {
    if (e.l !== "paused") continue;
    const after = out.slice(i + 1);
    const until = after.findIndex((p) => p.l.startsWith("---"));
    assert.deepEqual(words(until < 0 ? after : after.slice(0, until)).map((p) => p.l), [], `said while paused\n${at}`);
  }
}

/** Left alone on top, a started routine runs to its end and says so. */
function finishes(t, out) {
  rules(out);
  assert.ok(t.finished.length > 0, `never finished\n${log()}`);
  assert.match(words(out).at(-1).l, /^finished:|^done/, log());
}
/** Back on top, untouched, with time to run: tap if it waits, then let it run. */
const runOut = (t) => {
  act.return(t.m);
  act.howClose(t.m);
  run(2);
  if (card(t.m).status === "Tap to start" || card(t.m).paused) act.tap(t.m);
  for (let i = 0; i < 360 && !t.finished.length; i++) run(10);
};

test("arriving, it says what's first and waits: no count, no clock, however long", () => {
  const t = open("warmup_pull");
  run(300);
  const out = t.end();
  assert.deepEqual(words(out).map((e) => e.l), ["start:warmup_pull + next:dead_hang + ready"]);
  assert.equal(t.finished.length, 0);
});

test("swiped straight past, before a word: nothing said at all", () => {
  const t = open("warmup_pull");
  run(0.3);
  act.away(t.m);
  run(60);
  const out = t.end();
  assert.deepEqual(words(out).map((e) => e.l), []);
});

test("swiped away while it introduces itself: cut off, and said again on return, once", () => {
  const t = open("warmup_pull");
  run(2);
  act.away(t.m);
  run(30);
  act.return(t.m);
  run(30);
  const out = t.end();
  rules(out);
  const intros = words(out).filter((e) => e.l.includes("ready"));
  assert.equal(intros.length, 2, log());
  assert.ok(out.some((e) => e.l === "(hush)"), log());
  assert.ok(!words(out).some((e) => e.l === "go"), log());
});

for (const [when, after] of [["in the count-in", 1], ["in the hold", 15], ["in the 15 s before the next move", 50]]) {
  test(`left ${when}: silent while away; back, it waits for a tap and carries on from there`, () => {
    const t = open("warmup_pull");
    run(2);
    act.tap(t.m);
    run(after);
    const move = card(t.m).move.id;
    act.away(t.m);
    run(120);
    act.return(t.m);
    run(20);
    // Still on the same move, waiting.
    assert.equal(card(t.m).move.id, move, log());
    assert.equal(card(t.m).status, "Tap to start", log());
    act.tap(t.m);
    run(400);
    const out = t.end();
    finishes(t, out);
    const back = out.find((e) => e.l === "--- return").t;
    const wait = words(out).filter((e) => e.t > back && e.t < back + 20000);
    assert.equal(wait.length, 1, log());
    assert.match(wait[0].l, /ready$/, log());
  });
}

test("the hold left part-way keeps the time it had left", () => {
  const t = open("warmup_pull");
  run(2);
  act.tap(t.m);
  run(25);
  act.away(t.m);
  const left = card(t.m).left;
  run(60);
  act.return(t.m);
  assert.ok(Math.abs(card(t.m).left - left) < 1, `${left} then ${card(t.m).left}`);
  assert.ok(left < routine("warmup_pull").moves[0].seconds - 15, String(left));
  t.end();
});

test("paused, then away and back: still paused, silent, and one tap carries on", () => {
  const t = open("warmup_pull");
  run(2);
  act.tap(t.m);
  run(10);
  act.tap(t.m);
  run(3);
  act.away(t.m);
  run(30);
  act.return(t.m);
  run(30);
  const out = t.end.bind(null);
  assert.ok(card(t.m).paused, log());
  act.tap(t.m);
  run(400);
  finishes(t, t.end());
});

for (const [name, steps] of [
  ["next before tapping", (m) => { act.next(m); run(20); }],
  ["next, next, then back, before tapping", (m) => { act.next(m); run(0.2); act.next(m); run(0.2); act.back(m); run(20); }],
]) {
  test(`${name}: each move it lands on is named once, and it still waits`, () => {
    const t = open("warmup_pull");
    run(2);
    steps(t.m);
    const out = t.end();
    rules(out);
    assert.ok(!words(out).some((e) => e.l === "go"), log());
    // The last line names where it stopped, and asks for the tap.
    assert.match(words(out).at(-1).l, new RegExp(`next:${conditioning.pictureOf(card(t.m).move)}.*ready$`), log());
  });
}

for (const [name, after] of [["the count-in", 0.5], ["the hold", 10]]) {
  test(`back a move in ${name}: the move before, named and counted in, no tap needed`, () => {
    const t = open("warmup_pull");
    run(2);
    act.tap(t.m);
    // On to the second move, and its count-in.
    while (card(t.m).move.id === routine("warmup_pull").moves[0].id || said.at(-1)[1] !== "go") run(0.1);
    run(after);
    act.back(t.m);
    run(30);
    const out = t.end();
    rules(out);
    const back = out.find((e) => e.l === "--- back").t;
    const after2 = words(out).filter((e) => e.t >= back);
    assert.match(after2[0].l, /^next:dead_hang/, log());
    assert.equal(after2[1].l, "go", log());
  });
}

test("how-to opened mid-hold: silent and still while open; closed, it carries on", () => {
  const t = open("warmup_pull");
  run(2);
  act.tap(t.m);
  run(20);
  act.howOpen(t.m);
  const left = card(t.m).left;
  run(60);
  assert.ok(Math.abs(card(t.m).left - left) < 1, `${left} then ${card(t.m).left}`);
  act.howClose(t.m);
  run(400);
  finishes(t, t.end());
});

test("tapped to start and straight away tapped again: paused, and no count comes", () => {
  const t = open("warmup_pull");
  run(2);
  act.tap(t.m);
  run(0.2);
  act.tap(t.m);
  run(30);
  const out = t.end();
  rules(out);
  assert.ok(card(t.m).paused);
});

test("next on the last move finishes the routine", () => {
  const t = open("warmup_pull");
  run(2);
  act.tap(t.m);
  for (let i = 0; i < routine("warmup_pull").moves.length; i++) { run(1); act.next(t.m); }
  run(10);
  const out = t.end();
  rules(out);
  assert.ok(t.finished.length > 0 || card(t.m) === undefined, log());
});

test("left in the second side's count-in: back, it names the move without \"left side first\", and waits", () => {
  const t = open("warmup_legs");
  run(2);
  act.tap(t.m);
  while (!said.some(([, l]) => l.startsWith("switch"))) run(0.1);
  run(2);
  act.away(t.m);
  run(30);
  act.return(t.m);
  run(5);
  assert.equal(card(t.m).status, "Tap to start", log());
  const back = words(said.map(([at2, l]) => ({ t: at2, l }))).at(-1).l;
  assert.ok(!back.includes("left") && back.endsWith("ready"), log());
  act.tap(t.m);
  run(400);
  finishes(t, t.end());
});

// Everything at once: a few hundred made-up visits — any touch, any wait, in
// any order — each held to the rules, then left alone to run to its end.
test("any mix of taps, swipes, next, back and how-to keeps the rules, and still finishes", () => {
  let seed = Number(process.env.SEED ?? 7);
  const random = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const moves = Object.keys(act);
  const waits = [0.1, 0.5, 1, 2, 4, 8, 15, 30];
  for (const id of conditioning.MOBILITY.map((r) => r.id)) {
    for (let visit = 0; visit < 80; visit++) {
      const t = open(id);
      const did = [];
      try {
        for (let k = 0; k < 12; k++) {
          const what = moves[Math.floor(random() * moves.length)];
          const wait = waits[Math.floor(random() * waits.length)];
          did.push(`${what} ${wait}s`);
          if (t.finished.length) break;
          act[what](t.m);
          run(wait);
        }
        if (!t.finished.length) runOut(t);
        const out = t.end();
        rules(out);
        assert.ok(t.finished.length > 0, `never finished: ${JSON.stringify({ move: card(t.m)?.move.id, status: card(t.m)?.status, paused: card(t.m)?.paused, onTop, guiding })}`);
      } catch (e) {
        const trace = log();
        mock.timers.reset();
        throw new Error(`${id}, visit ${visit}: ${did.join(" → ")}\n${e.message.split("\n")[0]}\n${trace}`);
      }
    }
  }
});

test("mobility transitions reveal timer fronts and only the active move owns the guide", () => {
  const t = open("daily_quick");
  const m = t.m;
  try {
    m.set({ flipMode: "surface", pictures: true });
    const fronts = findAll(m.tree(), n => n.type?.name === "MobilityCard");
    assert.ok(fronts.length > 1);
    assert.ok(fronts.every(n => n.props.comparing));
    const guides = () => findAll(m.tree(), n => n.type === "FlipGuide");
    assert.deepEqual(guides().filter(n => n.props.onOpen).map(n => n.props.movementName), [card(m).move.name]);
    tapTarget(m).onPress();
    assert.deepEqual(guides().filter(n => n.props.open).map(n => n.props.movementName), [card(m).move.name]);
  } finally { t.end(); }
});

test("quick changes keep the mobility title, timer, and guide on the same move", () => {
  const t = open("daily_quick");
  const { m, r } = t;
  try {
    m.set({ flipMode: "surface", renderTitle: (index, active) => ({ type: "Title", props: { index, active } }) });
    for (const index of [1, 2, 1, 0, 1]) {
      if (index > card(m).number - 1) card(m).onNext();
      else card(m).onBack();
      const titles = findAll(m.tree(), n => n.type === "Title" && n.props.active);
      assert.deepEqual(titles.map(n => n.props.index), [index]);
      assert.equal(card(m).number, index + 1);
      assert.equal(card(m).move.name, r.moves[index].name);
      const panels = findAll(m.tree(), n => n.type?.name === "MovePanel" && n.props.index === index);
      assert.equal(panels[0].props.position, card(m).position);
      const guides = findAll(m.tree(), n => n.type === "FlipGuide" && n.props.onOpen);
      assert.deepEqual(guides.map(n => n.props.movementName), [r.moves[index].name]);
    }
  } finally { t.end(); }
});

test("manual navigation during the completion beat cancels the pending automatic move", () => {
  const t = open("daily_quick");
  const m = t.m;
  try {
    tapTarget(m).onPress();
    for (let tick = 0; tick < 600 && card(m).left > 0; tick++) run(0.1);
    assert.equal(card(m).left, 0);
    card(m).onNext();
    run(2);
    assert.equal(card(m).number, 2);
  } finally { t.end(); }
});

test("flip controls keep the routine timer independent of the selected tap mode", () => {
  const t = open("daily_quick");
  const m = t.m;
  const guide = () => findAll(m.tree(), n => n.type === "FlipGuide")[0].props;
  const button = () => findAll(m.tree(), n => n.type === "FlipAction")[0].props;
  try {
    m.set({ flipMode:"button" });
    assert.equal(button().label, "Guide");
    button().onPress();
    assert.equal(guide().open, true);
    run(6);
    guide().onClose();
    assert.equal(card(m).status, "Tap to start");
    m.set({ flipMode:"surface" });
    tapTarget(m).onPress();
    assert.equal(guide().open,true);
    guide().onClose();
    assert.equal(button().label, "Start");
    button().onPress();
    run(11);
    assert.ok(card(m).left < 30);
    tapTarget(m).onPress();
    const left=card(m).left;
    run(10);
    assert.equal(card(m).left,left);
    guide().onClose();
    run(8);
    assert.ok(card(m).left < left);
    button().onPress();
    assert.equal(button().label, "Resume");
    tapTarget(m).onPress();
    guide().onClose();
    assert.equal(button().label, "Resume");
  } finally { t.end(); }
});

test("tapping a move opens its guide while only the timer button starts, pauses and resumes", () => {
  const t = open("daily_quick");
  const m = t.m;
  const guide = () => findAll(m.tree(), n => n.type === "FlipGuide")[0].props;
  const button = () => findAll(m.tree(), n => n.type === "FlipAction")[0].props;
  try {
    m.set({ flipMode: "surface" });
    tapTarget(m).onPress();
    assert.equal(guide().open, true);
    guide().onClose();
    assert.equal(button().label, "Start");
    button().onPress();
    run(12);
    assert.ok(card(m).left < 30);
    assert.equal(button().label, "Pause");
    button().onPress();
    const remaining = card(m).left;
    tapTarget(m).onPress();
    run(5);
    guide().onClose();
    assert.equal(card(m).left, remaining);
    assert.equal(button().label, "Resume");
    button().onPress();
    run(8);
    assert.ok(card(m).left < remaining);
  } finally { t.end(); }
});

test("the mobility guide hint retires after opening the guide, including in a new routine", () => {
  const saved = state;
  state = store.resetToDefault();
  try {
    for (const first of [true, false]) {
      const t = open("daily_quick");
      try {
        t.m.set({ flipMode: "surface" });
        assert.equal(card(t.m).status, first ? "Tap card for guide" : "");
        tapTarget(t.m).onPress();
        findAll(t.m.tree(), n => n.type === "FlipGuide")[0].props.onClose();
        assert.equal(card(t.m).status, "");
      } finally { t.end(); }
    }
  } finally { state = saved; }
});

test("opening the overview keeps the same guide until a different card is selected", () => {
  const t = open("daily_quick");
  const m = t.m;
  const guide = () => findAll(m.tree(), n => n.type === "FlipGuide")[0].props;
  try {
    selected = true;
    m.set({ flipMode: "surface" });
    tapTarget(m).onPress();
    assert.equal(guide().open, true);
    onTop = false;
    m.set({});
    assert.equal(guide().open, true);
    onTop = true;
    m.set({});
    assert.equal(guide().open, true);
    onTop = false;
    selected = false;
    m.set({});
    assert.equal(guide().open, false);
    selected = onTop = true;
    m.set({});
    assert.equal(guide().open, false);
  } finally { selected = undefined; onTop = true; t.end(); }
});
