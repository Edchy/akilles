import { createContext, useContext, useMemo } from "react";
import { View } from "react-native";
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Mask, Path, Rect, Stop, Text } from "react-native-svg";

import { fonts, mix } from "@/constants/theme";
import type { Exercise } from "@/data/exercises";
import { needsOf } from "@/data/kit";
import { gearOf } from "@/components/gear-icon";

/**
 * The gear on a lift card, after the Klay-III study (screens.js `gearArt`,
 * equipment.html): large, low and right, cut by the coloured top's edges.
 * Every piece is drawn, in shades of the card's colour with the light from
 * the top left, so it covers the print behind it; the weights carry theirs
 * cast on them in kg and lb as on real iron. It carries the card's weight:
 * the barbell loaded plate by plate, the pin in the weight stack at the
 * matching plate. Bodyweight is a bathroom scale that reads YOU. Five
 * categories and a few specials (see `gearModel`); every machine and cable
 * shares the one weight stack.
 */

export type GearModel =
  | "dumbbells" | "kettlebell" | "barbell" | "weight_stack" | "bw_plate"
  | "ez_bar" | "trap_bar" | "pullup_bar" | "parallel_bars" | "suspension"
  | "stability_ball" | "slam_ball" | "plyo_box" | "ab_wheel";

/** Stations whose kit says only "gym", by what they are (coverage.py's GYM). */
const STATION: Record<string, GearModel> = {
  dips: "parallel_bars",
  tbar_row: "barbell",
  back_ext: "bw_plate",
  nordic_curl: "bw_plate",
  trap_bar_deadlift: "trap_bar",
  preacher_curl: "ez_bar",
  box_jump: "plyo_box",
  decline_situp: "bw_plate",
  captains_chair: "bw_plate",
  balance_pistol: "bw_plate",
};
const SPECIALS: [string, GearModel][] = [
  ["pullup_bar", "pullup_bar"],
  ["slam_ball", "slam_ball"],
  ["stability_ball", "stability_ball"],
  ["suspension_trainer", "suspension"],
  ["ab_wheel", "ab_wheel"],
];

/** Which model a lift is shown with. A weight below zero is help from the assist machine: the stack. */
export function gearModel(exercise: Pick<Exercise, "id"> & Partial<Pick<Exercise, "equipment" | "bodyweight">>, weight = 0): GearModel {
  if (weight < 0) return "weight_stack";
  const station = STATION[exercise.id];
  if (station) return station;
  const g = gearOf(exercise);
  if (g === "barbell") return exercise.id === "ez_bar_curl" ? "ez_bar" : "barbell";
  if (g === "dumbbells" || g === "kettlebell") return g;
  if (g === "cable" || g === "machine") return "weight_stack";
  const needs: string[] = needsOf(exercise);
  return SPECIALS.find(([need]) => needs.includes(need))?.[1] ?? "bw_plate";
}

/**
 * The bars, drawn: a straight bar seen from beyond its right end, in the
 * bar's own pixels. `bar` its weight; `leftIn`, `sleeveIn` where its sleeves
 * start; `full` how many pixels a 450 mm plate is across.
 */
const BARS = {
  barbell: { bar: 20, w: 640, h: 240, cy: 120, leftIn: 136, sleeveIn: 503, end: 615, full: 230 },
  ez_bar: { bar: 10, w: 640, h: 240, cy: 120, leftIn: 136, sleeveIn: 503, end: 600, full: 230 },
  trap_bar: { bar: 25, w: 640, h: 240, cy: 120, leftIn: 136, sleeveIn: 503, end: 615, full: 230 },
} as const;
type Bar = (typeof BARS)[keyof typeof BARS];
/** The bar's parts' radii, in its pixels: the shaft, the collar, the sleeve. */
const BAR_R = { shaft: 8.5, collar: 17, sleeve: 14, collarW: 18 };

/**
 * The plates: each its true size, iron plates' diameters and thicknesses in
 * millimetres (a 20 is 450 across), and what is cast on them, kg and lb, as
 * on real ones. 20s first, as a gym loads them: 60 kg is a 20 each side.
 */
const PLATES = [
  { w: 20, mm: 450, t: 45, lb: "44" },
  { w: 15, mm: 400, t: 40, lb: "33" },
  { w: 10, mm: 330, t: 34, lb: "22" },
  { w: 5, mm: 230, t: 27, lb: "11" },
  { w: 2.5, mm: 190, t: 22, lb: "5.5" },
  { w: 1.25, mm: 160, t: 18, lb: "2.75" },
] as const;
type Plate = (typeof PLATES)[number];
/** How round a face looks from where the gear is seen: its width against its height. */
const FACE_RATIO = 0.42;

function loadSide(kg: number, bar: Bar) {
  let side = Math.max(0, (kg - bar.bar) / 2);
  const out: Plate[] = [];
  for (const p of PLATES) while (side >= p.w - 1e-6) { out.push(p); side -= p.w; }
  return out;
}

/** Heavier gear is drawn bigger, on a log curve between a floor and a cap; and from where it grows (its foot). */
const HEFT: Partial<Record<GearModel, { from: number; to: number; least: number; most: number; ox: number; oy: number }>> = {
  kettlebell: { from: 4, to: 48, least: 0.78, most: 1.12, ox: 0.5, oy: 0.95 },
};

