import { DEFAULT_SCHEME, DEFAULT_WORKOUTS, type Entry } from "@/data/split";

/**
 * How a plan grows: it starts small, and showing up earns more.
 *
 * Everyone starts on Push, Pull, Legs with three lifts each, easy cardio to
 * open and the everyday stretch to close: about forty minutes, every day.
 * The plan is as it is until you change it: nothing is added, and nothing
 * is suggested (17 December 2026: a question after one round, "more
 * exercises?", was tried and dropped, since a suggestion cannot know what
 * you have already swapped in). Before that the plan took a step by
 * itself every three weeks: a fourth lift, a fifth, cardio to finish, the
 * longer stretch. A plan that grew that way keeps what it grew (`added`,
 * `steps`), and starting over puts it back as grown.
 *
 * Only Klay's own Push, Pull and Legs start small.
 */

export type Track = "lift" | "cardio" | "stretch";

/** The routine "a longer stretch" brings. */
export const LONGER_STRETCH = "yoga";

/** How many lifts a starting workout begins with. */
const START_LIFTS = 3;

/** Klay's own workouts, which start small and grow. */
const GROWING = ["push", "pull", "legs"];

const slotsOf = (id: string): Entry[] =>
  (DEFAULT_WORKOUTS.find((w) => w.id === id)?.exercises ?? []).map((e) => ({ ...e }));

/**
 * The slots each starting workout keeps: the first three of its full plan.
 * Read from the plan itself, so changing the plan changes this with it.
 */
export const START_SLOTS: Record<string, string[]> = Object.fromEntries(
  GROWING.map((id) => [id, slotsOf(id).slice(0, START_LIFTS).map((e) => e.id)]),
);

/** A core slot, for a full plan that has none: growth brings one. */
const CORE: Entry = { id: "Abs", slot: "Abs", pattern: "abs", options: ["plank"], scheme: DEFAULT_SCHEME };

/**
 * The slots "one more exercise" adds to each workout, in order: the rest of
 * its full plan, then core if the plan has none.
 */
export const GROWTH_SLOTS: Record<string, Entry[]> = Object.fromEntries(
  GROWING.map((id) => {
    const rest = slotsOf(id).slice(START_LIFTS);
    return [id, rest.some((e) => e.pattern === "abs") ? rest : [...rest, CORE]];
  }),
);
