// Puts each line's start and end in the pauses really heard in the take.
//
//   npm run voice:snap        (also run by `npm run voice` after recording)
//
// ElevenLabs' timings can run up to a fifth of a second late at a line's
// start (1 December 2026). The film plays each line as its own slice of the
// take, so a late start left the next line's first sound at the end of the
// slice before, then said it again, clipped: words repeated, words cut off.
// Here every boundary between two lines moves into the silence ffmpeg finds
// between them; the words' own times, used only as cues, are left alone.

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** The pauses in a take: [start, end] in seconds. */
export function silences(mp3) {
  const run = spawnSync("ffmpeg", ["-v", "info", "-i", mp3, "-af", "silencedetect=noise=-35dB:d=0.18", "-f", "null", "-"], { encoding: "utf8" });
  const found = [];
  let from;
  for (const m of run.stderr.matchAll(/silence_(start|end): ([\d.]+)/g)) {
    if (m[1] === "start") from = Number(m[2]);
    else if (from !== undefined) found.push([from, Number(m[2])]), (from = undefined);
  }
  return found;
}

/** Each line's start and end moved into the pause before and after it. */
export function snap(lines, gaps) {
  const order = Object.values(lines).sort((a, b) => a.start - b.start);
  for (let i = 0; i + 1 < order.length; i++) {
    const a = order[i];
    const b = order[i + 1];
    // The pause between them: after the last word of a has begun, ending
    // near where b is said to start (it is never much earlier than that).
    const last = a.words.at(-1)?.start ?? a.start;
    const near = gaps
      .filter(([s, e]) => s > last && e > b.start - 0.6 && e < b.start + 0.3)
      .sort((x, y) => Math.abs(x[1] - b.start) - Math.abs(y[1] - b.start))[0];
    if (!near) {
      console.warn(`No pause found between "${a.words.at(-1)?.word}" and "${b.words[0]?.word}" near ${b.start.toFixed(2)} s`);
      continue;
    }
    a.end = Math.min(a.end, near[0] + 0.03);
    b.start = Math.max(0, near[1] - 0.03);
  }
  return lines;
}

// Run by itself: snap the take on disk.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(fileURLToPath(new URL("..", import.meta.url)), "public/voice");
  const file = join(dir, "film.json");
  const film = JSON.parse(readFileSync(file, "utf8"));
  const before = Object.fromEntries(Object.entries(film.lines).map(([k, v]) => [k, [v.start, v.end]]));
  snap(film.lines, silences(join(dir, "film.mp3")));
  for (const [k, v] of Object.entries(film.lines)) {
    const [s, e] = before[k];
    console.log(`${k.padEnd(10)} ${v.start.toFixed(2)}–${v.end.toFixed(2)} s   (was ${s.toFixed(2)}–${e.toFixed(2)})`);
  }
  writeFileSync(file, JSON.stringify(film, null, 1) + "\n");
}