/**
 * Where it stands on the card, in the study's card points (a 393-point
 * phone): big, low and to the right, running off the coloured top's foot
 * and its right edge, which cut it — part of the background, not a picture
 * on it. `fade`: across its box, where it starts to show and where it shows
 * whole, so what runs left (a bar, a handle) is gone before the weight.
 */
type Place = { w: number; h: number; right: number; bottom: number; fade?: [number, number] };
const BAR_PLACE: Place = { w: 620, h: 232, right: -32, bottom: -68, fade: [0.5, 0.68] };
const PLACE: Record<GearModel, Place> = {
  barbell: BAR_PLACE,
  ez_bar: BAR_PLACE,
  trap_bar: BAR_PLACE,
  dumbbells: { w: 500, h: 250, right: -96, bottom: -96, fade: [0.3, 0.46] },
  kettlebell: { w: 176, h: 200, right: -14, bottom: -30 },
  bw_plate: { w: 264, h: 176, right: -30, bottom: -28 },
  weight_stack: { w: 176, h: 352, right: -8, bottom: -96 },
  pullup_bar: { w: 220, h: 249, right: -20, bottom: -104 },
  parallel_bars: { w: 286, h: 206, right: -40, bottom: -46 },
  suspension: { w: 190, h: 292, right: -8, bottom: -50 },
  stability_ball: { w: 236, h: 236, right: -46, bottom: -76 },
  slam_ball: { w: 210, h: 210, right: -30, bottom: -60 },
  plyo_box: { w: 258, h: 210, right: -26, bottom: -48 },
  ab_wheel: { w: 272, h: 192, right: -30, bottom: -42 },
};
const fmt = (n: number) => String(Math.round(n * 100) / 100);
const pounds = (kg: number) => {
  const lb = kg * 2.2046;
  return lb >= 10 ? String(Math.round(lb)) : fmt(Math.round(lb * 2) / 2);
};

/**
 * The iron's shades, from the card's colour: a little lighter where light
 * falls, a little darker in shadow, never far from it — the gear is part of
 * the card, faint.
 */
type Iron = { face: string; hub: string; recessTop: string; recessBottom: string; edgeTop: string; edgeBottom: string; back: string; line: string; cast: string; shine: string; deep: string };
function ironOf(color: string): Iron {
  const light = (a: number) => mix(color, "#FFFFFF", a);
  const dark = (a: number) => mix(color, "#000000", a);
  return {
    face: light(0.12),
    hub: light(0.2),
    recessTop: light(0.07),
    recessBottom: dark(0.05),
    edgeTop: dark(0.02),
    edgeBottom: dark(0.2),
    back: dark(0.14),
    line: dark(0.26),
    cast: dark(0.3),
    shine: light(0.3),
    deep: dark(0.55),
  };
}
const IronContext = createContext<Iron>(ironOf("#C9C9C9"));

/** The shades every drawn piece uses, by id: a cylinder's, a plate's edge and its recess. */
function Shades({ id }: { id: string }) {
  const iron = useContext(IronContext);
  return (
    <Defs>
      <LinearGradient id={`${id}e`} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={iron.edgeTop} />
        <Stop offset="1" stopColor={iron.edgeBottom} />
      </LinearGradient>
      <LinearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={iron.recessTop} />
        <Stop offset="1" stopColor={iron.recessBottom} />
      </LinearGradient>
      <LinearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={iron.face} />
        <Stop offset="0.3" stopColor={iron.shine} />
        <Stop offset="0.6" stopColor={iron.face} />
        <Stop offset="1" stopColor={iron.edgeBottom} />
      </LinearGradient>
    </Defs>
  );
}

/**
 * A round bar from x0 to x1, seen from beyond its right end: its left end
 * round (where it leaves a face) or square, its right end's face shown.
 */
function Rod({ x0, x1, cy, r, id, round = false, end = false }: { x0: number; x1: number; cy: number; r: number; id: string; round?: boolean; end?: boolean }) {
  const iron = useContext(IronContext);
  const k = FACE_RATIO;
  const d = round
    ? `M ${x0} ${cy - r} A ${k * r} ${r} 0 0 0 ${x0} ${cy + r} L ${x1} ${cy + r} L ${x1} ${cy - r} Z`
    : `M ${x0} ${cy - r} L ${x0} ${cy + r} L ${x1} ${cy + r} L ${x1} ${cy - r} Z`;
  return (
    <G>
      <Path d={d} fill={`url(#${id}c)`} />
      {end ? <Ellipse cx={x1} cy={cy} rx={k * r} ry={r} fill={iron.face} stroke={iron.line} strokeOpacity={0.4} strokeWidth={r * 0.08} /> : null}
    </G>
  );
}

