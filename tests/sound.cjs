const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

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

// Sound: what Klay says out loud. Muting from the workout comes back to what
// it was; Settings and the onboarding set it outright.
const store = load("@/store/session");
const level = load("@/lib/sound-level");

test("the voice is on until told otherwise", () => {
  assert.equal(store.soundOf(store.resetToDefault()), "voice");
});

test("mute, then unmute, comes back to chimes if chimes was set", () => {
  let s = store.setSound(store.resetToDefault(), "chimes");
  s = store.toggleMute(s);
  assert.equal(store.soundOf(s), "off");
  s = store.toggleMute(s);
  assert.equal(store.soundOf(s), "chimes");
});

test("silent from the onboarding unmutes to the voice", () => {
  const s = store.toggleMute(store.setSound(store.resetToDefault(), "off"));
  assert.equal(store.soundOf(s), "voice");
});

test("the player hears when the level changes, once", () => {
  const heard = [];
  const stop = level.onSoundLevel((l) => heard.push(l));
  level.setSoundLevel("off");
  level.setSoundLevel("off");
  level.setSoundLevel("voice");
  stop();
  level.setSoundLevel("chimes");
  assert.deepEqual(heard, ["off", "voice"]);
  assert.equal(level.soundLevel(), "chimes");
});

test("the line said after a lift is the line shown, and every spoken moment has its words", () => {
  const spoken = load("@/data/spoken");
  const voice = load("@/data/voice");
  for (const say of Object.keys(spoken.OUTCOME_LINES)) {
    for (const seed of ["1:0", "1:3", "1733000000000:7"]) {
      assert.equal(spoken.LINES[spoken.quipKey(say, seed)], voice.pickLine(spoken.OUTCOME_LINES[say], seed));
    }
  }
  for (const keys of Object.values(spoken.VARIANTS)) for (const k of keys) assert.ok(spoken.LINES[k], k);
  for (const id of Object.keys(spoken.PUNS)) assert.ok(spoken.LINES[`pun:${id}`], id);
  // A pun sometimes, never always: the plain line is the usual one.
  const said = Array.from({ length: 300 }, (_, i) => spoken.fifteenLeft("dead_hang", `s${i}`));
  const puns = said.filter((k) => k === "pun:dead_hang").length;
  assert.ok(puns > 50 && puns < 150, `${puns} of 300`);
  assert.ok(said.every((k) => spoken.LINES[k]));
});
