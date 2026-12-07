const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test, mock } = require("node:test");
const ts = require("typescript");

// The real lib/chime.ts over a pretend player, with the clock in the test's hands.
function setup() {
  mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: 0 });
  const players = [];
  const active = [];
  const audio = {
    setAudioModeAsync: async () => {},
    setIsAudioActiveAsync: async (on) => void active.push(on),
    createAudioPlayer: (source, options) => {
      const p = { source, options, isLoaded: false, playing: false, plays: 0, pauses: 0, seekTo: async () => {}, play() { p.playing = true; p.plays += 1; }, pause() { p.playing = false; p.pauses += 1; } };
      players.push(p);
      return p;
    },
  };
  const modules = new Map();
  const load = (name) => {
    if (name === "expo-audio") return audio;
    if (!name.startsWith("@/")) return require(name);
    const filename = path.resolve(__dirname, "../src", name.slice(2)) + ".ts";
    if (modules.has(filename)) return modules.get(filename).exports;
    const module = { exports: {} };
    modules.set(filename, module);
    let source = fs.readFileSync(filename, "utf8");
    // Each clip a name rather than an mp3.
    source = source.replace(/require\("[^"]+\/([^/"]+)"\)/g, '"$1"');
    const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
    vm.runInNewContext(outputText, { module, exports: module.exports, require: load, setTimeout, clearTimeout, setInterval, clearInterval, Date }, { filename });
    return module.exports;
  };
  const chime = load("@/lib/chime");
  const player = (file) => players.find((p) => p.source === file);
  const log = load("@/lib/sound-log");
  const level = load("@/lib/sound-level");
  return { chime, log, level, players, player, active, done: () => mock.timers.reset() };
}

test("a line not loaded yet waits for it, and the music only dips once it plays", () => {
  const t = setup();
  t.chime.say("halfway");
  const p = t.player("halfway.mp3");
  assert.equal(p.playing, false);
  assert.deepEqual(t.active, [], "no dip for a line that is not playing");
  mock.timers.tick(200);
  p.isLoaded = true;
  mock.timers.tick(50);
  assert.equal(p.playing, true);
  assert.equal(t.active[0], true);
  t.done();
});

test("a line that cannot load within a second is dropped, never said late", () => {
  const t = setup();
  t.chime.say("halfway");
  const p = t.player("halfway.mp3");
  mock.timers.tick(1100);
  p.isLoaded = true;
  mock.timers.tick(500);
  assert.equal(p.plays, 0);
  assert.deepEqual(t.active, []);
  t.done();
});

test("one voice at a time: a new line stops the last, and hush stops it all", () => {
  const t = setup();
  t.chime.warm();
  t.players.forEach((p) => (p.isLoaded = true));
  assert.ok(t.player("go.mp3"), "warmed ahead");
  t.chime.say("go");
  t.chime.say("paused");
  assert.equal(t.player("go.mp3").playing, false);
  assert.equal(t.player("paused.mp3").playing, true);
  t.chime.hush();
  assert.equal(t.player("paused.mp3").playing, false);
  t.done();
});

test("a hushed line still loading never starts", () => {
  const t = setup();
  t.chime.say("go");
  t.chime.hush();
  t.player("go.mp3").isLoaded = true;
  mock.timers.tick(300);
  assert.equal(t.player("go.mp3").plays, 0);
  t.done();
});

test("lines said one after another play in turn, and a hush stops the ones still to come", () => {
  const t = setup();
  t.chime.warm();
  t.players.forEach((p) => (p.isLoaded = true));
  const ms = t.chime.sayAll(["next:side_stance", "left"]);
  assert.ok(ms > 0);
  assert.equal(t.player("next-side-stance.mp3").playing, true);
  assert.equal(t.player("left.mp3").plays, 0);
  mock.timers.tick(ms);
  assert.equal(t.player("left.mp3").plays, 1, "then which side first");

  t.chime.sayAll(["next:side_stance", "left"]);
  t.chime.hush();
  mock.timers.tick(ms);
  assert.equal(t.player("left.mp3").plays, 1, "hushed: never said");
  t.done();
});

test("the sound log says what was cut, by what, and what was dropped", () => {
  const t = setup();
  t.chime.say("go");
  t.player("go.mp3").isLoaded = true;
  mock.timers.tick(100);
  mock.timers.tick(900);
  t.chime.hush("another card on top");
  t.chime.say("halfway");
  mock.timers.tick(1100);
  const text = t.log.soundLogText();
  assert.match(text, /play  go \(3360 ms\)/);
  assert.match(text, /cut  go after \d+ of 3360 ms, by hush: another card on top/);
  assert.match(text, /dropped  halfway: not loaded after 1000 ms/);
  t.done();
});

test("lines a moment apart share one dip: the music comes back only after a quiet spell", () => {
  const t = setup();
  t.chime.say("halfway");
  t.player("halfway.mp3").isLoaded = true;
  mock.timers.tick(100);
  mock.timers.tick(1500);
  t.chime.say("go");
  t.player("go.mp3").isLoaded = true;
  mock.timers.tick(100);
  assert.ok(!t.active.includes(false), "not let go between the two");
  mock.timers.tick(3360 + 2900);
  assert.ok(!t.active.includes(false), "still lowered just before the quiet spell is over");
  mock.timers.tick(200);
  assert.equal(t.active.at(-1), false, "back up after it");
  t.done();
});

test("a workout opened with the sound off loads the voice once it is turned on", () => {
  const t = setup();
  t.level.setSoundLevel("off");
  t.chime.warm();
  assert.equal(t.players.length, 0);
  t.level.setSoundLevel("voice");
  assert.ok(t.players.length > 100, "every line loaded");
  t.done();
});

test("the players leave the audio on between lines, and a new line stops only the one playing", () => {
  const t = setup();
  t.chime.warm();
  for (const p of t.players) p.isLoaded = true;
  assert.ok(t.players.every((p) => p.options?.keepAudioSessionActive === true),
    "expo-audio must not turn the audio off when a player stops: it cut the count-in after 'three'");
  t.chime.say("halfway");
  mock.timers.tick(100);
  t.chime.say("go");
  const paused = t.players.filter((p) => p.pauses > 0).map((p) => p.source);
  assert.deepEqual(paused, ["halfway.mp3"]);
  t.done();
});