function BarArt({ kg, bar, id }: { kg: number; bar: Bar; id: string }) {
  const { cy, full } = bar;
  const mm = full / 450;
  // Plates stand face to face from the collar out, as on a real bar; the bar
  // is seen from beyond its right end, so each shows its right face. The
  // left sleeve's are not drawn: that end fades out before them.
  let x: number = bar.sleeveIn;
  const loaded = loadSide(kg, bar).map((p) => {
    const t = p.t * mm;
    x += t;
    return { p, R: (p.mm / 2) * mm, t, x };
  });
  const out = loaded.length ? loaded[loaded.length - 1].x : bar.sleeveIn;
  return (
    <G>
      <Shades id={id} />
      <Rod x0={0} x1={bar.sleeveIn - BAR_R.collarW} cy={cy} r={BAR_R.shaft} id={id} />
      <Rod x0={bar.sleeveIn - BAR_R.collarW} x1={bar.sleeveIn} cy={cy} r={BAR_R.collar} id={id} end />
      {loaded.map((r, i) => (
        <Disc key={i} face={r.x} R={r.R} t={r.t} cy={cy} id={id} hole={BAR_R.sleeve} cast={{ top: `${fmt(r.p.w)} KG`, bottom: `${r.p.lb} LB` }} />
      ))}
      {/* The sleeve past the outer plate, coming out of its face. */}
      <Rod x0={out} x1={bar.end} cy={cy} r={BAR_R.sleeve} id={id} round={loaded.length > 0} end />
    </G>
  );
}

/**
 * One iron plate seen from beyond the bar's end: its edge, then its face — a
 * raised rim, the recess with the weight cast in kg above the middle and in
 * lb below, and the raised hub round the hole.
 */
function Disc({ face, R, t, cy, id, cast, hole }: {
  face: number;
  R: number;
  t: number;
  cy: number;
  id: string;
  /** What is cast on its face: above the middle ("20 KG"), and below ("44 LB"). */
  cast?: { top: string; bottom: string };
  /** The radius of what goes through it; 0 for a dumbbell's solid end. */
  hole: number;
}) {
  const iron = useContext(IronContext);
  const k = FACE_RATIO;
  const back = face - t;
  return (
    <G>
      <Ellipse cx={back} cy={cy} rx={k * R} ry={R} fill={iron.back} />
      <Rect x={back} y={cy - R} width={t} height={2 * R} fill={`url(#${id}e)`} />
      <Ellipse cx={face} cy={cy} rx={k * R} ry={R} fill={iron.face} />
      <Ellipse cx={face} cy={cy} rx={k * R * 0.86} ry={R * 0.86} fill={`url(#${id}f)`} stroke={iron.line} strokeOpacity={0.35} strokeWidth={R * 0.014} />
      <Ellipse cx={face} cy={cy} rx={k * R * 0.32} ry={R * 0.32} fill={iron.hub} stroke={iron.line} strokeOpacity={0.3} strokeWidth={R * 0.012} />
      {hole ? <Ellipse cx={face} cy={cy} rx={k * hole * 1.2} ry={hole * 1.2} fill={iron.line} fillOpacity={0.6} /> : null}
      {cast ? (
        <>
          <Cast x={face} y={cy - R * 0.59} size={R * 0.21} text={cast.top} />
          <Cast x={face} y={cy + R * 0.6} size={R * 0.15} text={cast.bottom} />
        </>
      ) : null}
    </G>
  );
}

/** How strongly the weight is cast on a kettlebell's face. */
const KETTLE_CAST = 0.45;

/** Lettering cast into iron. On a face seen at an angle it is squeezed, less than the face is, or it could not be read. */
function Cast({ x, y, size, text, sq = 0.6, fill, faint = 1 }: { x: number; y: number; size: number; text: string; sq?: number; fill?: string; /** How strongly it is drawn: less on a face seen flat on, where it stands out more. */ faint?: number }) {
  const iron = useContext(IronContext);
  return (
    <Text
      x={0}
      y={0}
      transform={`translate(${x} ${y}) scale(${sq} 1)`}
      fontSize={size}
      fontFamily={fonts.strong}
      fill={fill ?? iron.cast}
      fillOpacity={faint}
      textAnchor="middle"
      alignmentBaseline="central"
    >
      {text}
    </Text>
  );
}

/** The dumbbell's drawing, in its own pixels, and how many to a millimetre. */
const DB = { w: 480, h: 240, mm: 0.8, handle: 130, grip: 17, tilt: -24 };

/**
 * One dumbbell, drawn like the barbell's plates and seen the same way: two
 * iron heads on a handle, the heads' size from their weight (a 5 is 114 mm
 * across, a 20 is 193, a 50 is 274), its weight cast on the near end.
 */
function DumbbellArt({ kg, id }: { kg: number; id: string }) {
  const w = Math.max(1, kg);
  const d = 62 * w ** 0.38;
  const R = (d / 2) * DB.mm;
  const t = 0.42 * d * DB.mm;
  const half = (DB.handle / 2) * DB.mm;
  const r = DB.grip * DB.mm;
  const cy = DB.h / 2;
  const mid = DB.w / 2;
  const inL = mid - half;
  const inR = mid + half;
  // Tilted up to the right, round its near head: the far end rises away
  // from the weight.
  return (
    <G transform={`rotate(${DB.tilt} ${inR} ${cy})`}>
      <Shades id={id} />
      {/* The far head shows its inner face, the handle going into it. */}
      <Disc face={inL} R={R} t={t} cy={cy} id={id} hole={r} />
      <Rod x0={inL} x1={inR} cy={cy} r={r} id={id} round />
      <Disc face={inR + t} R={R} t={t} cy={cy} id={id} hole={0} cast={{ top: `${fmt(w)} KG`, bottom: `${pounds(w)} LB` }} />
    </G>
  );
}

