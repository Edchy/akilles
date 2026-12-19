import { CATEGORY_LABEL, categoriesOf, PATTERN_ORDER, type Category, type Exercise } from "@/data/exercises";
import { MOVEMENT_LABEL, MUSCLE_LABEL, movementsOf, musclesOf, bodyAreasOf, BODY_AREA_LABEL, BODY_AREA_MUSCLES, MUSCLE_ALIASES, type BodyArea, type Muscle } from "@/data/exercise-tags";

import { relatedExerciseOrder } from "@/data/exercise-relations";
import { needsOf, type Gear } from "@/data/kit";

export const GEAR_NAME: Record<Gear, string> = {
  barbell: "Barbell", dumbbells: "Dumbbells", kettlebell: "Kettlebell", cable: "Cable",
  machine: "Machine", pullup_bar: "Pull-up bar", bench: "Bench", gym: "Gym",
  resistance_band: "Resistance band", band_anchor: "Band anchor", stability_ball: "Stability ball",
  medicine_ball: "Medicine ball", slam_ball: "Slam ball", rings: "Rings",
  suspension_trainer: "Suspension trainer", parallel_bars: "Parallel bars", ab_wheel: "Ab wheel",
};

export const exerciseTags = (exercise: Exercise): string[] => [...new Set([
  ...categoriesOf(exercise).map((c) => CATEGORY_LABEL[c]),
  ...bodyAreasOf(exercise).map((area) => BODY_AREA_LABEL[area]),
  ...musclesOf(exercise).map((muscle) => MUSCLE_LABEL[muscle]),
  ...(exercise.bodyweight ? ["Bodyweight"] : []),
  ...(needsOf(exercise).length ? needsOf(exercise).map((g) => GEAR_NAME[g]) : ["No equipment"]),
])];

/**
 * Finding an exercise by what you would call it. Add exercise's search box,
 * kept here so it can be tested without a screen.
 */

/** Lower case, letters and digits only: "Pull-ups" and "pullups" are one word. */
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** "Squats" finds Squat; "press" and "abs" stay as they are. */
const singular = (s: string) =>
  s.length >= 4 && s.endsWith("s") && !s.endsWith("ss") ? s.slice(0, -1) : s;

/** Within a family, presses together, then rows, and so on. */
export const byMovement = (a: Exercise, b: Exercise) =>
  PATTERN_ORDER.indexOf(a.patterns[0]) - PATTERN_ORDER.indexOf(b.patterns[0]) ||
  relatedExerciseOrder(a) - relatedExerciseOrder(b);

/**
 * Whether `typed` (squashed) begins a word of `text`: "tri" finds Triceps
 * and not hamsTRIngs; "pullup" finds Assisted pull-up, since the words of a
 * name run together the way they are typed. (Until 19 December 2026 a match
 * anywhere inside a word counted, so "tri" brought every hamstring curl.)
 */
const begins = (text: string, typed: string): boolean => {
  const parts = text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return parts.some((_, i) => parts.slice(i).join("").startsWith(typed));
};

/**
 * Everything that matches what was typed, best first: a name that starts
 * with it, or an exercise for the muscle it names ("tricep" puts Rope
 * pushdown beside Triceps pushdown); then a name that has it, then an other
 * name (an alias), then anything it says about the exercise: a muscle it
 * also works, its movement, its equipment. Words match from their start.
 */
export function searchExercises(all: Exercise[], typed: string): Exercise[] {
  const whole = singular(squash(typed));
  if (!whole) return [];
  const words = typed.split(/\s+/).map(squash).filter(Boolean).map(singular);
  const wordsOf = (m: Muscle) => [m, MUSCLE_LABEL[m], ...(MUSCLE_ALIASES[m] ?? [])];
  const scored = all.flatMap((e) => {
    const aliases = e.aliases ?? [];
    const muscles = musclesOf(e);
    const kinds = [
      ...movementsOf(e).map((p) => MOVEMENT_LABEL[p]),
      ...muscles.flatMap(wordsOf),
      ...exerciseTags(e),
    ];
    const has = (hay: string[]) =>
      hay.some((h) => begins(h, whole)) || words.every((w) => hay.some((h) => begins(h, w)));
    // The muscle it is for: the first it lists.
    const forIt = muscles.length > 0 && wordsOf(muscles[0]).some((h) => begins(h, whole));
    const score = squash(e.name).startsWith(whole) || forIt
      ? 0
      : has([e.name])
        ? 1
        : has(aliases)
          ? 2
          : has([e.name, ...aliases, ...kinds])
            ? 3
            : -1;
    return score < 0 ? [] : [{ e, score }];
  });
  return scored.sort((a, b) => a.score - b.score || byMovement(a.e, b.e)).map((x) => x.e);
}

/**
 * Already has this name, or one of its other names — give or take spaces,
 * case, hyphens and a plural: "pull ups" is the Pull-up.
 */
export const hasName = (all: Exercise[], typed: string) => {
  const want = singular(squash(typed));
  return (
    !!want &&
    all.some((e) => [e.name, ...(e.aliases ?? [])].some((n) => singular(squash(n)) === want))
  );
};

export type LibraryFilters = { category?: Category; areas?: BodyArea[]; muscles?: Muscle[]; equipment?: (Gear | "none")[] };

/** OR within one filter, AND between movement, body area, muscle, equipment and search. */
export function filterExercises(all: Exercise[], filters: LibraryFilters, query = ""): Exercise[] {
  const requestedMuscles = filters.muscles ?? [];
  const muscles = requestedMuscles.filter((m) => !filters.areas?.length ||
    filters.areas.some((area) => BODY_AREA_MUSCLES[area].includes(m)));
  const scoped = all.filter((ex) => {
    const gear = needsOf(ex);
    return (!filters.category || categoriesOf(ex).includes(filters.category)) &&
      (!filters.areas?.length || filters.areas.some((area) => bodyAreasOf(ex).includes(area))) &&
      (!requestedMuscles.length || muscles.some((m) => musclesOf(ex).includes(m))) &&
      (!filters.equipment?.length || filters.equipment.some((g) => g === "none" ? gear.length === 0 : gear.includes(g)));
  });
  return query.trim() ? searchExercises(scoped, query) : scoped.sort(byMovement);
}
