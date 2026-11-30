import { categoriesOf, type Exercise, type Pattern } from "@/data/exercises";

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
export type Family = "push" | "pull" | "legs" | "core" | "cardio" | "mobility" | "goal" | "full";

const BY_PATTERN: Record<Pattern, Family> = {
  horizontal_push: "push",
  vertical_push: "push",
  chest_iso: "push",
  triceps: "push",
  shoulders: "push",
  horizontal_pull: "pull",
  vertical_pull: "pull",
  biceps: "pull",
  squat: "legs",
  hinge: "legs",
  lunge: "legs",
  quads: "legs",
  hamstrings: "legs",
  calves: "legs",
  jump: "legs",
  abs: "core",
  carry: "core",
};

/** The family a movement type belongs to. */
export const familyOfPattern = (pattern: Pattern): Family => BY_PATTERN[pattern] ?? "push";

/** A lift's colour follows its display category, independently of workout slots. */
export const familyOf = (exercise: Exercise | undefined): Family =>
  exercise ? colourFamily(categoriesOf(exercise)[0]) : "push";

/** Hinge keeps the lower-body clay; carries keep the trunk-stability clay. */
export const colourFamily = (category: import("@/data/exercises").Category): Family =>
  category === "hinge" ? "legs" : category === "carry" ? "core" : category;