/** The kettlebell's drawing, in its own pixels. */
const KB = { w: 300, h: 340, cx: 150, cy: 214, r: 104, foot: 312 };

/**
 * A kettlebell, drawn like the plates: a round iron bell with a flat foot,
 * its handle an arch over it, the light from the top left; its weight cast
 * on the front, kg over lb.
 */
function KettlebellArt({ kg, id }: { kg: number; id: string }) {
  const iron = useContext(IronContext);
  const { cx, cy, r, foot } = KB;
  // The handle: an arch from the shoulders up, as thick as a grip.
  const arch = `M ${cx - 62} ${cy - 50} L ${cx - 62} ${cy - 118} Q ${cx - 62} ${cy - 178} ${cx} ${cy - 178} Q ${cx + 62} ${cy - 178} ${cx + 62} ${cy - 118} L ${cx + 62} ${cy - 50}`;
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}k`} x1="0.15" y1="0.05" x2="0.85" y2="0.95">
          <Stop offset="0" stopColor={iron.shine} />
          <Stop offset="0.35" stopColor={iron.face} />
          <Stop offset="0.75" stopColor={iron.recessBottom} />
          <Stop offset="1" stopColor={iron.edgeBottom} />
        </LinearGradient>
        <ClipPath id={`${id}b`}>
          <Rect x={0} y={0} width={KB.w} height={foot} />
        </ClipPath>
      </Defs>
      <Path d={arch} fill="none" stroke={iron.edgeBottom} strokeWidth={30} strokeLinecap="round" />
      <Path d={arch} fill="none" stroke={iron.face} strokeWidth={20} strokeLinecap="round" transform="translate(-3 -3)" />
      <Path d={arch} fill="none" stroke={iron.shine} strokeWidth={6} strokeLinecap="round" transform="translate(-7 -7)" strokeOpacity={0.8} />
      <Ellipse cx={cx} cy={foot} rx={r * 0.62} ry={r * 0.1} fill={iron.back} />
      <G clipPath={`url(#${id}b)`}>
        <Ellipse cx={cx} cy={cy} rx={r} ry={r} fill={`url(#${id}k)`} />
      </G>
      <Ellipse cx={cx - r * 0.42} cy={cy - r * 0.45} rx={r * 0.2} ry={r * 0.32} fill={iron.shine} fillOpacity={0.55} transform={`rotate(32 ${cx - r * 0.42} ${cy - r * 0.45})`} />
      {kg ? (
        <>
          {/* Quieter than on a plate (27 December 2026): large and flat on, it read louder than the bell. */}
          <Cast x={cx} y={cy - r * 0.02} size={r * 0.42} sq={0.9} faint={KETTLE_CAST} text={`${fmt(kg)} KG`} />
          <Cast x={cx} y={cy + r * 0.38} size={r * 0.2} sq={0.9} faint={KETTLE_CAST} text={`${pounds(kg)} LB`} />
        </>
      ) : null}
    </G>
  );
}

/**
 * A tube bent to a path — a pull-up bar's frame, a handle — drawn as the
 * kettlebell's handle is: its shadowed side, its body, and a line of light
 * along the top left.
 */
