// Record the real app for the film: its web build in headless Chrome, as an
// iPhone (393 × 852 points, ×3), driven by touch over the DevTools protocol.
//
//   (repo root) npx expo export -p web --output-dir <dir>
//   (video/)    npm run app -- <dir>
//
// Writes public/app/<clip>.mp4 and public/app/<clip>/NNNN.jpg (neither kept in git),
// the stills 30 a second and 700 wide, made from the mp4. The film's shots
// in src/script.ts name moments in these clips by their time, so after a new
// recording check `span` and `event` there against the times printed here.
//
// Nothing here touches Metro or the phone's saves: the build is served on its
// own port, and Chrome runs on a profile of its own that is thrown away.

import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const web = process.argv[2];
if (!web) throw new Error("Which web build? npm run app -- <dir from expo export -p web>");
const HERE = new URL("..", import.meta.url).pathname;
const OUT = join(HERE, "public/app");
const PORT = 8765;
const DEBUG = 9333;
/** How many stills each clip has, for the film (public/app/frames.json). */
// Kept from the last recording, so recording one clip leaves the others' counts.
const counts = (() => {
  try {
    return JSON.parse(readFileSync(join(OUT, "frames.json"), "utf8"));
  } catch {
    return {};
  }
})();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// What is done in each clip, in app points. Today: Start tapped. Lift: on the
// bench press, the first circle tapped (6), tapped again (5: one fewer done),
// the other two filled; then swiped on to the machine, past it, and back.
const CLIPS = {
  today: { save: "", before: [], steps: [["wait", 1500], ["tap", 196, 697, 3000]] },
  lift: {
    save: "active",
    before: [["tap", 259, 697, 2500]], // Continue
    steps: [
      ["wait", 1200],
      ["tap", 78, 406, 1600],
      ["tap", 78, 406, 1600],
      ["tap", 196, 406, 1600],
      ["tap", 313, 406, 3000],
      ["swipe", 340, 700, 40, 690, 2200],
      ["swipe", 340, 700, 40, 690, 2200],
      ["swipe", 40, 700, 340, 690, 2200],
    ],
  },
  // On the machine: ⋯, Swap for today, DB shoulder press picked from the
  // list; then on it, ⋯ again, How to do it, and the guide it opens.
  swap: {
    save: "machine",
    before: [["tap", 259, 697, 2500]], // Continue
    steps: [
      ["wait", 1000],
      ["tap", 330, 205, 1300],
      ["tap", 213, 327, 1800],
      ["tap", 120, 95, 2200],
      ["tap", 330, 205, 1300],
      ["tap", 213, 274, 4000],
    ],
  },
};

// Only these clips, if named after the build: npm run app -- <dir> menu
const ONLY = process.argv.slice(3);
const server = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: web, stdio: "ignore" });
const profile = mkdtempSync(join(tmpdir(), "klay-record-"));
const chrome = spawn(
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"],
  { stdio: "ignore" },
);

try {
  for (const [name, clip] of Object.entries(CLIPS)) if (!ONLY.length || ONLY.includes(name)) await record(name, clip);
} finally {
  chrome.kill();
  server.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}

async function record(name, { save, before, steps, path = "" }) {
  const saved = spawnSync("node", [join(HERE, "capture/save.cjs"), ...(save ? [save] : [])], { encoding: "utf8" });
  if (saved.status !== 0) throw new Error(saved.stderr);

  // A fresh tab for each clip.
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    try {
      target = await (await fetch(`http://127.0.0.1:${DEBUG}/json/new?about:blank`, { method: "PUT" })).json();
    } catch {
      await sleep(250);
    }
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const pending = new Map();
  const frames = [];
  let recording = false;
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.method === "Page.screencastFrame") {
      if (recording) frames.push({ t: m.params.metadata.timestamp, data: m.params.data });
      ws.send(JSON.stringify({ id: ++id, method: "Page.screencastFrameAck", params: { sessionId: m.params.sessionId } }));
    } else if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id;
      pending.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const touch = (type, x, y) => send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  const run = async ([op, ...a]) => {
    if (op === "wait") await sleep(a[0]);
    if (op === "tap") {
      await touch("touchStart", a[0], a[1]);
      await sleep(90);
      await touch("touchEnd");
      await sleep(a[2]);
    }
    if (op === "swipe") {
      const [x0, y0, x1, y1, after] = a;
      await touch("touchStart", x0, y0);
      for (let k = 1; k <= 12; k++) {
        await touch("touchMove", x0 + ((x1 - x0) * k) / 12, y0 + ((y1 - y0) * k) / 12);
        await sleep(16);
      }
      await touch("touchEnd");
      await sleep(after);
    }
  };

  await send("Emulation.setDeviceMetricsOverride", { width: 393, height: 852, deviceScaleFactor: 3, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
  await send("Page.enable");
  // The save goes in before the app's own code runs; set after, the app writes over it.
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `localStorage.clear(); localStorage.setItem("achilles/state", ${JSON.stringify(saved.stdout)});`,
  });
  await send("Page.navigate", { url: `http://127.0.0.1:${PORT}/${path}` });
  await sleep(4000);
  for (const step of before) await run(step);

  recording = true;
  await send("Page.startScreencast", { format: "jpeg", quality: 92, everyNthFrame: 1 });
  await sleep(300);
  for (const step of steps) await run(step);
  await send("Page.stopScreencast");
  recording = false;
  ws.close();

  // Frames come only when something changes: each is held until the next.
  const dir = mkdtempSync(join(tmpdir(), `klay-${name}-`));
  let list = "";
  let t = 0;
  frames.forEach((f, i) => {
    const file = join(dir, `${String(i).padStart(5, "0")}.jpg`);
    writeFileSync(file, Buffer.from(f.data, "base64"));
    const hold = frames[i + 1] ? frames[i + 1].t - f.t : 0.5;
    list += `file '${file}'\nduration ${hold.toFixed(4)}\n`;
    if (hold > 0.2) console.log(`${name}: still from ${t.toFixed(2)} s for ${hold.toFixed(2)} s`);
    t += hold;
  });
  writeFileSync(join(dir, "list.txt"), list);
  mkdirSync(OUT, { recursive: true });
  const mp4 = join(OUT, `${name}.mp4`);
  const ff = (args) => {
    const r = spawnSync("ffmpeg", ["-loglevel", "error", "-y", ...args]);
    if (r.status !== 0) throw new Error(String(r.stderr));
  };
  ff(["-f", "concat", "-safe", "0", "-i", join(dir, "list.txt"), "-vf", "fps=30,scale=1180:2556,format=yuv420p", "-c:v", "libx264", "-crf", "16", mp4]);
  rmSync(dir, { recursive: true, force: true });
  counts[name] = frameOut(name);
  writeFileSync(join(OUT, "frames.json"), JSON.stringify(counts, null, 1) + "\n");
  console.log(`${name}: ${t.toFixed(2)} s → public/app/${name}.mp4`);
}

/** The film reads stills, so a shot can hold or seek any moment: public/app/<clip>/NNNN.jpg. */
function frameOut(name) {
  const dir = join(OUT, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);
  const r = spawnSync("ffmpeg", ["-loglevel", "error", "-i", join(OUT, `${name}.mp4`), "-vf", "fps=30,scale=700:-2", "-q:v", "3", "-start_number", "0", join(dir, "%04d.jpg")]);
  if (r.status !== 0) throw new Error(String(r.stderr));
  return readdirSync(dir).length;
}
