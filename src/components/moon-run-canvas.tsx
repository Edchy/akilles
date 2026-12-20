import {
  BlendMode,
  Canvas,
  Picture,
  Skia,
  TileMode,
  vec,
  type SkCanvas,
  type SkImage,
  type SkPaint,
  type SkPicture,
} from "@shopify/react-native-skia";
import { Asset } from "expo-asset";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";

/**
 * The run on a cardio card: a cut-paper figure running an endless trail
 * across the moon, the camera swooping round them — side, behind, front —
 * at stop-motion's twelve frames a second. Ported from the Klay-III study's
 * paper theatre (design/visual-studies/Klay-III/js/papertheatre.js): every
 * piece is a flat paper cut-out that faces the camera, tinted by distance in
 * flat bands; the world is made per stretch of trail from a seeded random,
 * so it never ends and never visibly repeats. The card is the sky: only the
 * planets hang in it. Faded in from the left and the top, like the study.
 */

const SPEED = 5.2;
const TRAIL_HALF = 0.85;
const CELL = 1.3;
const STRIDE = (SPEED * 8) / 12;
const FPS = 12;
const DENSITY = 0.3;
const trailZ = (x: number) => 1.4 * Math.sin(x * 0.045) + 0.5 * Math.sin(x * 0.13 + 1.3);
const rng = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};
const SHOTS = [
  { a: -90, r: 3.7, h: 1.1, hold: 4.2 },
  { a: 180, r: 3.6, h: 1.8, hold: 3.2 },
  { a: 0, r: 4.0, h: 1.0, hold: 3.2 },
];
const SWOOP = 1.6;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const angleLerp = (a: number, b: number, t: number) => a + (((b - a + 540) % 360) - 180) * t;

const PIECES = [0, 1, 2, 3, 4, 7];
const FORE = [5, 6, 4];
const BANDS = [
  { d: 9, c: "#1b2a55" },
  { d: 22, c: "#33477a" },
  { d: 45, c: "#5a6fa0" },
  { d: 1e9, c: "#8396c0" },
];
const SKY = [
  { n: 0, c: "#7fa0d8", size: 16, az: 62, el: 20 },
  { n: 1, c: "#fae6c4", size: 9, az: 318, el: 32 },
  { n: 2, c: "#e8461e", size: 5, az: 160, el: 16 },
  { n: 3, c: "#fae6c4", size: 10, az: 205, el: 38 },
];
const GROUND = "#b4c2da";
const TRAIL = "#dfe6f0";
const PAPER_STRENGTH = 0.5;

const RUN = {
  side: [
    require("../../assets/moon/run-side-0.webp"),
    require("../../assets/moon/run-side-1.webp"),
    require("../../assets/moon/run-side-2.webp"),
    require("../../assets/moon/run-side-3.webp"),
    require("../../assets/moon/run-side-4.webp"),
    require("../../assets/moon/run-side-5.webp"),
    require("../../assets/moon/run-side-6.webp"),
    require("../../assets/moon/run-side-7.webp"),
  ],
  back: [
    require("../../assets/moon/run-back-0.webp"),
    require("../../assets/moon/run-back-1.webp"),
    require("../../assets/moon/run-back-2.webp"),
    require("../../assets/moon/run-back-3.webp"),
    require("../../assets/moon/run-back-4.webp"),
    require("../../assets/moon/run-back-5.webp"),
    require("../../assets/moon/run-back-6.webp"),
    require("../../assets/moon/run-back-7.webp"),
  ],
  front: [
    require("../../assets/moon/run-front-0.webp"),
    require("../../assets/moon/run-front-1.webp"),
    require("../../assets/moon/run-front-2.webp"),
    require("../../assets/moon/run-front-3.webp"),
    require("../../assets/moon/run-front-4.webp"),
    require("../../assets/moon/run-front-5.webp"),
    require("../../assets/moon/run-front-6.webp"),
    require("../../assets/moon/run-front-7.webp"),
  ],
};

const FILES = {
  m: [
    require("../../assets/moon/m-0.webp"),
    require("../../assets/moon/m-1.webp"),
    require("../../assets/moon/m-2.webp"),
    require("../../assets/moon/m-3.webp"),
    require("../../assets/moon/m-4.webp"),
    require("../../assets/moon/m-5.webp"),
    require("../../assets/moon/m-6.webp"),
    require("../../assets/moon/m-7.webp"),
  ],
  sky: [
    require("../../assets/moon/sky-0.webp"),
    require("../../assets/moon/sky-1.webp"),
    require("../../assets/moon/sky-2.webp"),
    require("../../assets/moon/sky-3.webp"),
  ],
  side: RUN.side,
  behind: RUN.back,
  front: RUN.front,
  paper: require("../../assets/moon/paper.webp"),
};

