import { View } from "react-native";
import Svg, { ClipPath, Defs, G, Image, LinearGradient, Mask, Rect, Stop, Text } from "react-native-svg";

import { fonts } from "@/constants/theme";
import type { Exercise } from "@/data/exercises";
import { needsOf } from "@/data/kit";
import { gearOf } from "@/components/gear-icon";

/**
 * The gear on a lift card, as the Klay-III study draws it (screens.js
 * `gearArt`, equipment.html): one sculpted model per tool, toned to grey and
 * multiplied into the card's own colour, large, bleeding off the right edge.
 * It carries the card's weight: the number on the dumbbells' and the
 * kettlebell's faces, the pin in the weight stack at the matching plate, the
 * barbell loaded plate by plate. Bodyweight is the BW / YOU plate. Five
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

const ART = {
  "dumbbells-flat": require("../../assets/gear/dumbbells-flat.webp"),
  kettlebell: require("../../assets/gear/kettlebell.webp"),
  "weight_stack-blank": require("../../assets/gear/weight_stack-blank.webp"),
  "weight_stack-pin": require("../../assets/gear/weight_stack-pin.webp"),
  bw_plate: require("../../assets/gear/bw_plate.webp"),
  "barbell-bar": require("../../assets/gear/barbell-bar.webp"),
  "barbell-plate": require("../../assets/gear/barbell-plate.webp"),
  "ez_bar-bar": require("../../assets/gear/ez_bar-bar.webp"),
  "trap_bar-bar": require("../../assets/gear/trap_bar-bar.webp"),
  pullup_bar: require("../../assets/gear/pullup_bar.webp"),
  parallel_bars: require("../../assets/gear/parallel_bars.webp"),
  suspension: require("../../assets/gear/suspension.webp"),
  stability_ball: require("../../assets/gear/stability_ball.webp"),
  slam_ball: require("../../assets/gear/slam_ball.webp"),
  plyo_box: require("../../assets/gear/plyo_box.webp"),
  ab_wheel: require("../../assets/gear/ab_wheel.webp"),
} as const;
type ArtFile = keyof typeof ART;
/** Each render's size in its own pixels: every mark below is placed in them. */
const SIZE: Record<ArtFile, [number, number]> = {
  "dumbbells-flat": [640, 636], kettlebell: [485, 640], "weight_stack-blank": [345, 640], "weight_stack-pin": [66, 52],
  bw_plate: [520, 640], "barbell-bar": [640, 84], "barbell-plate": [363, 640], "ez_bar-bar": [640, 90], "trap_bar-bar": [640, 156],
  pullup_bar: [438, 640], parallel_bars: [640, 610], suspension: [364, 640], stability_ball: [628, 640], slam_ball: [621, 640],
  plyo_box: [640, 538], ab_wheel: [640, 489],
};

/**
 * A number on a face: its centre, its size, and the face's foreshortening —
 * the axis it is squashed along (degrees) and by how much — so it lies on
 * the disc. Measured on the renders in the study (sources/tools/facefit.py).
 */
type Face = { x: number; y: number; size: number; sq?: [number, number]; text?: string };
const FACES: Partial<Record<GearModel, { file: ArtFile; at: Face[] }>> = {
  kettlebell: { file: "kettlebell", at: [{ x: 178, y: 354, size: 84 }] },
  dumbbells: { file: "dumbbells-flat", at: [{ x: 408, y: 110, size: 50, sq: [-32, 0.66] }, { x: 545, y: 306, size: 50, sq: [-32, 0.66] }] },
  bw_plate: { file: "bw_plate", at: [{ x: 298, y: 176, size: 104, sq: [0, 0.86], text: "BW" }, { x: 298, y: 452, size: 60, sq: [0, 0.86], text: "YOU" }] },
};

/** The bars, built not drawn whole: one bar and one plate render, loaded plate by plate on both sleeves. */
const BARS = {
  barbell: { file: "barbell-bar", bar: 20, w: 640, h: 240, oy: 79, ih: 84, axis: 41, sleeveIn: 503, leftIn: 136, full: 230 },
  ez_bar: { file: "ez_bar-bar", bar: 10, w: 640, h: 224, oy: 67, ih: 90, axis: 45, sleeveIn: 509, leftIn: 130, full: 213 },
  trap_bar: { file: "trap_bar-bar", bar: 25, w: 640, h: 232, oy: 37.5, ih: 156, axis: 78.5, sleeveIn: 505, leftIn: 134, full: 222 },
} as const;
type Bar = (typeof BARS)[keyof typeof BARS];
const PLATE = { w: 363, h: 640, holeX: 219, holeY: 318, rim: 13 / 230 };
/** A plate's weight, its diameter and its thickness, against the 10. */
const PLATES = [[10, 1, 1], [5, 0.74, 0.8], [2.5, 0.58, 0.6], [1.25, 0.46, 0.5]] as const;
function loadSide(kg: number, bar: Bar) {
  let side = Math.max(0, (kg - bar.bar) / 2);
  const out: { w: number; d: number; t: number }[] = [];
  for (const [w, d, t] of PLATES) while (side >= w - 1e-6) { out.push({ w, d, t }); side -= w; }
  return out;
}

