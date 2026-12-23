import { categoriesOf, type Category, type Exercise } from "@/data/exercises";

/**
 * The six kinds of exercise the app tells apart by colour and shape: the
 * three lifting families, core, cardio and stretching. Every exercise has
 * one — a lift you create yourself gets it from the movement type you pick —
 * so the shapes never run out. A seventh, the goal, is only for History:
 * goals left the app on 2026-11-25, and their old entries keep their star.
 */
/**
 * `full` is a workout's family only, never an exercise's: a full body day,
 * a bit of everything.
 */
export const LIFT_FAMILIES = ["push", "pull", "legs", "core"] as const;
export type LiftFamily = (typeof LIFT_FAMILIES)[number];
export type Family = LiftFamily | "cardio" | "mobility" | "goal" | "full";


export const FAMILY_LABEL: Record<Family, string> = {
  push: "Push", pull: "Pull", legs: "Legs", core: "Core",
  cardio: "Cardio", mobility: "Mobility", full: "Full body", goal: "Goal",
};

export function cardKicker(family: Family, context?: string) {
  const label = FAMILY_LABEL[family];
  if (!context || context.toLowerCase() === label.toLowerCase()) return label;
  const detail = family === "mobility" ? context.replace(/\s+mobility$/i, "").trim() : context;
  return `${label} · ${detail}`;
}

/** A lift's colour follows its display category, independently of workout slots. */
export const familiesOf = (exercise: Exercise): LiftFamily[] =>
  [...new Set(categoriesOf(exercise).map(colourFamily))];

export const familyOf = (exercise: Exercise | undefined): LiftFamily =>
  (exercise && familiesOf(exercise)[0]) ?? "push";

/** Hinge keeps the lower-body clay; carries keep the trunk-stability clay. */
export const colourFamily = (category: Category): LiftFamily =>
  category === "hinge" ? "legs" : category === "carry" ? "core" : category;
