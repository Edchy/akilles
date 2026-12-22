const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// The guide's videos: each one a real movement's, a real YouTube id, and short.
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

const { VIDEOS } = load("@/data/videos");
const { EXERCISES } = load("@/data/exercises");
const { STRETCHES } = load("@/data/conditioning");

test("every video belongs to a movement in the library", () => {
  // A combo's moves are not exercises of their own, but each has its video.
  const moves = EXERCISES.flatMap((e) => (e.combo ? e.combo.moves.map((m) => m.id) : []));
  const known = new Set([...EXERCISES.map((e) => e.id), ...STRETCHES.map((s) => s.id), ...moves]);
  const strays = Object.keys(VIDEOS).filter((id) => !known.has(id));
  assert.deepEqual(strays, []);
});

test("every video is a YouTube id, from a channel, and short", () => {
  for (const [id, v] of Object.entries(VIDEOS)) {
    assert.match(v.youtube, /^[A-Za-z0-9_-]{11}$/, id);
    assert.ok(v.channel.length > 0, id);
    assert.ok(v.seconds > 0 && v.seconds <= 75, `${id}: ${v.seconds} s`);
  }
});
