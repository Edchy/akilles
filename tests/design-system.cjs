const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

// The design system (DESIGN.md, src/constants/theme.ts) is strict: screens
// draw with its tokens and its components, never with numbers of their own.
// So a delete button, a sheet, a row or a heading looks the same wherever it
// is. These checks read the source and name every place that strays.

const src = path.resolve(__dirname, "../src");
const files = [];
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".tsx")) files.push(full);
  }
})(src);

// Pictures, not layout: their numbers draw a shape at a size.
const DRAWINGS = new Set([
  "components/icon.tsx",
  "components/gear-icon.tsx",
  "components/mark.tsx",
  "components/set-circle.tsx",
  "components/tempo-top.tsx",
  "components/gear-art.tsx",
  "components/moon-run-canvas.tsx",
  "components/fit-text.tsx",
  "components/fit.tsx",
  "components/clay-ground.tsx",
  "components/card-clay.tsx",
  "app/+html.tsx",
]);

const rel = (file) => path.relative(src, file);
const screens = files.filter((file) => !DRAWINGS.has(rel(file)));

/** Every `key: <number>` in a file, with its line, where the number stands alone or in a ternary. */
function literals(text, keys) {
  const found = [];
  const re = new RegExp(`\\b(${keys}):\\s*([^,}\\n]*)`, "g");
  let m;
  while ((m = re.exec(text))) {
    const value = m[2];
    // A number on its own, or a branch of a ternary; not a sum, a product or a type.
    for (const n of value.matchAll(/(?:^|[?:(]\s*)(-?\d+(?:\.\d+)?)(?=\s*(?:$|[:)]))/g)) {
      const line = text.slice(0, m.index).split("\n").length;
      found.push({ key: m[1], n: Number(n[1]), line });
    }
  }
  return found;
}

function report(check) {
  const out = [];
  for (const file of screens) {
    const text = fs.readFileSync(file, "utf8");
    for (const hit of check(text)) out.push(`${rel(file)}:${hit.line} ${hit.key}: ${hit.n}`);
  }
  return out;
}

test("font sizes come from the type scale", () => {
  // Bigger than the display size is a number drawn to fit its card: the weight, the clock.
  const stray = report((text) => literals(text, "fontSize|lineHeight").filter((h) => h.n < 48));
  assert.deepEqual(stray, [], `use font.<role> or <Text variant>:\n${stray.join("\n")}`);
});

test("corners come from radii", () => {
  const stray = report((text) => literals(text, "border\\w*Radius").filter((h) => h.n !== 0));
  assert.deepEqual(stray, [], `use radii.<role>:\n${stray.join("\n")}`);
});

test("space comes from the spacing scale", () => {
  const keys = "padding\\w*|margin\\w*|gap|rowGap|columnGap";
  const stray = report((text) => literals(text, keys).filter((h) => h.n !== 0 && Math.abs(h.n) <= 48));
  assert.deepEqual(stray, [], `use space.<step> or gutter:\n${stray.join("\n")}`);
});

test("colours come from the theme", () => {
  const stray = report((text) =>
    // A drawing's own fill and stroke (an SVG attribute) is part of the picture.
    [...text.matchAll(/(?<!(?:fill|stroke|stopColor)=)["'](#[0-9A-Fa-f]{3,8})["']/g)].map((m) => ({
      key: "colour",
      n: m[1],
      line: text.slice(0, m.index).split("\n").length,
    })),
  );
  assert.deepEqual(stray, [], `use colors, CLAY_TONE or fieldColors:\n${stray.join("\n")}`);
});

test("removing something always asks first, the same way", () => {
  // A filled red button is the second tap. It lives in ConfirmRemove, and
  // nowhere else draws one, so every delete in the app reads alike.
  const stray = report((text) =>
    [...text.matchAll(/<BigButton\b[^>]*\bdanger\b|kind="danger"|tone="danger"/g)].map((m) => ({
      key: "danger button",
      n: m[0].slice(0, 30),
      line: text.slice(0, m.index).split("\n").length,
    })),
  ).filter((line) => !line.startsWith("components/buttons.tsx") && !line.startsWith("components/sheet.tsx"));
  assert.deepEqual(stray, [], `use <ConfirmRemove>:\n${stray.join("\n")}`);
});

test("a swipe away is undone the same way everywhere", () => {
  // `UndoLine` says what went and offers Undo; nothing else draws an Undo.
  const stray = report((text) =>
    [...text.matchAll(/>Undo</g)].map((m) => ({ key: "hand-made Undo", n: "", line: text.slice(0, m.index).split("\n").length })),
  ).filter((line) => !line.startsWith("components/buttons.tsx"));
  assert.deepEqual(stray, [], `use <UndoLine>:\n${stray.join("\n")}`);
});

test("pressing fades by the same amount everywhere", () => {
  // `dimmed.pressed` for things you tap, `dimmed.pressedText` for words,
  // `dimmed.disabled` for what can't be tapped. No hand-typed fades.
  const stray = report((text) =>
    [...text.matchAll(/(?:pressed|disabled|used|blocked)(?: && [!a-zA-Z.]+)? \? (0?\.\d+)\s*:/g)]
      .filter((m) => /opacity/.test(text.slice(Math.max(0, m.index - 80), m.index)))
      .map((m) => ({ key: "hand-typed fade", n: m[1], line: text.slice(0, m.index).split("\n").length })),
  );
  assert.deepEqual(stray, [], `use dimmed.pressed / pressedText / disabled:\n${stray.join("\n")}`);
});

test("the big move-on button is the shared one", () => {
  // The rounder corner belongs to <Button size="large">; a screen that
  // reaches for it is building its own big button.
  const ALLOWED = ["components/buttons.tsx", "app/workout.tsx"]; // workout: the shine drawn over a large Button
  const stray = report((text) =>
    [...text.matchAll(/radii\.action/g)].map((m) => ({ key: "big-button corner", n: "", line: text.slice(0, m.index).split("\n").length })),
  ).filter((line) => !ALLOWED.some((file) => line.startsWith(file)));
  assert.deepEqual(stray, [], `use <Button size="large">:\n${stray.join("\n")}`);
});

test("pick-one lists use ChoiceRow", () => {
  // "Now", "Already in" and the outline for the current one live in ChoiceRow.
  const stray = report((text) =>
    [...text.matchAll(/>\s*(Now|Selected|in use|In it|Already in)\s*</g)].map((m) => ({ key: "hand-made choice", n: m[1], line: text.slice(0, m.index).split("\n").length })),
    // The workout's map says which one you're on; it is a map, not a pick list.
  ).filter((line) => !line.startsWith("components/buttons.tsx") && !/^app\/workout\.tsx:\d+ hand-made choice: Now$/.test(line));
  assert.deepEqual(stray, [], `use <ChoiceRow>:\n${stray.join("\n")}`);
});

test("the phone taps by meaning, through haptics.ts", () => {
  // One meaning, one feel: a screen says haptic.done(), never which motor.
  const stray = files
    .filter((file) => rel(file) !== "lib/haptics.ts" && /expo-haptics/.test(fs.readFileSync(file, "utf8")))
    .map(rel);
  assert.deepEqual(stray, [], `use haptic.* from @/lib/haptics:\n${stray.join("\n")}`);
});
