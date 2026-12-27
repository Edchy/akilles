import Svg, { Path } from "react-native-svg";

import { byId, type Exercise } from "@/data/exercises";
import { baseId } from "@/data/chains";
import { needsOf } from "@/data/kit";
import { DECORATIVE } from "@/lib/decorative";

/**
 * What an exercise is done with, as a plain icon: drawn for Klay in
 * Phosphor's Bold style (the app's icons, see `components/icon.tsx`) — a
 * 256 grid, a 24-wide line, round ends — since no icon set had them all.
 *
 * One set, redrawn together on 17 December 2026 so they read as one hand:
 * each a single thing in open line, nothing filled, about as heavy as the
 * next. A barbell is a long bar past its plates and a dumbbell a short one
 * that ends at them; a kettlebell its ball and handle; a cable a pulley
 * with its handle drawn out; a machine its weight stack with the pin in.
 *
 * And for the rows with no gear: a person for your own bodyweight, a pulse
 * for cardio, and for mobility a wave, the line the first-run film loosens
 * a stiff body into. (Cardio was a heart and mobility a second figure, hard
 * to tell from the bodyweight one at this size.)
 */
const GEAR = {
  band_anchor: ["M128 32V224", "M128 96H164A32 32 0 0 1 164 160H128"],
  resistance_band: ["M42 146L146 42A48 48 0 0 1 214 110L110 214A48 48 0 0 1 42 146Z"],
  pullup_bar: ["M24 96H232", "M36 64V144", "M220 64V144"],
  bench: ["M28 80H228V120H28Z", "M60 120V196", "M196 120V196"],
  barbell: ["M20 128H236", "M56 64V192", "M92 92V164", "M200 64V192", "M164 92V164"],
  dumbbells: ["M84 128H172", "M84 72V184", "M48 96V160", "M172 72V184", "M208 96V160"],
  kettlebell: ["M88 210A72 72 0 1 1 168 210Z", "M92 88L84 60A28 28 0 0 1 112 32H144A28 28 0 0 1 172 60L164 88"],
  cable: ["M204 28a24 24 0 1 0 0.01 0Z", "M186 70L124 132", "M124 132L60 220H188Z"],
  machine: ["M128 20V84", "M76 84H180a8 8 0 0 1 8 8V220a8 8 0 0 1-8 8H76a8 8 0 0 1-8-8V92a8 8 0 0 1 8-8Z", "M68 132H188", "M68 180H188", "M188 156H228"],
  bodyweight: ["M128 28a22 22 0 1 0 0.01 0Z", "M128 96V160", "M72 116H184", "M128 160L92 228", "M128 160L164 228"],
  cardio: ["M20 128H80L108 60L148 196L176 128H236"],
  stretch: ["M24 128C58 44 94 44 128 128S198 212 232 128"],
} as const;
export type Pictured = keyof typeof GEAR;

/** First match wins: a barbell on a bench is a barbell lift. The rest are not gear. */
const ORDER = ["resistance_band", "barbell", "dumbbells", "kettlebell", "cable", "machine"] as const satisfies readonly Pictured[];

/** The gear an exercise is shown with, if any: bodyweight and gym stations have none. */
export function gearOf(exercise: Pick<Exercise, "id"> & Partial<Pick<Exercise, "equipment" | "bodyweight">>): Pictured | null {
  const needs = needsOf(exercise);
  return ORDER.find((g) => needs.includes(g)) ?? null;
}

/**
 * The symbol a row starts with, for a row of a workout: its tool for a lift
 * (a person for none), a pulse for cardio, a wave for mobility. With it
 * beside the name, the name is the movement alone: see `moveName`.
 */
export function symbolOf(row: { family: string; exerciseId?: string }): Pictured {
  if (row.family === "cardio") return "cardio";
  if (row.family === "mobility") return "stretch";
  return (row.exerciseId ? gearOf({ id: row.exerciseId }) : null) ?? "bodyweight";
}

/**
 * The symbol for a lift known by its id alone, in a list of exercises: its
 * tool, or a person for none. Nothing for what is not a lift the app knows
 * (a cardio machine, a stretch), which keeps its whole name.
 */
/**
 * What a lift is done with, in a word: over its name on a card, and over a
 * row's name in a list. One machines category (19 Dec 2026): a cable lift is
 * a machine, as its weight stack shows. No gear is Bodyweight.
 */
export const GEAR_WORDS = ["Barbell", "Dumbbell", "Kettlebell", "Machine", "Band", "Bodyweight"] as const;
export type GearWord = (typeof GEAR_WORDS)[number];
export function gearWord(gear: Pictured | null): GearWord {
  const WORD: Partial<Record<Pictured, GearWord>> = { resistance_band: "Band", barbell: "Barbell", dumbbells: "Dumbbell", kettlebell: "Kettlebell", cable: "Machine", machine: "Machine" };
  return (gear && WORD[gear]) || "Bodyweight";
}

/** What a row or a card says over its name: its gear, or Cardio or Mobility for what is not a lift. */
export function kindWord(gear: Pictured | null): string {
  if (gear === "cardio") return "Cardio";
  if (gear === "stretch") return "Mobility";
  return gearWord(gear);
}

export const toolOf = (named: string, id = baseId(named)): Pictured | null => (byId(id) ? (gearOf({ id }) ?? "bodyweight") : null);

export function GearIcon({ gear, size, color }: { gear: Pictured; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" {...DECORATIVE}>
      {GEAR[gear].map((d) => (
        <Path key={d} d={d} fill="none" stroke={color} strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  );
}