type Kit = {
  m: SkImage[];
  sky: SkImage[];
  side: SkImage[];
  behind: SkImage[];
  front: SkImage[];
  paper: SkImage;
  bands: { d: number; paint: SkPaint }[];
  skyPaints: SkPaint[];
};

let kit: Promise<Kit> | null = null;
async function image(module: number): Promise<SkImage> {
  const asset = Asset.fromModule(module);
  await asset.downloadAsync();
  const data = await Skia.Data.fromURI(asset.localUri ?? asset.uri);
  const made = Skia.Image.MakeImageFromEncoded(data);
  if (!made) throw new Error("moon run: an image would not decode");
  return made;
}
const tinted = (colour: string) => {
  const p = Skia.Paint();
  p.setColorFilter(Skia.ColorFilter.MakeBlend(Skia.Color(colour), BlendMode.SrcIn));
  return p;
};
/** Every piece, loaded once for every card. */
function loadKit(): Promise<Kit> {
  kit ??= (async () => {
    const [m, sky, side, behind, front, paper] = await Promise.all([
      Promise.all(FILES.m.map(image)),
      Promise.all(FILES.sky.map(image)),
      Promise.all(FILES.side.map(image)),
      Promise.all(FILES.behind.map(image)),
      Promise.all(FILES.front.map(image)),
      image(FILES.paper),
    ]);
    return {
      m, sky, side, behind, front, paper,
      bands: BANDS.map((b) => ({ d: b.d, paint: tinted(b.c) })),
      skyPaints: SKY.map((s) => tinted(s.c)),
    };
  })();
  kit.catch(() => (kit = null));
  return kit;
}

type Piece = { kind: "tree" | "fore"; x: number; z: number; s: number; n: number; flip: boolean };
const cells = new Map<number, Piece[]>();
function cell(i: number): Piece[] {
  const kept = cells.get(i);
  if (kept) return kept;
  const r = rng(i * 7919 + 17);
  const out: Piece[] = [];
  const x0 = i * CELL;
  const n = Math.round((4 + r() * 4) * DENSITY + r() * 0.5);
  for (let k = 0; k < n; k++) {
    const side = r() < 0.5 ? -1 : 1;
    const far = Math.pow(r(), 0.7);
    const off = TRAIL_HALF + 0.9 + far * 42;
    if (off < 5 && r() < 0.55) continue;
    const x = x0 + r() * CELL;
    out.push({ kind: "tree", x, z: trailZ(x) + side * off, s: lerp(4.2, 11, r()) * (0.75 + 0.5 * far), n: Math.floor(r() * PIECES.length), flip: r() < 0.5 });
  }
  if (r() < 0.7) {
    const side = r() < 0.5 ? -1 : 1;
    const x = x0 + r() * CELL;
    out.push({ kind: "fore", x, z: trailZ(x) + side * (TRAIL_HALF + 0.2 + r() * 1.6), s: lerp(0.25, 0.7, r()), n: Math.floor(r() * FORE.length), flip: r() < 0.5 });
  }
  if (cells.size > 600) cells.clear();
  cells.set(i, out);
  return out;
}

function rig(t: number) {
  const total = SHOTS.reduce((a, s) => a + s.hold + SWOOP, 0);
  let u = t % total;
  for (let i = 0; i < SHOTS.length; i++) {
    const s = SHOTS[i];
    const n = SHOTS[(i + 1) % SHOTS.length];
    if (u < s.hold) return { a: s.a, r: s.r, h: s.h, lift: 0 };
    u -= s.hold;
    if (u < SWOOP) {
      const e = ease(u / SWOOP);
      return { a: angleLerp(s.a, n.a, e), r: lerp(s.r, n.r, e) + 1.5 * Math.sin(Math.PI * e), h: lerp(s.h, n.h, e), lift: 4.2 * Math.sin(Math.PI * e) };
    }
    u -= SWOOP;
  }
  return { a: SHOTS[0].a, r: SHOTS[0].r, h: SHOTS[0].h, lift: 0 };
}

const plain = Skia.Paint();
const fill = (colour: string) => {
  const p = Skia.Paint();
  p.setColor(Skia.Color(colour));
  return p;
};
const groundPaint = fill(GROUND);
const trailPaint = fill(TRAIL);

