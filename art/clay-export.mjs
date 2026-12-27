// Puts the approved clay pictures — stretches and lifts — into the app.
//
//   node art/clay-export.mjs
//
// Export lift sources and register the already-sized Klay frames in classic.json.
// --catalog-only rebuilds the registry without rewriting or pruning artwork.
// The experimental photo set stays outside the app bundle.
// Don't edit clay.ts by hand: change the JSON and run this again.
//
// The pictures are WebP (about half a jpg's size, 23 November 2026), made with
// sharp: `npm i -D sharp` once, or point SHARP_FROM at a folder that has it.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
let sharp;
try {
  sharp = createRequire(process.env.SHARP_FROM ? join(process.env.SHARP_FROM, "x.js") : import.meta.url)("sharp");
} catch {
  throw new Error("clay-export needs sharp to write WebP: run `npm i -D sharp` (or set SHARP_FROM)");
}
/** 960 wide is sharp on a phone at full width; quality 80 keeps one about 15 KB. */
const webp = (from, to) => sharp(from).resize({ width: 960 }).webp({ quality: 80 }).toFile(to);
const root = join(here, "..");
const out = join(root, "assets", "clay");
mkdirSync(out, { recursive: true });
const catalogOnly = process.argv.includes("--catalog-only");
const spec = JSON.parse(readFileSync(join(here, "clay", "classic.json"), "utf8"));
const expansion = JSON.parse(readFileSync(join(here, "clay", "expansion.json"), "utf8"));
for (const [id, entry] of Object.entries(expansion)) {
  if (Object.hasOwn(spec, id)) throw Error(`${id} already has classic artwork`);
  spec[id] = entry;
}
const lifts = JSON.parse(readFileSync(join(here, "clay", "lifts.json"), "utf8"));
for (const [id, l] of Object.entries(lifts)) {
  if (Object.hasOwn(expansion, id)) throw Error(`${id} already has expansion artwork`);
  // A hold (a dead hang, a plank) is one picture; a rep is two, with its effort one way.
  if (l.single === undefined && !["to0", "to1"].includes(l.effort)) throw new Error(`${id}: lifts.json needs "effort": "to0" or "to1"`);
  spec[id] = { ...l, breath: "steady", lift: true };
}

// Approved sheets are already split into runtime WebPs. Apply these per ID
// after resolving aliases so a redraw never changes an unrelated shared lift.
const approved = JSON.parse(readFileSync(join(here, "clay", "approved.json"), "utf8"));
for (const id of Object.keys(approved)) if (!spec[id]) throw Error("Unknown redraw " + id);
const entries = [];
const required = new Set();
/** The strips made this run, by the two pictures in them: movements that share pictures share the strip. */
const strips = new Map();
mkdirSync(join(out, "pairs"), { recursive: true });
/** Two different pictures of one size, as one file: where it is, and one picture's width over its height. */
const stripOf = async (files) => {
  if (files.length !== 2 || files[0] === files[1]) return null;
  const key = files.join("|");
  if (strips.has(key)) return strips.get(key);
  const [a, b] = files.map((f) => join(out, f));
  if (!existsSync(a) || !existsSync(b)) return null;
  const [ma, mb] = await Promise.all([sharp(a).metadata(), sharp(b).metadata()]);
  let made = null;
  if (ma.width === mb.width && ma.height === mb.height) {
    const name = `pairs/${files.map((f) => f.replace(/\//g, "-").replace(/\.webp$/, "")).join("__")}.webp`;
    const to = join(out, name);
    const newest = Math.max(statSync(a).mtimeMs, statSync(b).mtimeMs);
    if (!existsSync(to) || statSync(to).mtimeMs < newest) {
      await sharp({ create: { width: ma.width * 2, height: ma.height, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 0 } } })
        .composite([{ input: a, left: 0, top: 0 }, { input: b, left: ma.width, top: 0 }])
        .webp({ quality: 84, alphaQuality: 90, effort: 5 })
        .toFile(to);
    }
    stripped.add(name);
    made = { file: name, ratio: Math.round((ma.width / ma.height) * 10000) / 10000 };
  }
  strips.set(key, made);
  return made;
};
const stripped = new Set();
/** Every picture this run puts in the app: anything else in assets/clay is left over. */
const written = new Set();
// A picture set aside for a redraw keeps showing from art/clay/standin/ until the new one is made.
const png = (name) => {
  const made = join(here, "clay", `${name}.png`);
  const standin = join(here, "clay", "standin", `${name}.png`);
  return existsSync(made) || !existsSync(standin) ? made : standin;
};

