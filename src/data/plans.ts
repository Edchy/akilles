import { DEFAULT_MOBILITY, QUICK_DAILY, WARMUP } from "@/data/conditioning";
import type { Pattern } from "@/data/exercises";
import { DEFAULT_WORKOUTS, type Entry, type Scheme, type Workout } from "@/data/split";

/**
 * The plans Klay comes with. Everyone starts on Push, pull, legs — three
 * workouts that start small and grow. Push, pull, legs, advanced is the
 * bigger one for someone who already trains: the same three days, with more
 * in each. Kettlebell Flow is one light workout for every day, and Glutes at
 * home one workout for the glutes with a kettlebell and your own weight. All
 * four are there from the start, with any plans you add, and
 * Settings switches between them; the one you leave waits as it was — see
 * `switchLoop` in the store. These are only where they start: once there, a
 * plan is yours to change.
 *
 * The advanced plan is built for dumbbells and kettlebells, with a pull-up
 * bar, dip bars and a leg extension. Each day opens with five minutes of
 * cardio, Daily and the day's mobility, and ends on the everyday stretch. It was six
 * workouts, a first and a second version of each day, until 23 November
 * 2026: trained every day, the doubles gave variety and nothing more, and
 * each lift came round half as often — see `toAdvanced` in storage. Its id
 * is still "pplppl".
 */

export type PlanId = "ppl" | "pplppl" | "kettlebell_flow" | "glutes_home";

export const PLAN_IDS: PlanId[] = ["ppl", "pplppl", "kettlebell_flow", "glutes_home"];

export const PLAN_NAME: Record<PlanId, string> = {
  ppl: "PPL",
  pplppl: "PPL advanced",
  kettlebell_flow: "Kettlebell Flow",
  glutes_home: "Glutes at home",
};

/** The two push-pull-legs plans' names before 9 December 2026, when they were cut short. Frozen. */
export const OLD_PPL_NAMES: Partial<Record<PlanId, string>> = { ppl: "Push, pull, legs", pplppl: "Push, pull, legs, advanced" };

/** The advanced plan's name before 23 November 2026. Frozen. */
export const OLD_PPLPPL_NAME = "Push, pull, legs, twice over";

/** The advanced plan's six days before 23 November 2026. Frozen: read only by old saves. */
export const OLD_PPLPPL_DAYS = ["push_a", "pull_a", "legs_a", "push_b", "pull_b", "legs_b"];

export const PLAN_ABOUT: Record<PlanId, string> = {
  ppl: "Three workouts. They start small and grow as you come back.",
  pplppl: "Three bigger workouts, for when you already train. Dumbbells and kettlebells.",
  kettlebell_flow: "One short workout with a kettlebell, light enough to do every day.",
  glutes_home: "One workout at home for the glutes, with a kettlebell and your own weight.",
};

/** One slot. Its id is its label: labels are unique within each workout. */
const slot = (
  label: string,
  pattern: Pattern,
  exercise: string,
  scheme: Scheme,
  sets?: number,
): Entry => ({
  id: label,
  slot: label,
  pattern,
  options: [exercise],
  scheme,
  ...(sets ? { sets } : {}),
});

/** Five easy minutes to open, nothing to finish. */
const warmup = (machine: string) => ({ open: { machine, minutes: 5 }, close: null });

const PUSH = { kind: "push" as const, cardio: warmup("ski_erg"), warmup: WARMUP.push, mobility: DEFAULT_MOBILITY };
const PULL = { kind: "pull" as const, cardio: warmup("row"), warmup: WARMUP.pull, mobility: DEFAULT_MOBILITY };
const LEGS = { kind: "legs" as const, cardio: warmup("treadmill"), warmup: WARMUP.legs, mobility: DEFAULT_MOBILITY };

/**
 * Three sets for every lift, core and carries included, where Klay usually
 * gives two. Ranges are on the app's even steps. Lifts with a range of their
 * own — curls, raises, core, leg extensions, swings — climb it whatever the
 * slot says. Each keeps the range it had in the six-day plan, so the weights
 * already earned carry on. The ids are the first-version days of the old
 * plan, so swaps made there stay.
 */
