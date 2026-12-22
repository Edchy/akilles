const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

// Today's card never fits a real workout, so its foot says what is out of
// sight (22 December 2026). This is the counting behind that line.
const modules = new Map();
function load(name) {
  if (!name.startsWith("@/")) return require(name);
  const filename = path.resolve(__dirname, "../src", name.slice(2)) + ".ts";
  if (modules.has(filename)) return modules.get(filename).exports;
  const module = { exports: {} };
  modules.set(filename, module);
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  vm.runInNewContext(outputText, { module, exports: module.exports, require: load, process, console }, { filename });
  return module.exports;
}
const { belowFold, rowTops, LIST_ROW } = load("@/lib/below-fold");

const warm = { lift: false, minutes: 3 };
const lift = { lift: true, minutes: 7 };
const cool = { lift: false, minutes: 6 };
const day = [warm, warm, warm, lift, lift, lift, lift, lift, lift, lift, cool];

test("the fold line counts the lifts out of sight and names the cool-down", () => {
  const tops = rowTops(day);
  // The card shows down to the middle of the second lift's gap: one lift in sight.
  const edge = tops[4].top + 2;
  assert.equal(belowFold(day, edge), "6 more lifts · Cool-down 6 min");
  // One lift left: it is a lift, not lifts.
  assert.equal(belowFold(day, tops[9].top + 2), "1 more lift · Cool-down 6 min");
  // Only the cool-down left.
  assert.equal(belowFold(day, tops[10].top + 2), "Cool-down 6 min");
});

test("nothing below, nothing said; a short box says the warm-up too", () => {
  const tops = rowTops(day);
  assert.equal(belowFold(day, tops[10].top + LIST_ROW), "");
  assert.equal(belowFold(day, tops[1].top + 2), "2 more to warm up · 7 more lifts · Cool-down 6 min");
});

test("a workout with no lift is one list, counted plainly", () => {
  const rows = [warm, warm, warm, warm];
  assert.equal(belowFold(rows, rowTops(rows)[2].top + 2), "2 more");
});