function Tube({ d, w }: { d: string; w: number }) {
  const iron = useContext(IronContext);
  return (
    <G>
      <Path d={d} fill="none" stroke={iron.edgeBottom} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <Path d={d} fill="none" stroke={iron.face} strokeWidth={w * 0.66} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${-w * 0.1} ${-w * 0.1})`} />
      <Path d={d} fill="none" stroke={iron.shine} strokeWidth={w * 0.2} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.8} transform={`translate(${-w * 0.24} ${-w * 0.24})`} />
    </G>
  );
}

/** The light on anything round, from the top left: the kettlebell's. */
function RoundShade({ id }: { id: string }) {
  const iron = useContext(IronContext);
  return (
    <LinearGradient id={`${id}k`} x1="0.15" y1="0.05" x2="0.85" y2="0.95">
      <Stop offset="0" stopColor={iron.shine} />
      <Stop offset="0.35" stopColor={iron.face} />
      <Stop offset="0.75" stopColor={iron.recessBottom} />
      <Stop offset="1" stopColor={iron.edgeBottom} />
    </LinearGradient>
  );
}

/** A ball's gloss: a soft light up on its top left. */
function Gloss({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const iron = useContext(IronContext);
  const x = cx - r * 0.42;
  const y = cy - r * 0.45;
  return <Ellipse cx={x} cy={y} rx={r * 0.2} ry={r * 0.32} fill={iron.shine} fillOpacity={0.55} transform={`rotate(32 ${x} ${y})`} />;
}

/** The bathroom scale's drawing, in its own pixels: its box, and the platform as seen from straight above (`side` square). */
const SCALE = { w: 300, h: 200, x: 32, y: 30, side: 200, r: 30, edge: 16 };
/** The platform laid on the floor: seen from in front and above, leaning away to the left. */
const SCALE_LIE = "matrix(1 0 -0.28 0.62 60 0)";

/**
 * Bodyweight: a bathroom scale on the floor, seen from in front and above.
 * What makes it a scale and not a box: a square glass platform with round
 * corners, the two ribbed pads you stand on, and a small window at the top
 * that reads YOU, small, as a display does: you are the weight.
 */
function BodyweightArt({ id }: { id: string }) {
  const iron = useContext(IronContext);
  const { x, y, side, r, edge } = SCALE;
  const pad = { w: 56, h: 112, top: 68, in: 34 };
  const ribs = [0, 1, 2, 3, 4, 5];
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0.35" y2="1">
          <Stop offset="0" stopColor={iron.shine} />
          <Stop offset="0.45" stopColor={iron.face} />
          <Stop offset="1" stopColor={iron.recessTop} />
        </LinearGradient>
      </Defs>
      {/* Its side, under the platform: the same shape, a little lower. */}
      <G transform={`translate(${x} ${y + edge})`}>
        <G transform={SCALE_LIE}>
          <Rect x={0} y={0} width={side} height={side} rx={r} fill={iron.edgeBottom} />
        </G>
      </G>
      <G transform={`translate(${x} ${y})`}>
        <G transform={SCALE_LIE}>
          <Rect x={0} y={0} width={side} height={side} rx={r} fill={`url(#${id}s)`} />
          <Rect x={8} y={8} width={side - 16} height={side - 16} rx={r - 7} fill="none" stroke={iron.line} strokeOpacity={0.25} strokeWidth={2} />
          {/* The display: a small window at the top. */}
          <Rect x={side / 2 - 36} y={20} width={72} height={30} rx={6} fill={iron.deep} />
          <Text x={side / 2} y={35} fontSize={17} fontFamily={fonts.strong} fill={iron.shine} textAnchor="middle" alignmentBaseline="central" letterSpacing={2}>
            YOU
          </Text>
          {/* Where you stand: two ribbed pads, one for each foot. */}
          {[pad.in, side - pad.in - pad.w].map((left) => (
            <G key={left}>
              <Rect x={left} y={pad.top} width={pad.w} height={pad.h} rx={pad.w / 2} fill={iron.back} />
              {ribs.map((k) => (
                <Rect key={k} x={left + 10} y={pad.top + 22 + k * 14} width={pad.w - 20} height={5} rx={2.5} fill={iron.line} />
              ))}
            </G>
          ))}
          {/* Light across the glass. */}
          <Path d={`M ${side - 34} ${side - 8} L ${side - 4} 60 L ${side - 4} 34 L ${side - 52} ${side - 8} Z`} fill={iron.shine} fillOpacity={0.22} />
        </G>
      </G>
    </G>
  );
}

/** The weight stack's drawing, in its own pixels: ten plates seen from the front and a little to the right. */
const STACK = { w: 300, h: 600, x: 50, wide: 170, top: 170, plate: 36, gap: 4, dx: 34, dy: -20 };
const STACK_STEPS = [2.5, 5, 10, 15, 20, 25, 30, 40, 50];

/**
 * A machine's weight stack: ten plates on their guide rods, numbered down
 * the left, the pin in the plate the weight is — so 80 kg reads 10 … 100
 * with the pin at 80.
 */