function drawImage(g: SkCanvas, img: SkImage, x: number, y: number, w: number, h: number, paint: SkPaint) {
  g.drawImageRect(img, Skia.XYWHRect(0, 0, img.width(), img.height()), Skia.XYWHRect(x, y, w, h), paint);
}

/** The world at time t, in a W × H box. */
function scene(k: Kit, t: number, W: number, H: number): SkPicture {
  const rec = Skia.PictureRecorder();
  const g = rec.beginRecording(Skia.XYWHRect(0, 0, W, H));
  const rx = t * SPEED;
  const rz = trailZ(rx);
  const heading = Math.atan2(trailZ(rx + 1) - rz, 1);
  const shot = rig(t);
  const a = (shot.a * Math.PI) / 180 + heading;
  const cam = { x: rx + shot.r * Math.cos(a), y: shot.h + shot.lift, z: rz + shot.r * Math.sin(a) };
  const look = { x: rx + 0.6 * Math.cos(heading), y: 1.05, z: rz + 0.6 * Math.sin(heading) };
  let f = { x: look.x - cam.x, y: look.y - cam.y, z: look.z - cam.z };
  const fl = Math.hypot(f.x, f.y, f.z);
  f = { x: f.x / fl, y: f.y / fl, z: f.z / fl };
  const rl = Math.hypot(f.z, f.x);
  const rt = { x: f.z / rl, y: 0, z: -f.x / rl };
  const up = { x: f.y * rt.z - f.z * rt.y, y: f.z * rt.x - f.x * rt.z, z: f.x * rt.y - f.y * rt.x };
  const F = H * 1.05;
  const proj = (px: number, py: number, pz: number) => {
    const dx = px - cam.x, dy = py - cam.y, dz = pz - cam.z;
    const zc = dx * f.x + dy * f.y + dz * f.z;
    return { x: W / 2 + (F * (dx * rt.x + dy * rt.y + dz * rt.z)) / zc, y: H / 2 - (F * (dx * up.x + dy * up.y + dz * up.z)) / zc, d: zc };
  };
  const far = (az: number, el: number) => {
    const A = (az * Math.PI) / 180, E = (el * Math.PI) / 180;
    return proj(cam.x + 1e4 * Math.cos(E) * Math.cos(A), cam.y + 1e4 * Math.sin(E), cam.z + 1e4 * Math.cos(E) * Math.sin(A));
  };
  SKY.forEach((it, i) => {
    const q = far(it.az, it.el);
    if (q.d <= 0) return;
    const size = F * Math.tan((it.size * Math.PI) / 180);
    const img = k.sky[it.n];
    const w = size * (img.width() / img.height());
    drawImage(g, img, q.x - w / 2, q.y - size / 2, w, size, k.skyPaints[i]);
  });
  const hz = proj(cam.x + f.x * 1e4, cam.y, cam.z + f.z * 1e4).y;
  g.drawRect(Skia.XYWHRect(0, Math.max(0, hz), W, H), groundPaint);
  const trail = Skia.Path.Make();
  for (let x = rx - 70; x < rx + 160; x += 1) {
    const z0 = trailZ(x), z1 = trailZ(x + 1);
    const p = [proj(x, 0, z0 - TRAIL_HALF), proj(x + 1, 0, z1 - TRAIL_HALF), proj(x + 1, 0, z1 + TRAIL_HALF), proj(x, 0, z0 + TRAIL_HALF)];
    if (p.some((q) => q.d < 0.3)) continue;
    trail.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < 4; i++) trail.lineTo(p[i].x, p[i].y);
    trail.close();
  }
  g.drawPath(trail, trailPaint);

  type Standing = (Piece | { kind: "runner"; x: number; z: number; s: number }) & { p?: ReturnType<typeof proj> };
  const items: Standing[] = [];
  const lo = Math.floor((rx - 60) / CELL), hi = Math.floor((rx + 150) / CELL);
  for (let i = lo; i <= hi; i++) for (const it of cell(i)) items.push({ ...it });
  items.push({ kind: "runner", x: rx, z: rz, s: 1.85 });
  for (const it of items) it.p = proj(it.x, 0, it.z);
  items.sort((A, B) => B.p!.d - A.p!.d);
  for (const it of items) {
    const p = it.p!;
    if (p.d < 0.6) continue;
    const h = (F * it.s) / p.d;
    if (h < 1.5 || h > H * 3.2) continue;
    if (it.kind === "runner") {
      const rel = (((shot.a % 360) + 540) % 360) - 180;
      const view = Math.abs(rel) < 50 ? "front" : Math.abs(rel) > 130 ? "behind" : "side";
      const set = k[view];
      const img = set[Math.floor((rx / STRIDE) * set.length) % set.length];
      const w = h * (img.width() / img.height());
      g.save();
      g.translate(p.x, p.y);
      if (view === "side" && rel > 0) g.scale(-1, 1);
      drawImage(g, img, -w / 2, -h, w, h, plain);
      g.restore();
      continue;
    }
    const band = k.bands.find((b) => p.d < b.d) ?? k.bands[k.bands.length - 1];
    const img = k.m[it.kind === "tree" ? PIECES[it.n] : FORE[it.n]];
    const w = h * (img.width() / img.height());
    if (p.x + w < -40 || p.x - w > W + 40) continue;
    g.save();
    g.translate(p.x, p.y);
    if (it.flip) g.scale(-1, 1);
    drawImage(g, img, -w / 2, -h, w, h, band.paint);
    g.restore();
  }
  return rec.finishRecordingAsPicture();
}

