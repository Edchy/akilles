/**
 * A trial (21 Dec 2026): a card torn off a carton by hand (see `TornCard`).
 * This is the tear itself, as outlines.
 *
 * A real tear is uneven at every size at once: it wanders slowly along the
 * side, wobbles as it goes, frays finely, and here and there a flap comes
 * away. The pale ply under the print shows where the top layer tore further
 * in than the board, wide in places and not at all in others. An even
 * zigzag with an even pale line round it reads as drawn on.
 */
const TORN = { step: 2, deepest: 9, rimDeepest: 12 };

const hash = (n: number, k: number) => {
  let h = (Math.imul(n, 374761393) + Math.imul(k, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Smooth random, 0 to 1, the same every time for the same `x` and `k`. */
const noise = (x: number, k: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i, k) * (1 - u) + hash(i + 1, k) * u;
};
const about = (x: number, k: number) => (noise(x, k) - 0.5) * 2;

/**
 * The tear of one card, for a card `width` by `height`:
 * - `shape`: what is left of the card;
 * - `rim`: the pale ply showing along its edge;
 * - `page`: everything torn away, for where the card can't be cut and the
 *   page's colour is painted over it instead.
 */
export function tornPaths(width: number, height: number, seed: number) {
  const own = seed * 16 + 19;
  const corners = [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
  ];
  const outer: string[] = [];
  const inner: string[] = [];
  let along = 0;
  corners.forEach(([x0, y0], side) => {
    // Every card tears the same along the top: the cards of a deck share
    // their top edge, and one torn deeper there would show the next card's
    // colour through its bites.
    const k = side === 0 ? 3 : own;
    const [x1, y1] = corners[(side + 1) % 4];
    const length = Math.hypot(x1 - x0, y1 - y0);
    // Into the card, from this side.
    const nx = -(y1 - y0) / length;
    const ny = (x1 - x0) / length;
    const steps = Math.round(length / TORN.step);
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const s = along + length * t;
      const flap = Math.max(0, noise(s / 60, k + 3) - 0.78) * 20;
      const cut = Math.min(
        TORN.deepest,
        Math.max(0.3, 4 + 3.5 * about(s / 90, k) + 1.6 * about(s / 22, k + 1) + 0.7 * about(s / 4, k + 2) + flap),
      );
      const ply = Math.min(TORN.rimDeepest - cut, Math.max(0, 10 * (noise(s / 70, k + 4) - 0.45) + 0.8 * about(s / 5, k + 5)));
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      outer.push(`${(x + nx * cut).toFixed(1)} ${(y + ny * cut).toFixed(1)}`);
      inner.push(`${(x + nx * (cut + ply)).toFixed(1)} ${(y + ny * (cut + ply)).toFixed(1)}`);
    }
    along += length;
  });
  const shape = `M${outer.join("L")}Z`;
  return { shape, rim: `${shape}M${inner.join("L")}Z`, page: `M0 0H${width}V${height}H0Z${shape}` };
}