function StackArt({ kg, id }: { kg: number; id: string }) {
  const iron = useContext(IronContext);
  const { x, wide, top, plate, gap, dx, dy } = STACK;
  // The step is the smallest that reaches the weight and lands on it.
  const step = STACK_STEPS.find((s) => s * 10 >= kg && Math.abs(kg / s - Math.round(kg / s)) < 1e-6) ?? STACK_STEPS.find((s) => s * 10 >= kg) ?? 50;
  const pin = Math.min(10, Math.max(1, Math.round(kg / step)));
  const at = (i: number) => top + i * (plate + gap);
  const rod = (rx: number, upTo: number, r: number) => (
    <G>
      <Rect x={rx - r} y={upTo} width={2 * r} height={top - upTo + dy / 2} fill={`url(#${id}v)`} />
      <Ellipse cx={rx} cy={upTo} rx={r} ry={r * 0.45} fill={iron.hub} />
    </G>
  );
  const mid = x + dx / 2;
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}v`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={iron.face} />
          <Stop offset="0.3" stopColor={iron.shine} />
          <Stop offset="0.65" stopColor={iron.face} />
          <Stop offset="1" stopColor={iron.edgeBottom} />
        </LinearGradient>
      </Defs>
      {/* The core the plates ride on, seen between them. */}
      <Rect x={x + 8} y={top} width={wide - 16 + dx} height={at(10) - top} fill={iron.back} />
      {Array.from({ length: 10 }, (_, i) => {
        const y = at(i);
        const on = i + 1 === pin;
        return (
          <G key={i}>
            <Path d={`M ${x + wide} ${y} L ${x + wide + dx} ${y + dy} L ${x + wide + dx} ${y + dy + plate} L ${x + wide} ${y + plate} Z`} fill={iron.edgeBottom} />
            {i === 0 ? <Path d={`M ${x} ${y} L ${x + wide} ${y} L ${x + wide + dx} ${y + dy} L ${x + dx} ${y + dy} Z`} fill={iron.hub} /> : null}
            <Rect x={x} y={y} width={wide} height={plate} rx={3} fill={iron.face} />
            <Rect x={x} y={y + plate - 7} width={wide} height={7} fill={iron.recessBottom} />
            <Rect x={x + wide / 2 + 4} y={y + plate / 2 - 6} width={34} height={12} rx={6} fill={iron.deep} fillOpacity={0.55} />
            <Cast x={x + 42} y={y + plate / 2 - 2} size={21} sq={1} text={fmt((i + 1) * step)} fill={on ? iron.deep : undefined} />
          </G>
        );
      })}
      {rod(mid + 30, 20, 7)}
      {rod(mid + wide - 30, 20, 7)}
      {rod(mid + wide / 2, 96, 10)}
      {/* The pin, in its plate's slot. */}
      <Rect x={x + wide / 2 + 20} y={at(pin - 1) + plate / 2 - 4} width={44} height={8} rx={4} fill={iron.edgeBottom} />
      <Circle cx={x + wide / 2 + 66} cy={at(pin - 1) + plate / 2} r={15} fill={`url(#${id}k)`} />
      <Circle cx={x + wide / 2 + 66} cy={at(pin - 1) + plate / 2} r={15} fill="none" stroke={iron.line} strokeOpacity={0.4} strokeWidth={1.5} />
      <Defs>
        <RoundShade id={id} />
      </Defs>
    </G>
  );
}

/** The rig's measures, in the drawing's own pixels: a post's width, how far its side shows, how far back the far posts stand, where the top is. */
const RIG = { w: 22, sx: 9, sy: -6, dx: 44, dy: -28, top: 86, foot: 340, left: 58, right: 206, beam: 15, holes: 24, bar: 40 };

/**
 * A pull-up bar on its rig (23 December 2026; it was two posts and a bar
 * seen flat, which read as a goalpost): four square posts with their holes,
 * joined round the top, seen from the front and a little to the right as
 * the weight stack is, and the bar across between the near two.
 */
function PullupArt() {
  const iron = useContext(IronContext);
  const { w, sx, sy, dx, dy, top, foot, left, right, beam, holes, bar } = RIG;
  const post = (x: number, y: number, key: string) => (
    <G key={key}>
      <Rect x={x} y={y} width={w} height={foot - y} fill={iron.face} />
      <Path d={`M ${x + w} ${y} l ${sx} ${sy} L ${x + w + sx} ${foot} L ${x + w} ${foot} Z`} fill={iron.back} />
      <Path d={`M ${x} ${y} l ${sx} ${sy} l ${w} 0 l ${-sx} ${-sy} Z`} fill={iron.shine} />
      {Array.from({ length: Math.floor((foot - y - holes) / holes) + 1 }, (_, i) => (
        <Circle key={i} cx={x + w / 2} cy={y + holes + 2 + i * holes} r={3.2} fill={iron.line} fillOpacity={0.7} />
      ))}
    </G>
  );
  const side = (x: number, key: string) => (
    <G key={key}>
      <Path d={`M ${x} ${top} l ${sx} ${sy} L ${x + dx + sx} ${top + dy + sy} l ${w} 0 L ${x + w + sx} ${top + sy} Z`} fill={iron.shine} />
      <Path d={`M ${x + w} ${top} l ${sx} ${sy} L ${x + dx + w + sx} ${top + dy + sy} l 0 ${beam} L ${x + w + sx} ${top + sy + beam} L ${x + w} ${top + beam} Z`} fill={iron.back} />
    </G>
  );
  const across = `M ${left + w} ${top + bar} L ${right} ${top + bar}`;
  return (
    <G>
      {post(left + dx, top + dy, "fl")}
      {post(right + dx, top + dy, "fr")}
      <Rect x={left + dx} y={top + dy} width={right - left + w} height={beam} fill={iron.back} />
      {side(left, "sl")}
      {side(right, "sr")}
      {post(left, top, "nl")}
      {post(right, top, "nr")}
      <Rect x={left} y={top} width={right - left + w} height={beam} fill={iron.face} />
      <Path d={`M ${left} ${top} l ${sx} ${sy} l ${right - left + w} 0 l ${-sx} ${-sy} Z`} fill={iron.shine} />
      <Tube d={across} w={13} />
    </G>
  );
}

/** Parallel bars, the dip station: two rails on their posts, a frame along the floor. */
function DipArt() {
  return (
    <G>
      <Tube d="M 70 75 Q 70 50 95 50 L 205 50 Q 230 50 230 75 L 230 200 M 70 75 L 70 200" w={18} />
      <Tube d="M 70 200 L 230 200 L 300 240 M 70 200 L 140 240" w={18} />
      <Tube d="M 140 240 L 300 240" w={18} />
      <Tube d="M 140 240 L 140 115 Q 140 90 165 90 L 275 90 Q 300 90 300 115 L 300 240" w={18} />
    </G>
  );
}

