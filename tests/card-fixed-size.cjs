const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

// A workout card is a fixed size: nothing that comes and goes on the screen may change it.
const workout = fs.readFileSync(path.resolve(__dirname, "../src/app/workout.tsx"), "utf8");

test("the header's row is as tall as the rest clock whether it shows or not", () => {
  assert.match(workout, /<View style=\{\{ height: REST_CLOCK_HEIGHT, flexDirection: "row"[^\n]*\n\s*<Text numberOfLines=\{1\}[^\n]*font\.heading/);
});
