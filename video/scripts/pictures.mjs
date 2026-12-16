// The clay pictures the film uses, art/clay/<id>-<n>.png → public/clay/<id>-<n>.jpg:
// every clay shot in src/script.ts, each pose it has (scenes from
// art/clay/scenes.json, lifts from art/clay/lifts.json).
//
//   npm run pictures

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { SCENES as FILM } from "../src/script.ts";
import { CHAPTERS } from "../src/chapters.ts";

// The intro film's scenes and every chapter's.
const SCENES = [...FILM, ...Object.values(CHAPTERS).flat()];

const art = new URL("../../art/clay/", import.meta.url).pathname;
const out = new URL("../public/clay/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const ids = new Set(SCENES.flatMap((s) => s.shots.flatMap((shot) => (shot.kind === "clay" ? [shot.id] : []))));
for (const id of ids) {
  for (let n = 0; existsSync(`${art}${id}-${n}.png`); n++) {
    const run = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", `${art}${id}-${n}.png`, "-vf", "scale=1800:-2", "-q:v", "2", `${out}${id}-${n}.jpg`]);
    if (run.status !== 0) throw new Error(`${id} ${n}: ${run.stderr}`);
  }
  if (!existsSync(`${art}${id}-0.png`)) console.log(`not made yet: ${id}`);
}
console.log("done");