/** A suspension trainer: an anchor loop, two straps with their buckles, a handle on each. */
function SuspensionArt() {
  const iron = useContext(IronContext);
  const strap = (d: string) => (
    <G>
      <Path d={d} fill="none" stroke={iron.edgeBottom} strokeWidth={16} strokeLinejoin="round" />
      <Path d={d} fill="none" stroke={iron.face} strokeWidth={10} strokeLinejoin="round" transform="translate(-1.5 -1)" />
    </G>
  );
  const handle = (x: number) => (
    <G>
      <Path d={`M ${x} 300 L ${x - 30} 352 L ${x + 30} 352 Z`} fill="none" stroke={iron.edgeBottom} strokeWidth={8} strokeLinejoin="round" />
      <Tube d={`M ${x - 22} 354 L ${x + 22} 354`} w={24} />
    </G>
  );
  const buckle = (x: number, y: number, a: number) => (
    <Rect x={x - 15} y={y - 10} width={30} height={20} rx={4} fill={iron.hub} stroke={iron.line} strokeOpacity={0.45} strokeWidth={2} transform={`rotate(${a} ${x} ${y})`} />
  );
  return (
    <G>
      <Ellipse cx={130} cy={30} rx={13} ry={22} fill="none" stroke={iron.edgeBottom} strokeWidth={9} />
      {strap("M 130 52 L 72 300")}
      {strap("M 130 52 L 196 300")}
      {buckle(104, 164, 13)}
      {buckle(160, 164, -15)}
      {handle(72)}
      {handle(196)}
    </G>
  );
}

/** A ball's drawing, in its own pixels. */
const BALL = { w: 300, h: 300, c: 150, r: 140 };

/** A stability ball: a big smooth sphere, its seams round it. */
function StabilityArt({ id }: { id: string }) {
  const iron = useContext(IronContext);
  const { c, r } = BALL;
  return (
    <G>
      <Defs>
        <RoundShade id={id} />
      </Defs>
      <Circle cx={c} cy={c} r={r} fill={`url(#${id}k)`} />
      <Path d={`M ${c - r} ${c + 14} A ${r} ${r * 0.3} 0 0 0 ${c + r} ${c + 14}`} fill="none" stroke={iron.line} strokeOpacity={0.3} strokeWidth={2.5} />
      <Path d={`M ${c - 18} ${c - r} A ${r * 0.36} ${r} 0 0 0 ${c - 18} ${c + r}`} fill="none" stroke={iron.line} strokeOpacity={0.22} strokeWidth={2.5} />
      <Gloss cx={c} cy={c} r={r} />
    </G>
  );
}

/** A slam ball: a sphere with a deep chevron tread for the grip. */
function SlamArt({ id }: { id: string }) {
  const iron = useContext(IronContext);
  const { c, r } = BALL;
  const chevrons: string[] = [];
  for (let row = 0; row < 7; row++) {
    const y = 26 + row * 42;
    for (let col = -1; col < 6; col++) {
      const x = col * 64 + (row % 2 ? 32 : 0) + 22;
      chevrons.push(`M ${x - 22} ${y + 10} L ${x} ${y - 9} L ${x + 22} ${y + 10}`);
    }
  }
  const tread = chevrons.join(" ");
  return (
    <G>
      <Defs>
        <RoundShade id={id} />
        <ClipPath id={`${id}b`}>
          <Circle cx={c} cy={c} r={r} />
        </ClipPath>
        <LinearGradient id={`${id}o`} x1="0.15" y1="0.05" x2="0.85" y2="0.95">
          <Stop offset="0" stopColor={iron.shine} stopOpacity={0.3} />
          <Stop offset="0.5" stopColor={iron.face} stopOpacity={0} />
          <Stop offset="1" stopColor={iron.edgeBottom} stopOpacity={0.55} />
        </LinearGradient>
      </Defs>
      <Circle cx={c} cy={c} r={r} fill={`url(#${id}k)`} />
      <G clipPath={`url(#${id}b)`}>
        <Path d={tread} fill="none" stroke={iron.edgeBottom} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.7} />
        <Path d={tread} fill="none" stroke={iron.shine} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.5} transform="translate(-2 -4)" />
        <Circle cx={c} cy={c} r={r} fill={`url(#${id}o)`} />
      </G>
      <Gloss cx={c} cy={c} r={r} />
    </G>
  );
}

/** A plyo box: wider at its foot, a hand slot in the front, seen from the front and a little to the right. */
function BoxArt({ id }: { id: string }) {
  const iron = useContext(IronContext);
  const round = { strokeLinejoin: "round" as const, strokeWidth: 10 };
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}x`} x1="0" y1="0" x2="0.4" y2="1">
          <Stop offset="0" stopColor={iron.face} />
          <Stop offset="1" stopColor={iron.recessBottom} />
        </LinearGradient>
      </Defs>
      <Path d="M 215 115 L 255 90 L 290 225 L 250 250 Z" fill={iron.edgeBottom} stroke={iron.edgeBottom} {...round} />
      <Path d="M 65 115 L 215 115 L 255 90 L 105 90 Z" fill={iron.hub} stroke={iron.hub} {...round} />
      <Path d="M 30 250 L 250 250 L 215 115 L 65 115 Z" fill={`url(#${id}x)`} stroke={iron.face} {...round} />
      <Rect x={110} y={150} width={60} height={20} rx={10} fill={iron.deep} fillOpacity={0.55} />
    </G>
  );
}