/** The scene, with the paper's fibre multiplied over its cut-outs (not the open sky) and faded in from the left and the top. */
function frame(k: Kit, t: number, W: number, H: number): SkPicture {
  const world = scene(k, t, W, H);
  const rec = Skia.PictureRecorder();
  const g = rec.beginRecording(Skia.XYWHRect(0, 0, W, H));
  const bounds = Skia.XYWHRect(0, 0, W, H);
  g.saveLayer(plain, bounds);
  g.drawPicture(world);
  const multiply = Skia.Paint();
  multiply.setBlendMode(BlendMode.Multiply);
  multiply.setAlphaf(PAPER_STRENGTH);
  g.saveLayer(multiply, bounds);
  const s = Math.max(W, H);
  drawImage(g, k.paper, (W - s) / 2, (H - s) / 2, s, s, plain);
  const only = Skia.Paint();
  only.setBlendMode(BlendMode.DstIn);
  g.saveLayer(only, bounds);
  g.drawPicture(world);
  g.restore();
  g.restore();
  // The fades: kept where the gradients are opaque.
  const left = Skia.Paint();
  left.setBlendMode(BlendMode.DstIn);
  left.setShader(Skia.Shader.MakeLinearGradient(vec(0, 0), vec(W * 0.22, 0), [Skia.Color("transparent"), Skia.Color("black")], null, TileMode.Clamp));
  g.drawRect(bounds, left);
  const top = Skia.Paint();
  top.setBlendMode(BlendMode.DstIn);
  top.setShader(Skia.Shader.MakeLinearGradient(vec(0, 0), vec(0, H * 0.1), [Skia.Color("transparent"), Skia.Color("black")], null, TileMode.Clamp));
  g.drawRect(bounds, top);
  g.restore();
  return rec.finishRecordingAsPicture();
}

/**
 * Running while `playing`; otherwise one frame, held. The time carries on
 * from where it stopped, so a card brought back keeps its place on the trail.
 */
export default function MoonRunCanvas({ playing, still = 0.55 }: { playing: boolean; still?: number }) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [loaded, setLoaded] = useState<Kit | null>(null);
  const [picture, setPicture] = useState<SkPicture | null>(null);
  const t = useRef(0.3);

  useEffect(() => {
    let live = true;
    loadKit().then((k) => live && setLoaded(k), () => {});
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded || !size || size.w < 2 || size.h < 2) return;
    if (!playing) {
      setPicture(frame(loaded, still, size.w, size.h));
      return;
    }
    const tick = () => {
      t.current += 1 / FPS;
      setPicture(frame(loaded, Math.floor(t.current * FPS) / FPS, size.w, size.h));
    };
    tick();
    const id = setInterval(tick, 1000 / FPS);
    return () => clearInterval(id);
  }, [loaded, size, playing, still]);

  return (
    <View
      pointerEvents="none"
      style={{ flex: 1 }}
      onLayout={(e) => setSize({ w: Math.round(e.nativeEvent.layout.width), h: Math.round(e.nativeEvent.layout.height) })}
    >
      {size && picture ? (
        <Canvas style={{ width: size.w, height: size.h }}>
          <Picture picture={picture} />
        </Canvas>
      ) : null}
    </View>
  );
}
