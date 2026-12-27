const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// An exercise counted in its machine's numbered steps, not in a weight
// (22 December 2026): the real store, without a native runtime.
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
const { weightLabel } = load("@/lib/weight-label");
const { byId } = load("@/data/exercises");

test("a numbered machine: whole steps, one at a time, named as a step", () => {
  let s = store.setExerciseWeight(store.resetToDefault(), "machine_chest", 42.5);
  s = store.editExercise(s, "machine_chest", { steps: true });
  const ex = byId("machine_chest");
  assert.equal(ex.steps, true);
  assert.equal(ex.increment, 1, "it moves a step at a time");
  assert.equal(store.nextWeight(s, "machine_chest"), 43, "a half weight becomes a whole step");
  assert.equal(weightLabel(ex, 7), "Step 7");
  // And back: counted in a weight again, stepping as the machine did before.
  s = store.editExercise(s, "machine_chest", { steps: false });
  assert.equal(byId("machine_chest").steps, undefined);
  assert.equal(byId("machine_chest").increment, 5);
  assert.equal(weightLabel(byId("machine_chest"), 40), "40 kg");
  store.editExercise(store.resetToDefault(), "machine_chest", { steps: false });
});

test("a step is not a weight: a dumbbell counted in steps says no 'per hand'", () => {
  const s = store.editExercise(store.resetToDefault(), "db_bench", { steps: true });
  assert.equal(weightLabel(byId("db_bench"), 4), "Step 4");
  store.editExercise(s, "db_bench", { steps: false });
});