/** The weight stack's ten plate slots, down the render. */
const STACK_SLOTS = [245, 284, 322, 358, 397, 436, 471, 510, 548, 587];
const STACK_STEPS = [2.5, 5, 10, 15, 20, 25, 30, 40, 50];

/** Heavier gear is drawn bigger, on a log curve between a floor and a cap; and from where it grows. */
const HEFT: Partial<Record<GearModel, { from: number; to: number; least: number; most: number; ox: number; oy: number }>> = {
  dumbbells: { from: 2, to: 50, least: 0.72, most: 1.18, ox: 0.88, oy: 0.28 },
  kettlebell: { from: 4, to: 48, least: 0.7, most: 1.3, ox: 0.72, oy: 0.66 },
};

/**
 * Where it stands on the card, in the study's card points (a 393-point
 * phone): its box from the card's top and right edge. Bars run wide and fade
 * in from the left, so the weight beside them stays clear.
 */
type Place = { w: number; h: number; right: number; top: number; fade?: [number, number] };
const PLACE: Partial<Record<GearModel | "loaded" | "empty", Place>> = {
  weight_stack: { w: 300, h: 284, right: -50, top: 84 },
  bw_plate: { w: 280, h: 280, right: -60, top: 60 },
  loaded: { w: 540, h: 203, right: -44, top: 88, fade: [0.56, 0.68] },
  empty: { w: 1000, h: 375, right: -120, top: 30, fade: [0.64, 0.74] },
};
/** How high the stack may stand when the top is short. */
const STACK_HIGH = 40;
const PLACE_DEFAULT: Place = { w: 300, h: 290, right: -74, top: 58 };

/** The numbers on the gear: a warm dark, faint, as if cast into it. */
const CAST = "#3A2C20";
const fmt = (n: number) => String(Math.round(n * 100) / 100);

function Number({ face, text, opacity }: { face: Face; text: string; opacity: number }) {
  const [a, s] = face.sq ?? [0, 1];
  return (
    <Text
      x={0}
      y={0}
      transform={`translate(${face.x} ${face.y}) rotate(${a}) scale(${s} 1) rotate(${-a})`}
      fontSize={face.size}
      fontFamily={fonts.bold}
      fill={CAST}
      fillOpacity={opacity}
      textAnchor="middle"
      alignmentBaseline="central"
    >
      {text}
    </Text>
  );
}

function Picture({ file, x = 0, y = 0, w, h, flip = false }: { file: ArtFile; x?: number; y?: number; w?: number; h?: number; flip?: boolean }) {
  const [iw, ih] = SIZE[file];
  const width = w ?? iw;
  const height = h ?? ih;
  return (
    <Image
      href={ART[file]}
      x={flip ? 0 : x}
      y={flip ? 0 : y}
      width={width}
      height={height}
      preserveAspectRatio="none"
      transform={flip ? `translate(${x + width} ${y}) scale(-1 1)` : undefined}
    />
  );
}

function BarArt({ kg, bar, id }: { kg: number; bar: Bar; id: string }) {
  const { w: W, oy, axis, full } = bar;
  const cy = oy + axis;
  const rim = PLATE.rim * full;
  const plates = loadSide(kg, bar);
  let x: number = bar.sleeveIn;
  let lx: number = bar.leftIn;
  const right: React.ReactNode[] = [];
  const left: React.ReactNode[] = [];
  plates.forEach((p, i) => {
    x += rim * p.t;
    lx -= rim * p.t;
    const s = (full * p.d) / PLATE.h;
    const last = i === plates.length - 1;
    const dx = (4 / 230) * full * p.d;
    const label = (hx: number, flip: boolean): Face => ({ x: flip ? hx + dx : hx - dx, y: cy - (74 / 230) * full * p.d, size: (40 / 230) * full * p.d, sq: [0, 0.58] });
    right.push(
      <G key={`r${i}`}>
        <Picture file="barbell-plate" x={x - PLATE.holeX * s} y={cy - PLATE.holeY * s} w={PLATE.w * s} h={PLATE.h * s} />
        {last ? <Number face={label(x, false)} text={fmt(p.w)} opacity={0.32} /> : null}
      </G>,
    );
    left.push(
      <G key={`l${i}`}>
        <Picture file="barbell-plate" x={lx - (PLATE.w - PLATE.holeX) * s} y={cy - PLATE.holeY * s} w={PLATE.w * s} h={PLATE.h * s} flip />
        {last ? <Number face={label(lx, true)} text={fmt(p.w)} opacity={0.32} /> : null}
      </G>,
    );
  });
  const barPicture = <Picture file={bar.file} x={0} y={oy} w={W} h={bar.ih} />;
  return (
    <>
      <Defs>
        <ClipPath id={`${id}r`}><Rect x={x} y={0} width={W - x} height={bar.h} /></ClipPath>
        <ClipPath id={`${id}l`}><Rect x={0} y={0} width={Math.max(0, lx)} height={bar.h} /></ClipPath>
      </Defs>
      {barPicture}
      {left}
      {right}
      {/* The sleeves' ends, over the plates. */}
      <G clipPath={`url(#${id}r)`}>{barPicture}</G>
      <G clipPath={`url(#${id}l)`}>{barPicture}</G>
    </>
  );
}

