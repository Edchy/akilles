const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");
const ts = require("typescript");

// Tempo, the app's one look (19 December 2026): its colours, its two faces,
// and lines tall enough for every font it loads.
const modules = new Map();
function load(name) {
  if (!name.startsWith("@/")) return require(name);
  const filename = path.resolve(__dirname, "../src", name.slice(2)) + ".ts";
  if (modules.has(filename)) return modules.get(filename).exports;
  const module = { exports: {} };
  modules.set(filename, module);
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  vm.runInNewContext(outputText, { module, exports: module.exports, require: load, process, console }, { filename });
  return module.exports;
}

const theme = load("@/constants/theme");
// Objects from the sandbox: compared by value.
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b));

test("Tempo: a cream page, each day's card top in its colour, ink throughout, Archivo and a condensed extra bold", () => {
  assert.equal(theme.colors.bg, "#F3F1E9");
  same({ push: theme.dayTop("push"), pull: theme.dayTop("pull"), legs: theme.dayTop("legs") }, { push: "#FF602C", pull: "#14B8C4", legs: "#F7B500" });
  for (const family of ["push", "pull", "legs", "cardio"]) {
    // The foot is a tint of the family's colour; a set not done is the colour itself.
    assert.equal(theme.fieldColors(family).bg, theme.mix(theme.TEMPO.foot, theme.dayTop(family), theme.FOOT_TINT), family);
    // The top is the colour taken nearly to ink, with light words on it.
    assert.equal(theme.topColors(family).text, theme.TEMPO.onInk, family);
    assert.equal(theme.fieldColors(family).blank, theme.dayTop(family), family);
    assert.equal(theme.fieldColors(family).text, theme.TEMPO.ink, family);
  }
  // Colour that says what it is lives in the marks: push, pull and legs apart.
  assert.notEqual(theme.HUE.push, theme.HUE.pull);
  assert.notEqual(theme.HUE.pull, theme.HUE.legs);
  same({ card: theme.radii.card, button: theme.radii.button, action: theme.radii.action }, { card: 9, button: 9, action: 9 });
  for (const [role, face] of Object.entries(theme.fonts)) assert.match(face, /^(Archivo|BarlowCondensed)_/, `${role} is ${face}`);
  assert.match(theme.fonts.display, /^BarlowCondensed_800/);
});

test("every font Tempo names is loaded", () => {
  const layout = fs.readFileSync(path.resolve(__dirname, "../src/app/_layout.tsx"), "utf8");
  for (const name of new Set(Object.values(theme.fonts))) {
    assert.match(layout, new RegExp(`\\b${name}\\b,`), `${name} is never loaded`);
  }
});

test("every Tempo colour keeps its words readable: ink on orange, on cream, cream on ink", () => {
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  for (const [family, { card, deep, ink }] of Object.entries(theme.CLAY_TONE)) {
    assert.ok(ratio(card, ink) >= 4.5, `${family}: ${ink} on ${card}`);
    // A done set's number: whichever words the palette puts on it.
    const done = theme.fieldColors(family).ink;
    assert.ok(ratio(deep, done) >= 4.5, `${family}: ${done} on ${deep}`);
  }
  assert.ok(ratio(theme.CLAY_LOOK.well, theme.CLAY_LOOK.ink) >= 4.5);
  for (const day of ["push", "pull", "legs"]) assert.ok(ratio(theme.dayTop(day), theme.TEMPO.ink) >= 4.5, `ink on the ${day} top`);
  assert.ok(ratio(theme.TEMPO.blank, theme.TEMPO.ink) >= 4.5, "a set not done yet");
  assert.ok(ratio(theme.TEMPO.ink, theme.TEMPO.onInk) >= 4.5, "a done set");
});

test("every font the app loads knows how tall a line it needs, so its tops are never cut off", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const layout = fs.readFileSync(path.resolve(__dirname, "../src/app/_layout.tsx"), "utf8");
  const lines = fs.readFileSync(path.resolve(__dirname, "../src/constants/font-lines.ts"), "utf8");
  const loaded = new Set(layout.match(/\b[A-Z][A-Za-z0-9]+_[0-9]{3}[A-Za-z_]*\b/g));
  for (const name of loaded) assert.match(lines, new RegExp(`^  ${name}: \\d`, "m"), `${name}: run art/font-lines.py`);
});

test("Calm: white cards in ink, half-round corners, flat; and back to Clay exactly as it was", () => {
  const before = JSON.stringify([theme.colors, theme.CLAY_TONE, theme.CLAY_LOOK, theme.radii]);
  theme.wearLook("calm");
  assert.equal(theme.lookNow(), "calm");
  same(theme.cardOf("push"), { bg: "#FFFFFF", ink: "#1C1D26" });
  assert.ok(theme.radii.hero < 20 && theme.radii.card < 20);
  assert.ok(!theme.CLAY_LOOK.puff.includes("inset"), "no light inside the cards");
  // Colour stays on the marks.
  assert.notEqual(theme.HUE.push, theme.HUE.pull);
  theme.wearLook("clay");
  assert.equal(JSON.stringify([theme.colors, theme.CLAY_TONE, theme.CLAY_LOOK, theme.radii]), before);
});