/** An ab wheel: one wheel, drawn like a plate, on a handle through its middle. */
function WheelArt({ id }: { id: string }) {
  const cy = 120;
  return (
    <G transform="rotate(-18 170 120)">
      <Shades id={id} />
      <Rod x0={10} x1={80} cy={cy} r={15} id={id} end />
      <Rod x0={80} x1={155} cy={cy} r={8} id={id} />
      <Disc face={195} R={100} t={40} cy={cy} id={id} hole={8} />
      <Rod x0={195} x1={252} cy={cy} r={8} id={id} round />
      <Rod x0={252} x1={326} cy={cy} r={15} id={id} end />
    </G>
  );
}

/** What the model shows at this weight, in its own pixels: its size and its marks. */
function drawing(model: GearModel, kg: number, id: string): { w: number; h: number; body: React.ReactNode } {
  switch (model) {
    case "barbell":
    case "ez_bar":
    case "trap_bar": {
      const bar = BARS[model];
      return { w: bar.w, h: bar.h, body: <BarArt kg={kg} bar={bar} id={id} /> };
    }
    case "dumbbells":
      return { w: DB.w, h: DB.h, body: <DumbbellArt kg={kg} id={id} /> };
    case "kettlebell":
      return { w: KB.w, h: KB.h, body: <KettlebellArt kg={kg} id={id} /> };
    case "bw_plate":
      return { w: SCALE.w, h: SCALE.h, body: <BodyweightArt id={id} /> };
    case "weight_stack":
      return { w: STACK.w, h: STACK.h, body: <StackArt kg={kg} id={id} /> };
    case "pullup_bar":
      return { w: 300, h: 340, body: <PullupArt /> };
    case "parallel_bars":
      return { w: 360, h: 260, body: <DipArt /> };
    case "suspension":
      return { w: 260, h: 400, body: <SuspensionArt /> };
    case "stability_ball":
      return { w: BALL.w, h: BALL.h, body: <StabilityArt id={id} /> };
    case "slam_ball":
      return { w: BALL.w, h: BALL.h, body: <SlamArt id={id} /> };
    case "plyo_box":
      return { w: 320, h: 260, body: <BoxArt id={id} /> };
    case "ab_wheel":
      return { w: 340, h: 240, body: <WheelArt id={id} /> };
  }
}

/**
 * The gear, in its box on the card; `scale` is the card's width against the
 * study's. It is drawn in shades of `color`, the card's, and covers the
 * print behind it.
 */
export function GearArt({ model, weight, color, scale = 1, id }: {
  model: GearModel;
  weight: number;
  /** The card's colour, which the drawn gear is shaded from. */
  color: string;
  scale?: number;
  id: string;
}) {
  const kg = Math.abs(weight);
  // Used in url(#…) references: letters and digits only.
  const key = id.replace(/[^A-Za-z0-9]/g, "");
  const drawn = drawing(model, kg, key);
  const place = PLACE[model];
  const iron = useMemo(() => ironOf(color), [color]);
  const heft = HEFT[model];
  const grow = heft && kg ? heft.least + Math.min(1, Math.max(0, (Math.log(kg) - Math.log(heft.from)) / (Math.log(heft.to) - Math.log(heft.from)))) * (heft.most - heft.least) : 1;
  const ox = (heft?.ox ?? 0.78) * drawn.w;
  const oy = (heft?.oy ?? 0.62) * drawn.h;
  return (
    <View
      pointerEvents="none"
      aria-hidden
      style={{
        position: "absolute",
        right: place.right * scale,
        bottom: place.bottom * scale,
        width: place.w * scale,
        height: place.h * scale,
      }}
    >
      <IronContext.Provider value={iron}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${drawn.w} ${drawn.h}`} preserveAspectRatio="xMidYMid meet">
          {place.fade ? (
            <Defs>
              <LinearGradient id={`${key}fadeRamp`} x1="0" y1="0" x2="1" y2="0">
                <Stop offset={place.fade[0]} stopColor="#FFFFFF" stopOpacity={0} />
                <Stop offset={place.fade[1]} stopColor="#FFFFFF" stopOpacity={1} />
              </LinearGradient>
              <Mask id={`${key}fade`}>
                <Rect x={0} y={0} width={drawn.w} height={drawn.h} fill={`url(#${key}fadeRamp)`} />
              </Mask>
            </Defs>
          ) : null}
          <G mask={place.fade ? `url(#${key}fade)` : undefined}>
            <G transform={grow !== 1 ? `translate(${ox} ${oy}) scale(${grow}) translate(${-ox} ${-oy})` : undefined}>{drawn.body}</G>
          </G>
        </Svg>
      </IronContext.Provider>
    </View>
  );
}