const PPLPPL: Workout[] = [
  {
    id: "push_a",
    name: "Push",
    subtitle: "chest, shoulders",
    ...PUSH,
    // The animal routine after the shoulders: floor work, and the get-up.
    extras: [{ id: "animal", part: "start", routine: "animal" }],
    exercises: [
      // First: light enough to warm the shoulders up for the presses after it.
      // The three-way cable raise since 27 December 2026 (it was the DB lateral raise).
      slot("Shoulders", "shoulders", "shoulder_triple", "10-14"),
      slot("Horizontal press", "horizontal_push", "db_bench", "6-10"),
      slot("Vertical press", "vertical_push", "kb_press", "6-10"),
      slot("Bodyweight press", "horizontal_push", "decline_push_up", "volume"),
      slot("Dips", "horizontal_push", "dips", "volume"),
      slot("Abs", "abs", "hollow_hold", "4-8", 3),
    ],
  },
  {
    id: "pull_a",
    name: "Pull",
    subtitle: "back, arms, hips",
    ...PULL,
    exercises: [
      slot("Vertical pull", "vertical_pull", "pullup", "6-10"),
      slot("Row", "horizontal_pull", "db_row", "volume"),
      // The swing here, not on Legs, which has two hinges already. The rower
      // has warmed the hips.
      slot("Swing", "hinge", "kb_swing", "10-14"),
      // The DB biceps triple since 27 December 2026 (it was the hammer curl).
      slot("Biceps", "biceps", "biceps_triple", "10-14"),
      slot("Abs", "abs", "hanging_leg_raise", "10-14", 3),
    ],
  },
  {
    id: "legs_a",
    name: "Legs",
    subtitle: "squat and hinge",
    ...LEGS,
    exercises: [
      slot("Squat", "squat", "goblet_squat", "volume"),
      slot("Hinge", "hinge", "db_rdl", "volume"),
      slot("Single-leg hinge", "hinge", "kb_single_leg_rdl", "8-10"),
      // A hard one to climb to, a step at a time: see the pistol_squat chain.
      slot("Pistol squat", "lunge", "pistol_squat", "6-10"),
      slot("Quads", "quads", "single_leg_ext", "10-14"),
      // A minute each side is a set: two sets, four minutes.
      slot("Carry", "carry", "kb_suitcase_carry", "6-8", 2),
    ],
  },
];

/**
 * Kettlebell Flow, from the Järna Kung Fu app's pass of the same name: six
 * lifts for the whole body, light enough to do every day — done, you could
 * do it all again straight away. One workout, so it simply repeats. The
 * lifts climb the usual way. It opens on Daily, with no cardio and no day
 * warm-up — Daily already loosens what the kung fu mobility did — and ends
 * on the everyday stretch. One bell does it all: the
 * single-leg deadlift is one-armed, the carry one-handed.
 */
const KETTLEBELL_FLOW: Workout[] = [
  {
    id: "kb_flow",
    name: "Kettlebell Flow",
    subtitle: "the whole body, light",
    kind: "full",
    cardio: { open: null, close: null },
    warmup: null,
    mobility: DEFAULT_MOBILITY,
    exercises: [
      // One set, as the pass has it: the legs warm up for what follows.
      slot("Squat", "squat", "kb_goblet_squat", "6-10", 1),
      slot("Press", "vertical_push", "kb_press", "6-10"),
      slot("Single-leg hinge", "hinge", "kb_single_leg_rdl", "6-10"),
      slot("Swing", "hinge", "kb_swing", "10-14"),
      slot("Row", "horizontal_pull", "kb_row", "6-10"),
      // A minute each side is a set: two sets, four minutes.
      slot("Carry", "carry", "kb_suitcase_carry", "6-8", 2),
    ],
  },
];

/**
 * Glutes at home: one workout for the glutes, with one kettlebell and your
 * own weight, on a floor at home. One workout, so it simply repeats.
 *
 * The glutes do two jobs, and the workout trains both: straightening the hip
 * (the swing, the bridge, the one-leg deadlift) and holding the hip and knee
 * steady on one leg (the split squat, the one-leg deadlift). The swing comes
 * first, while you are fresh, since it is the one done fast; the bridge
 * late, since it is safe to take close to tired. The side-lying leg raise
 * closes it for the side of the hip, which the others barely reach. Each is
 * a Klay lift as usual: the bridge held at the top, the split squat paused at
 * the bottom. Harder versions are a swap away: the one-leg bridge or the hip
 * thrust for the bridge, the Bulgarian for the split squat.
 *
 * No cardio at home. It opens on Quick daily and the leg day's mobility
 * (hips and ankles), and ends on the everyday stretch, which is mostly hips.
 */
/** Glutes at home's last slot: added a day after the plan, in save version 32. */
export const SIDE_OF_HIP = "Side of the hip";

const GLUTES_HOME: Workout[] = [
  {
    id: "glutes_home",
    name: "Glutes at home",
    subtitle: "glutes and legs",
    kind: "legs",
    cardio: { open: null, close: null },
    daily: QUICK_DAILY,
    warmup: WARMUP.legs,
    mobility: DEFAULT_MOBILITY,
    exercises: [
      slot("Swing", "hinge", "kb_swing", "10-14"),
      slot("Squat", "squat", "kb_goblet_squat", "6-10"),
      slot("Single leg", "lunge", "bw_split_squat", "6-10"),
      slot("Single-leg hinge", "hinge", "kb_single_leg_rdl", "6-10"),
      // The bell across the hips is the added weight; none to start.
      slot("Bridge", "hinge", "glute_bridge", "10-14"),
      slot(SIDE_OF_HIP, "hamstrings", "side_lying_leg_raise", "10-14"),
    ],
  },
];

/** Each plan's workouts, in the order they come round. */
export const PLANS: Record<PlanId, Workout[]> = {
  ppl: DEFAULT_WORKOUTS,
  pplppl: PPLPPL,
  kettlebell_flow: KETTLEBELL_FLOW,
  glutes_home: GLUTES_HOME,
};
