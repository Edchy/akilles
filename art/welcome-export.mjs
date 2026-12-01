// Puts the welcome page's picture of everyone (art/clay/together-<n>.png) into the app.
//
//   node art/welcome-export.mjs [n]
//
// Writes two pictures the same size, laid one on the other on the welcome page
// with the name between them, so the letters weave through the group:
//
//   assets/clay/together.webp        everyone, on the page's own colour
//   assets/clay/together-front.webp  only the heads that stand in front of the
//                                    name, cut out, see-through elsewhere
//
// The picture's backdrop is drawn a shade darker than the page, so it is lifted
// to the page's own colour (CLAY_LOOK.page) and the picture sits on the page with
// no box round it. It is trimmed to the figures, with room left above them for
// the name.

import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(import.meta.url)("sharp");
const PAGE = "#EEF0F4";
const n = Number(process.argv[2] ?? 1);
const from = join(here, "clay", `together-${n}.png`);
const to = (name) => join(here, "..", "assets", "clay", name);

/**
 * Who stands in front of the name, per picture: bands across the drawn
 * picture (x from, x to, in its own pixels), above `y`. Only figures inside a
 * band are cut out; the backdrop never is, so a band can be generous.
 */
const FRONT = {
  1: { bands: [[430, 700], [790, 1020], [1040, 1290]], y: 330 },
};
/** Room kept above the figures for the name, in the drawn picture's pixels. */
const ROOM = 230;
const SIDE = 16;

const { data, info } = await sharp(from).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const at = (x, y) => [0, 1, 2].map((c) => data[(y * width + x) * 3 + c]);
// The backdrop: the average of the four corners.
const corners = [at(4, 4), at(width - 5, 4), at(4, height - 5), at(width - 5, height - 5)];
const back = [0, 1, 2].map((c) => corners.reduce((sum, p) => sum + p[c], 0) / 4);
const page = [1, 3, 5].map((i) => parseInt(PAGE.slice(i, i + 2), 16));

// Each pixel is moved toward the page's colour by how much it looks like the
// backdrop: the backdrop all the way, its soft shadows partly, the figures not
// at all. How much it is a figure is kept, for the cut-out.
const figure = new Float32Array(width * height);
for (let p = 0, i = 0; i < data.length; p++, i += 3) {
  const d = Math.hypot(data[i] - back[0], data[i + 1] - back[1], data[i + 2] - back[2]);
  const w = Math.max(0, Math.min(1, 1 - (d - 6) / 30));
  figure[p] = 1 - w;
  for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, Math.round(data[i + c] + w * (page[c] - back[c])));
}

const front = FRONT[n] ?? { bands: [], y: 0 };
const cut = Buffer.alloc(width * height * 4);
for (let y = 0; y < height; y++)
  for (let x = 0; x < width; x++) {
    const p = y * width + x;
    const inFront = y < front.y && front.bands.some(([a, b]) => x >= a && x < b);
    for (let c = 0; c < 3; c++) cut[p * 4 + c] = data[p * 3 + c];
    cut[p * 4 + 3] = inFront ? Math.round(255 * Math.min(1, figure[p] * 1.6)) : 0;
  }

// Trimmed to the figures and their shadow; then room above for the name.
const lifted = sharp(data, { raw: { width, height, channels: 3 } });
const { info: trim } = await lifted.clone().trim({ background: PAGE, threshold: 6 }).toBuffer({ resolveWithObject: true });
const box = { left: -trim.trimOffsetLeft, top: -trim.trimOffsetTop, width: trim.width, height: trim.height };
const pad = { top: ROOM, bottom: SIDE, left: SIDE, right: SIDE };
const out = 960;

const flat = await sharp(await lifted.clone().extract(box).png().toBuffer()).extend({ ...pad, background: PAGE }).png().toBuffer();
await sharp(flat).resize({ width: out }).webp({ quality: 80 }).toFile(to("together.webp"));
const cutOut = await sharp(cut, { raw: { width, height, channels: 4 } }).extract(box).png().toBuffer();
const cutPadded = await sharp(cutOut).extend({ ...pad, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
await sharp(cutPadded).resize({ width: out }).webp({ quality: 85, alphaQuality: 100 }).toFile(to("together-front.webp"));

// Where the drawn picture's pixels land in the exported one, as a share of its width.
const W = box.width + 2 * SIDE;
const H = box.height + ROOM + SIDE;
const place = (x, y) => [((x - box.left + SIDE) / W).toFixed(3), ((y - box.top + ROOM) / W).toFixed(3)];
console.log(`together-${n}: ${W}×${H} (height ${(H / W).toFixed(3)} of width); drawn (0,0) at ${place(0, 0)}, (0,330) at ${place(0, 330)}`);
