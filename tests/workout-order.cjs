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
// Five workouts, two of them twice, so putting off and skipping have room
// to show what they do. Built from the starting three; the order rules do
// not care what is in them.
const [push, pull, legs] = store.initialState.workouts;
const FIVE = [
  { ...push, id: "push_a", name: "Push A" },
  { ...pull, id: "pull_a", name: "Pull A" },
  legs,
  { ...push, id: "push_b", name: "Push B" },
  { ...pull, id: "pull_b", name: "Pull B" },
];
const ids = FIVE.map((w) => w.id);
const fresh = (next = ids[0], workouts = FIVE) => ({
  ...store.resetToDefault(), workouts, nextWorkout: next,
});
const next = (state) => store.upNext(state).id;
function finish(state) {
  const started = store.buildWorkout(state);
  const lift = started.active.items.find((item) => !store.isConditioning(item));
  lift.logged[0] = 8;
  return store.finishWorkout(started);
}
function order(state, count) {
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(next(state));
    state = finish(state);
  }
  return result;
}

test("Today has no Skip: picking another workout only looks, and Start begins the one on top", () => {
  let state = fresh(ids[2]);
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
  const uiRequire = (name) => {
    if (name === "react") return fakeReact;
    if (nativeStub(name)) return nativeStub(name);
    if (name === "react-native") return { Pressable: "Pressable", ScrollView: "ScrollView", Text: "Text", View: "View", useWindowDimensions: () => ({ width: 390, height: 844 }) };
    // Parts of Today these checks don't look inside.
    if (name === "@/components/dusk") return { DuskGround: "DuskGround", PosterGround: "PosterGround", PosterFrame: "PosterFrame" };
    if (name === "@/components/easy-week") return { EasyWeek: "EasyWeek", easyWeekShowing: () => false };
    if (name === "@/lib/use-reduce-motion") return { useReduceMotion: () => true };
    if (name === "expo-router") return { usePathname: () => "/", router: { push: () => {} } };
    if (name === "@/components/tour") return { Tour: "Tour", useTourTarget: () => ({ current: null }) };
    if (name === "react-native-safe-area-context") return { useSafeAreaInsets: () => ({ top: 0 }) };
    if (name === "@/store/session") return { ...store, useSession: () => ({ state, setState: (fn) => { state = fn(state); } }) };
    if (name === "@/components/bottom-bar") return { useBarSpace: () => 80 };
    if (name === "@/components/screen") return { Column: "Column", COLUMN: 460 };
    if (name === "@/components/sheet") return { Sheet: "Sheet", OpenRow: "OpenRow" };
    if (name === "@/components/icon") return { Icon: "Icon" }; if (name === "@/components/buttons") return { Button: "Button", LinkButton: "LinkButton", Chip: "Chip" };
    if (name === "@/components/fit-text") return { FitText: "FitText" };
    if (name === "@/components/text") return { Text: "Text" };
    if (name === "@/components/mark") return { Mark: "Mark" };
    if (name === "@/components/gear-icon") return { GearIcon: "GearIcon", symbolOf: () => "bodyweight" };
    if (name === "@/components/card-clay") return { ClaySheen: "ClaySheen" };
    if (name === "@/components/edge-fade") return { EdgeFade: "EdgeFade", FADE: 64 };
    if (name === "@/components/tempo-top") return { TempoTop: "TempoTop" };
    if (name === "@/components/workout-list") return { WorkoutRow: "WorkoutRow" };
    if (name === "@/components/card-pattern") return { FootPrint: "FootPrint", CardHeight: { Provider: ({ children }) => children } };
    if (name === "@/components/place") return { PlaceLine: "PlaceLine" };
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
  const before = state;

  // The deck replaced Skip: there is no way to skip from Today.
  assert.equal(button("Skip"), undefined);
  assert.equal(find(render(), (node) => node.props?.accessibilityLabel?.startsWith("Undo skipping")), undefined);

  // Turning the deck to another workout only changes what you look at.
  // (Its shapes under the deck did this until 22 December 2026; now a swipe, or these actions.)
  const turns = state.workouts.filter((w) => !w.paused).length;
  for (let i = 0; i < turns && button("Start")?.props.primary !== undefined; i++) {
    find(render(), (node) => node.props?.onAccessibilityAction).props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } });
    let top; find(render(), (node) => { if (node.props?.onTop && node.props.children?.props?.workout) top = node.props.children.props.workout.id; });
    if (top === ids[4]) break;
  }
  assert.equal(state, before);
  assert.equal(next(state), ids[2]);

  // Start begins the one on top: the one you picked.
  button("Start").props.onPress();
  assert.equal(state.active.workoutId, ids[4]);
});
