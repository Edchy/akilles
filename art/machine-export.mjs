// Puts the cardio machines on their cards' tops.
//
//   node art/machine-export.mjs
//
// Takes each grey clay machine (art/clay/machine-<id>.png, made by
// `node art/clay.mjs machine <id>`), cuts it from its white ground, and
// redraws it in shades of the cardio card's colour, the way the dumbbell and
// the kettlebell are drawn in shades of theirs (`ironOf` in gear-art.tsx):
// assets/machines/<id>.webp. Run again if the cardio colour changes.

import { mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(process.env.SHARP_FROM ? join(process.env.SHARP_FROM, "x.js") : import.meta.url)("sharp");
const root = join(here, "..");
const theme = readFileSync(join(root, "src", "constants", "theme.ts"), "utf8");
const hex = (name) => theme.match(new RegExp(`const ${name} = "(#[0-9A-Fa-f]{6})"`))[1];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
// The gear's shade on a card top (`cardArt`: the colour, 55% to ink), then its darks and lights.
const art = mix(rgb(hex("MINT")), rgb(hex("BLACK_INK")), 0.55);
const dark = mix(art, [0, 0, 0], 0.36);
const light = mix(art, [255, 255, 255], 0.34);
const ramp = (t) => (t < 0.5 ? mix(dark, art, t * 2) : mix(art, light, (t - 0.5) * 2));
const step = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));

const out = join(root, "assets", "machines");
mkdirSync(out, { recursive: true });
for (const id of ["treadmill", "row", "ski_erg", "bike", "assault_bike", "stair", "elliptical"]) {
  const { data, info } = await sharp(join(here, "clay", `machine-${id}.png`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, o = 0; i < data.length; i += 3, o += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    // How far from the white ground: nothing at it, a soft shadow near it, the machine beyond.
    const off = 1 - Math.min(r, g, b) / 250;
    const solid = step(0.15, 0.22, off);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const c = mix(dark, ramp(step(0.14, 0.8, lum)), solid);
    px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2];
    px[o + 3] = 255 * Math.max(solid, step(0.03, 0.15, off) * 0.5);
  }
  await sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 1 })
    .resize({ height: 640, withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(join(out, `${id}.webp`));
  // Its width goes in MACHINES in src/components/cardio-art.tsx.
  console.log(id, (await sharp(join(out, `${id}.webp`)).metadata()).width);
}
