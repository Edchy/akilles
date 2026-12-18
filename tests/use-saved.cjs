const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

/*
 * The hook that keeps the training on the phone, run for real: a small hook
 * runtime below (state, refs, callbacks, effects with their deps and
 * cleanups), timers that only fire when told, and the disk replaced by a
 * list of what was written where. History was lost once; these are the
 * rules that stop it happening again.
 */

// ---- a tiny hook runtime ----
let slots = [];
let at = 0;
let pending = [];
let rerender = () => {};
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
const react = {
  useState(initial) {
    const i = at++;
    if (!(i in slots)) slots[i] = { value: typeof initial === "function" ? initial() : initial };
    const slot = slots[i];
    slot.set ??= (v) => {
      const next = typeof v === "function" ? v(slot.value) : v;
      if (Object.is(next, slot.value)) return;
      slot.value = next;
      rerender();
    };
    return [slot.value, slot.set];
  },
  useRef(initial) {
    const i = at++;
    return (slots[i] ??= { current: initial });
  },
  useCallback(fn, deps) {
    const i = at++;
    if (!slots[i] || !same(slots[i].deps, deps)) slots[i] = { fn, deps };
    return slots[i].fn;
  },
  useEffect(fn, deps) {
    const i = at++;
    const old = slots[i];
    if (old && deps && same(old.deps, deps)) return;
    slots[i] = { deps, cleanup: old?.cleanup };
    pending.push(() => {
      old?.cleanup?.();
      slots[i].cleanup = fn() || undefined;
    });
  },
};

// ---- timers that fire on demand ----
let timers = [];
let clock = 0;
const setTimeout_ = (fn, ms) => {
  const t = { fn, at: clock + ms };
  timers.push(t);
  return t;
};
const clearTimeout_ = (t) => {
  timers = timers.filter((x) => x !== t);
};
const advance = (ms) => {
  clock += ms;
  for (;;) {
    const due = timers.filter((t) => t.at <= clock).sort((a, b) => a.at - b.at)[0];
    if (!due) break;
    clearTimeout_(due);
    due.fn();
  }
};

// ---- the disk, and the app going to the background ----
let writes = [];
let disk = {};
let appState;
const storage = {
  FROM_MAC: false,
  copyForTest: (s) => ({ ...s, copied: true }),
  isLocked: () => false,
  load: async (profile) => disk[profile] ?? { history: {}, who: profile },
  unlock() {},
  loadProfile: async () => "real",
  save: async (state, profile) => {
    writes.push({ state, profile });
  },
  saveProfile: async () => {},
};
const session = {
  correctTreadmillTarget: (s) => s,
  followPlan: (_before, after) => after,
  touched: (state) => state,
  initialState: { history: {}, who: "empty" },
  resetToDefault: () => ({ history: {}, who: "fresh" }),
};

function load(name) {
  if (name === "react") return react;
  if (name === "react-native")
    return { AppState: { addEventListener: (_e, fn) => ((appState = fn), { remove: () => (appState = undefined) }) } };
  if (name === "@/store/storage") return storage;
  if (name === "@/store/session") return session;
  throw new Error(`unexpected import ${name}`);
}
const file = path.resolve(__dirname, "../src/store/use-saved.ts");
const hookModule = { exports: {} };
vm.runInNewContext(
  ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText,
  { module: hookModule, exports: hookModule.exports, require: load, setTimeout: setTimeout_, clearTimeout: clearTimeout_, console },
);
const { useSaved } = hookModule.exports;

/** Mount the hook; `hook.now` is always its latest return. */
function mount() {
  slots = [];
  pending = [];
  timers = [];
  writes = [];
  disk = {};
  appState = undefined;
  const hook = { now: null };
  const render = () => {
    at = 0;
    hook.now = useSaved();
    const run = pending;
    pending = [];
    run.forEach((effect) => effect());
  };
  rerender = render;
  render();
  hook.unmount = () => slots.forEach((s) => s?.cleanup?.());
  return hook;
}
const settle = () => new Promise((resolve) => setImmediate(resolve));

test("nothing is written before the saved training has been read", async () => {
  const hook = mount();
  assert.equal(hook.now.ready, false);
  hook.now.setState((s) => ({ ...s, who: "typed too soon" }));
  advance(5000);
  assert.deepEqual(writes, []);
  // Going to the background before the read finishes writes nothing either.
  assert.equal(appState, undefined);
  await settle();
  assert.equal(hook.now.ready, true);
  assert.equal(hook.now.state.who, "real");
});

test("a run of changes is written once, after a pause, with the last of them", async () => {
  const hook = mount();
  await settle();
  writes = [];
  hook.now.setState((s) => ({ ...s, n: 1 }));
  advance(100);
  hook.now.setState((s) => ({ ...s, n: 2 }));
  advance(100);
  hook.now.setState((s) => ({ ...s, n: 3 }));
  assert.deepEqual(writes, [], "not while a +/− is still being held");
  advance(400);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].state.n, 3);
  assert.equal(writes[0].profile, "real");
});

test("going to the background writes at once, without waiting for the pause", async () => {
  const hook = mount();
  await settle();
  writes = [];
  hook.now.setState((s) => ({ ...s, set: "logged" }));
  appState("background");
  assert.equal(writes.length, 1);
  assert.equal(writes[0].state.set, "logged");
  // Coming back is not a reason to write.
  appState("active");
  assert.equal(writes.length, 1);
});

test("closing the app writes what is pending", async () => {
  const hook = mount();
  await settle();
  writes = [];
  hook.now.setState((s) => ({ ...s, last: "set" }));
  hook.unmount();
  assert.equal(writes.at(-1).state.last, "set");
});

test("switching to test mode writes the real training to its own save first, and never after", async () => {
  const hook = mount();
  await settle();
  hook.now.setState((s) => ({ ...s, mine: true }));
  writes = [];
  await hook.now.switchTo("test", "fresh");
  assert.deepEqual(
    writes.map((w) => w.profile),
    ["real", "test"],
  );
  assert.equal(writes[0].state.mine, true);
  assert.equal(hook.now.profile, "test");
  writes = [];
  hook.now.setState((s) => ({ ...s, testing: true }));
  advance(400);
  appState("background");
  assert.ok(writes.length > 0);
  assert.ok(writes.every((w) => w.profile === "test"), "a test change never lands in the real save");
});