for (const [id, s0] of Object.entries(spec)) {
  // Shared artwork stays shared when the catalogue is exported again.
  const artId = s0.artAlias ?? id;
  let s = spec[artId];
  if (!s) throw new Error(`${id}: unknown artAlias ${artId}`);
  if (approved[id]) s = { ...s, ...approved[id], lift: false };
  let files = s.frames;
  if (s.lift) {
    const who = s.cast ? `@${s.cast}` : "";
    const poses = s.sequence ?? (s.single === undefined ? s.frames.map((_, n) => n) : [s.single]);
    if (s.sequence) s = { ...s, restFrame: s.restFrame ?? 0 };
    const names = poses.map(n => `${artId}${who}-${n}`);
    files = names.map(name => `${name.replace(/@[a-z]+/, "")}.webp`);
    if (!catalogOnly) {
      if (!names.every(name => existsSync(png(name)))) {
        throw new Error(`${id}: missing lift source. Use --catalog-only to reuse existing WebPs.`);
      }
      for (const [i, file] of files.entries()) {
        if (!written.has(file)) await webp(png(names[i]), join(out, file));
        written.add(file);
      }
    }
  }
  for (const file of files) required.add(file);
  // Two pictures of one size go into the app as one file, side by side (27
  // December 2026): an update may carry 1,000 files and the app had 1,087,
  // two to a movement. The two stay in assets/clay as what this is made from;
  // nothing requires them, so they are not in the app.
  const strip = await stripOf(files);
  const frames = (strip ? [strip.file, strip.file] : files).map((f) => `require("../../assets/clay/${f}")`).join(", ");
  const stripNote = strip ? `, strip: ${strip.ratio}` : "";
  const breath = s.breath === "steady" ? '"steady"' : `{ to1: "${s.breath.to1}", to0: "${s.breath.to0}" }`;
  const effort = s.effort ? `, effort: "${s.effort}"` : "";
  const halves = s.halves ? ", halves: true" : "";
  const restFrame = s.restFrame === undefined ? "" : `, restFrame: ${s.restFrame}`;
  const playback = s.playback ? `, playback: "${s.playback}"` : "";
  const transparent = s.transparent ? ", transparent: true" : "";
  const transition = s.transitionMs ? `, transitionMs: ${s.transitionMs}` : "";
  entries.push(`  ${id}: { frames: [${frames}], breath: ${breath}${effort}${halves}${restFrame}${playback}${transparent}${transition}${stripNote} },`);
}

// The film's scenes (art/clay/scenes.json) aren't the app's: video/ copies its own
// (npm run pictures there). The intro plays the film, so no scene is exported here.
const scenes = JSON.parse(readFileSync(join(here, "clay", "scenes.json"), "utf8"));

for (const file of required) {
  if (!existsSync(join(out, file))) throw new Error(`Missing Klay picture: ${file}`);
}
writeFileSync(
  join(root, "src", "data", "clay.ts"),
  `/**
 * The clay figure's pictures of each stretch and lift (see art/clay.mjs), from
 * art/clay/{classic,expansion,lifts}.json by art/clay-export.mjs. Don't edit by
 * hand: change the JSON and run that.
 *
 * A stretch shown in two pictures flips from the first to the second on
 * \`breath.to1\` and back on \`breath.to0\`. Holds can cue breathing without
 * changing the picture. A movement with no set breath is "steady".
 *
 * A lift is two pictures, start and other end, moving at lifting pace: the
 * way to \`effort\` (to the second picture, or back to the first) is the lift.
 *
 * A stretch with \`halves\` is two ways of doing it, one after the other: the
 * first picture, still, for the first half of each side, then the second.
 */

import type { ImageSourcePropType } from "react-native";

export type Breath = "inhale" | "exhale";

export type ClayStretch = {
  frames: ImageSourcePropType[];
  /**
   * Both pictures are one file, side by side, and \`frames\` names it twice:
   * this is one picture's width over its height, to show one half of it.
   */
  strip?: number;
  /** Cutouts need no white backing or edge fade. */
  transparent?: boolean;
  /** Time on each intermediate pose between the two ends. */
  transitionMs?: number;
  /** Static pose for a sequence, including Reduce Motion. */
  restFrame?: number;
  /** Forward sequences restart after landing rather than playing backward. */
  playback?: "forward";
  breath: { to1: Breath; to0: Breath } | "steady";
  /** A lift: which way between the pictures is the effort. */
  effort?: "to0" | "to1";
  /** Two ways of doing it, each held still for half of each side. */
  halves?: boolean;
};

export const CLAY: Record<string, ClayStretch> = {
${entries.join("\n")}
};
`,
);
// Pictures nothing uses any more (a hold that now breathes, say) leave the app.
// Only pictures of a stretch, lift or scene this script knows: anything else in
// assets/clay was put there by hand (gym_ready.jpg) and stays.
// (The jpgs of before 23 November 2026 go this way too, now that each is a .webp.)
const ours = (f) => Object.keys(lifts).concat(Object.keys(scenes)).some((id) => f === `${id}.jpg` || f.startsWith(`${id}-`));
if (!catalogOnly) for (const f of readdirSync(out))
  if (/\.(jpg|webp)$/.test(f) && !required.has(f) && ours(f)) rmSync(join(out, f));
// A strip nothing is made into any more goes.
for (const f of readdirSync(join(out, "pairs"))) if (!stripped.has(`pairs/${f}`)) rmSync(join(out, "pairs", f));
console.log(`wrote ${entries.length} stretches and lifts, ${stripped.size} of them as one file for two pictures`);
