// The save the app is recorded with, printed as the app stores it.
//
//   node capture/save.cjs           Today: the default plan, Push on top
//   node capture/save.cjs active    a Push workout open at DB bench press
//   node capture/save.cjs machine   the same, the bench press done, open at the machine shoulder press
//
// Built with the app's own store (loaded the way the tests load it), so it is
// always a save the app reads. Intro, questions and tips are marked seen, so
// nothing covers the screens. The second Push lift is a machine shoulder
// press (the film's "Machine taken?"), and push-ups are at the full push-up
// step, so their card is a plain lift card rather than the first-time question.

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..", "..");
const ts = require(path.join(ROOT, "node_modules", "typescript"));

function load(name) {
  if (!name.startsWith("@/")) return require(require.resolve(name, { paths: [ROOT] }));
  const base = path.join(ROOT, "src", name.slice(2));
  const filename = [".ts", ".tsx", "/index.ts"].map((x) => base + x).find((f) => fs.existsSync(f));
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React, esModuleInterop: true },
  });
  const module = { exports: {} };
  vm.runInNewContext(outputText, { module, exports: module.exports, require: load, process, console, Date }, { filename });
  return module.exports;
}

const store = load("@/store/session");
const storage = load("@/store/storage");

let s = store.resetToDefault();
s = {
  ...s,
  introSeen: Date.now(),
  onboarded: true,
  tipsSeen: ["begin", "clean", "short", "warmup", "library", "plan", "swipe", "swipe:once", "overview", "menu", "rows", "circles", "routine"],
  hidden: s.hidden.filter((h) => h !== "machine_shoulder"),
  choices: { ...s.choices, "push/Vertical press": "machine_shoulder" },
  steps: { ...(s.steps ?? {}), push_up: 3 },
};
if (process.argv[2] === "active" || process.argv[2] === "machine") {
  const on = process.argv[2] === "active" ? "db_bench" : "machine_shoulder";
  s = store.buildWorkout(s, Date.now());
  if (on === "machine_shoulder") {
    // The bench press done just as the film shows it: 5, 6, 6.
    s = { ...s, active: { ...s.active, cursor: s.active.items.findIndex((i) => i.exerciseId === "db_bench") } };
    s = store.tapSet(store.tapSet(s, 0, "main"), 0, "main");
    s = store.tapSet(store.tapSet(s, 1, "main"), 2, "main");
  }
  // Nothing asks how the first set felt: the weights count as found.
  s = { ...s, active: { ...s.active, cursor: s.active.items.findIndex((i) => i.exerciseId === on), items: s.active.items.map((i) => ({ ...i, feelFound: true })) } };
}
process.stdout.write(storage.toSaved(s));
