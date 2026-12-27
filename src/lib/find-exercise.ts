import { chainFor } from "@/data/chains";
import { byId, categoriesOf, PATTERN_ORDER, type Category, type Exercise } from "@/data/exercises";
import { MUSCLE_LABEL, musclesOf, bodyAreasOf, BODY_AREA_MUSCLES, MUSCLE_ALIASES, type BodyArea, type Muscle } from "@/data/exercise-tags";

import { relatedExerciseOrder } from "@/data/exercise-relations";
import { needsOf, type Gear } from "@/data/kit";

import { fullName } from "@/lib/exercise-name";
import { detailTags } from "@/data/exercise-details";
import { difficultyOf, type Difficulty } from "@/data/difficulty";
export { GEAR_NAME } from "@/lib/gear-names";

export const exerciseTags = (exercise: Exercise) => detailTags(exercise.id, exercise);

/** Apply the same selection to lifts, timed moves and cardio before deduplication. */
export function filterByDifficulty<T extends { id: string }>(items: T[], selected: Difficulty | null): T[] {
  return selected ? items.filter(item => difficultyOf(item.id) === selected) : items;
}

// Only the card itself qualifies. Individual levels and moves remain searchable separately.
export type CardFormat = "ladder" | "combo";
export const cardFormat = (e: Exercise): CardFormat | undefined =>
  chainFor(e.id) ? "ladder" : e.combo ? "combo" : undefined;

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
    const aliases = [...(e.aliases ?? []), fullName(e.name)];
    const muscles = musclesOf(e);
    const kinds = exerciseTags(e);
    const has = (hay: string[]) =>
      hay.some((h) => begins(h, whole)) || words.every((w) => hay.some((h) => begins(h, w)));
    // The muscle it is for: the first it lists.
    const forIt = muscles.length > 0 && wordsOf(muscles[0]).some((h) => begins(h, whole));
    // A component is a search route to its combo, never a second name for it.
    const memberMatch = e.combo?.moves.some(move => {
      const member = byId(move.id);
      if (!member) return false;
      const names = [member.name, fullName(member.name), ...(member.aliases ?? [])];
      return has(names);
    });
    const score = singular(squash(fullName(e.name))) === whole ? -2
      : aliases.some(n => singular(squash(n)) === whole) ? -1
      : squash(e.name).startsWith(whole) || forIt
      ? 0
      : has([e.name])
        ? 1
        : has(aliases)
          ? 2
          : has([e.name, ...aliases, ...kinds])
            ? 3
            : memberMatch ? 4 : Infinity;
    return !Number.isFinite(score) ? [] : [{ e, score }];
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
    all.some((e) => [e.name, fullName(e.name), ...(e.aliases ?? [])].some((n) => singular(squash(n)) === want))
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
