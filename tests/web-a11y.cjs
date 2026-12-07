const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

// react-native-web drops the accessibilityState and accessibilityValue
// objects, so the web build would never say which tab is on, what is checked
// or what a weight is. The aria-* props work on iOS and the web alike.
const files = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : [],
  );

test("state and values use aria-* props, which reach the web", () => {
  const src = path.resolve(__dirname, "../src");
  const found = [];
  for (const file of files(src)) {
    fs.readFileSync(file, "utf8").split("\n").forEach((line, i) => {
      if (/\baccessibility(State|Value)=\{/.test(line)) found.push(`${path.relative(src, file)}:${i + 1}`);
    });
  }
  assert.deepEqual(found, []);
});