/** What the model shows at this weight, in its own pixels: its size and its marks. */
function drawing(model: GearModel, kg: number, id: string): { w: number; h: number; body: React.ReactNode; loaded?: boolean } {
  if (model === "barbell" || model === "ez_bar" || model === "trap_bar") {
    const bar = BARS[model];
    return { w: bar.w, h: bar.h, body: <BarArt kg={kg} bar={bar} id={id} />, loaded: loadSide(kg, bar).length > 0 };
  }
  if (model === "weight_stack") {
    // Ten plates; the step is the smallest that reaches the weight and lands on it, so 80 kg reads 10 … 100 with the pin at 80.
    const step = STACK_STEPS.find((s) => s * 10 >= kg && Math.abs(kg / s - Math.round(kg / s)) < 1e-6) ?? STACK_STEPS.find((s) => s * 10 >= kg) ?? 50;
    const pin = Math.min(10, Math.max(1, Math.round(kg / step)));
    return {
      w: 345,
      h: 640,
      body: (
        <>
          <Picture file="weight_stack-blank" />
          {STACK_SLOTS.map((y, i) => (
            <Number key={i} face={{ x: 78, y, size: 21 }} text={fmt((i + 1) * step)} opacity={i + 1 === pin ? 0.5 : 0.26} />
          ))}
          <Picture file="weight_stack-pin" x={112} y={STACK_SLOTS[pin - 1] - 22} />
        </>
      ),
    };
  }
  const faced = FACES[model];
  if (faced) {
    const [w, h] = SIZE[faced.file];
    return {
      w,
      h,
      body: (
        <>
          <Picture file={faced.file} />
          {kg || model === "bw_plate" ? faced.at.map((f, i) => <Number key={i} face={f} text={f.text ?? fmt(kg)} opacity={0.32} />) : null}
        </>
      ),
    };
  }
  const file = model as ArtFile;
  const [w, h] = SIZE[file];
  return { w, h, body: <Picture file={file} /> };
}

/**
 * The gear, in its box on the card; `scale` is the card's width against the
 * study's. Multiplied into what is under it, so it takes the card's colour.
 */
export function GearArt({ model, weight, scale = 1, room, id }: {
  model: GearModel;
  weight: number;
  scale?: number;
  /** How tall the coloured top is, in card points: the gear comes down in size to stand inside it. */
  room?: number;
  id: string;
}) {
  const kg = Math.abs(weight);
  // Used in url(#…) references: letters and digits only.
  const key = id.replace(/[^A-Za-z0-9]/g, "");
  const drawn = drawing(model, kg, key);
  const isBar = model === "barbell" || model === "ez_bar" || model === "trap_bar";
  const placed: Place = isBar ? PLACE[drawn.loaded ? "loaded" : "empty"]! : (PLACE[model] ?? PLACE_DEFAULT);
  // The stack is tall: on a top shorter than the study's it stands higher, beside the ⋯, rather than shrink.
  const place: Place = model === "weight_stack" && room && room / scale < placed.top + placed.h ? { ...placed, top: STACK_HIGH } : placed;
  // Never past the coloured top's foot: the study's top was taller than the app's.
  const fits = room ? Math.min(1, Math.max(0.4, (room / scale - place.top - 6) / place.h)) : 1;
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
        top: place.top * scale,
        width: place.w * scale,
        height: place.h * fits * scale,
        mixBlendMode: "multiply",
      }}
    >
      <Svg width="100%" height="100%" viewBox={`0 0 ${drawn.w} ${drawn.h}`} preserveAspectRatio="xMidYMid meet">
        {place.fade ? (
          <Defs>
            <LinearGradient id={`${key}f`} x1="0" y1="0" x2="1" y2="0">
              <Stop offset={place.fade[0]} stopColor="#fff" stopOpacity={0} />
              <Stop offset={place.fade[1]} stopColor="#fff" stopOpacity={1} />
            </LinearGradient>
            <Mask id={`${key}m`}>
              <Rect x={0} y={0} width={drawn.w} height={drawn.h} fill={`url(#${key}f)`} />
            </Mask>
          </Defs>
        ) : null}
        <G mask={place.fade ? `url(#${key}m)` : undefined}>
          <G transform={grow !== 1 ? `translate(${ox} ${oy}) scale(${grow}) translate(${-ox} ${-oy})` : undefined}>{drawn.body}</G>
        </G>
      </Svg>
    </View>
  );
}
