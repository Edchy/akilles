import { EXTENDED } from "@/data/activities";

/**
 * Cardio and mobility: the work that bookends the lifting.
 *
 * These are pools, not programmes. A session opens with one cardio block —
 * then, on a day that presses, the shoulder warm-up — and closes with another
 * plus mobility. Each workout says which machine and
 * routine fill its blocks, and how long each cardio block runs — see
 * `CardioBlock` and `Workout` in `split.ts`. Out of the box every workout
 * opens on the treadmill, finishes on the ski-erg and ends on the everyday
 * stretch.
 *
 * Neither kind climbs a rep ladder. Cardio progresses by covering more ground
 * in the same fixed minutes, or — on a machine with a set distance — by
 * covering that distance faster. Either way you are only ever racing your own
 * last go on that machine. Mobility does not progress at all; it is a checklist.
 */

/** What a machine measures, and in what unit the number is entered. */
type CardioMetric = {
  /** Unit the distance is entered and stored in. */
  unit: "km" | "m" | "skips" | "reps";
  /** Decimals shown and accepted. Metres are whole; kilometres are fine. */
  decimals: number;
  /** Nudge size for the +/- steppers. */
  step: number;
};

const KM: CardioMetric = { unit: "km", decimals: 2, step: 0.05 };
// Five minutes on a rower or ski-erg is a four-figure distance — step it in hundreds.
const METRES: CardioMetric = { unit: "m", decimals: 0, step: 100 };
// Skipping counts turns of the rope, if you count them at all.
const SKIPS: CardioMetric = { unit: "skips", decimals: 0, step: 10 };

export type CardioExercise = {
  id: string;
  name: string;
  aliases?: string[];
  /** How far you got, in this machine's own unit. */
  metric: CardioMetric;
  /** Shown once on the screen. Keep it short. */
  cue?: string;
  /**
   * Run a set distance and time it, rather than a set time and measure it.
   * In the machine's own unit. Only the default: each workout can change it,
   * or switch the block to the clock.
   */
  distance?: number;
  /**
   * Nothing to enter: the minutes count down on the card, and running out is
   * done — see `onTheClock`. For cardio with no machine to read a number off.
   */
  clock?: boolean;
  /** Set false to bench a machine without losing its records. */
  enabled?: boolean;
};

/**
 * The cardio pool. First is the default for the opening block; the closing
 * block's default is named separately below, since ski-erg after legs is a
 * different job from a treadmill before them.
 */
export const CARDIO: CardioExercise[] = [
  { id: "treadmill", name: "Treadmill", metric: KM, distance: 1, cue: "Look ahead and let your arms move naturally. Use the rails for balance when needed." },
  { id: "row", name: "Rowing machine", aliases: ["rower"], metric: METRES, cue: "Legs, back, arms — then the reverse." },
  { id: "ski_erg", name: "Ski-erg", metric: METRES, cue: "Hinge at the hips, finish past the pockets." },
  { id: "bike", name: "Stationary bike", aliases: ["bike"], metric: KM },
  { id: "assault_bike", name: "Air bike", aliases: ["assault bike"], metric: KM, cue: "Arms and legs, same effort." },
  { id: "stair", name: "Stair climber", metric: KM, cue: "Stand upright. Use the rails for balance without leaning your weight on them." },
  { id: "elliptical", name: "Elliptical", metric: KM },
];

/**
 * Cardio that needs no machine, for away from the gym: it opens a workout in
 * place of the machine there. Not in the machine pool, so a gym's list is
 * never longer for it. With no machine to read a number off, each is just a
 * clock counting down the minutes — see `onTheClock`.
 */
export const AWAY_CARDIO: CardioExercise[] = [
  { id: "outdoor", name: "Walk or jog outside", metric: KM, clock: true, cue: "Out of the door, and back when the time is up." },
  { id: "skipping", name: "Jump rope", aliases: ["skipping rope"], metric: SKIPS, cue: "Small hops on the balls of your feet." },
  { id: "jumping_jacks", name: "Jumping jacks", metric: { unit: "reps", decimals: 0, step: 10 } },
];

/**
 * Cardio done against the clock alone, with nothing to enter: marked so, or
 * counted in skips or reps — nobody counts five minutes of skips, so a count
 * is never asked for. Its block is always minutes, never a set distance.
 * (Their unit stays, so counts entered before still read right in history.)
 */
export const onTheClock = (machine: CardioExercise): boolean =>
  machine.clock === true || machine.metric.unit === "skips" || machine.metric.unit === "reps";

/** The two ends of a session a cardio block can sit at. */
export type CardioEnd = "open" | "close";

/**
 * How hard to go, by where the block sits rather than which machine it is:
 * a warm-up readies you for the lifts, so it is never a race. A machine's own
 * `cue` is only ever about how to use it.
 */
export const EFFORT: Record<CardioEnd, string> = {
  open: "Start easy. Finish at a pace where talking gets a little hard.",
  close: "Steady, then pick it up at the end if you have it left.",
};

/** The machine each end of a workout uses until you choose another. */
export const CARDIO_DEFAULT: Record<CardioEnd, string> = {
  open: "treadmill",
  close: "ski_erg",
};

/** How long a cardio block on the clock runs, in minutes, unless a workout says otherwise. */
export const CARDIO_MINUTES = 5;

/**
 * One cardio block as a workout has it: the machine, and how long.
 *
 * Leave both lengths out and the machine's own default is used — its set
 * distance if it has one, else `CARDIO_MINUTES` on the clock. Set `course`
 * to time a distance, or `minutes` to measure one; `course` wins if both are.
 */
export type CardioBlock = {
  machine: string;
  /** Timed over this distance, in the machine's unit. */
  course?: number;
  /** Or: the distance covered in this many minutes is the score. */
  minutes?: number;
};

/** A block's length, worked out: exactly one of the two is set. */
export type CardioLength = { course: number; minutes?: undefined } | { minutes: number; course?: undefined };

/** How long a block on this machine runs — its own setting, else the machine's default. */
export const lengthOf = (
  machine: CardioExercise,
  block?: Pick<CardioBlock, "course" | "minutes">,
): CardioLength => {
  if (onTheClock(machine)) return { minutes: block?.minutes ?? CARDIO_MINUTES };
  if (block?.course !== undefined) return { course: block.course };
  if (block?.minutes !== undefined) return { minutes: block.minutes };
  return machine.distance !== undefined ? { course: machine.distance } : { minutes: CARDIO_MINUTES };
};

/**
 * The distance a block starts on when switched from the clock to a set
 * distance: the machine's own, else a round number in its unit.
 */
export const defaultCourse = (machine: CardioExercise): number =>
  machine.distance ?? (machine.metric.unit === "km" ? 1 : machine.metric.unit === "m" ? 1000 : 100);

/**
 * A stretch the app knows: its picture, a how-to guide — both keyed by this id —
 * and the hold it starts with when added to a routine.
 *
 * Only stretches with pictures belong here (see
 * `data/clay.ts`); one you type in yourself is just a name and a time, and shows a placeholder.
 */
export type Stretch = {
  id: string;
  name: string;
  aliases?: string[];
  /**
   * Seconds to hold when first added. Per side, when `perSide`. For a move
   * done for reps, roughly how long they take — see `secondsFor`.
   */
  seconds: number;
  perSide?: boolean;
  /**
   * Done for a count rather than held: a band pull-apart is 15 slow reps, not
   * a minute on a clock. Per side, when `perSide`. Its card has no timer —
   * you say when you're done.
   */
  reps?: number;
  /** One line on the card. Keep it short. */
  cue?: string;
};

/** Every stretch on offer, roughly hips first and upper body last, then the warm-up moves. */
export const STRETCHES: Stretch[] = [
  { id: "couch", name: "Couch stretch", seconds: 60, perSide: true, cue: "Tuck the tailbone and squeeze the glute, then rise tall." },
  { id: "worlds_greatest", name: "World's greatest stretch", seconds: 30, perSide: true, cue: "Elbow toward the instep, then turn the chest open." },
  { id: "figure_four", name: "Figure-four stretch", seconds: 45, perSide: true, cue: "Ankle just above the knee. Draw the supporting thigh in gently." },
  { id: "seated_hamstring", name: "Seated hamstring stretch", seconds: 30, perSide: true, cue: "Fold from the hips, not the back." },
  { id: "standing_hip_flexor", name: "Standing hip flexor stretch", seconds: 30, perSide: true, cue: "Tuck the tailbone, squeeze the glute, then shift forward." },
  { id: "forward_fold", name: "Standing forward fold", seconds: 45, cue: "Let the head and arms hang." },
  { id: "calf_wall", name: "Standing wall calf stretch", aliases: ["calf stretch"], seconds: 30, perSide: true, cue: "Back heel down, back knee straight." },
  { id: "supine_twist", name: "Supine spinal twist", aliases: ["lying twist"], seconds: 45, perSide: true, cue: "Knee across, shoulders stay down." },
  { id: "knees_to_chest", name: "Knees to chest", seconds: 45, cue: "Hands under the knees, not over." },
  { id: "cat_cow", name: "Cat–cow", seconds: 60, cue: "Slow. One breath per position." },
  { id: "childs_pose", name: "Child's pose", seconds: 60, cue: "Breathe into the back of the ribs." },
  { id: "chest_opener", name: "Shoulder pass-throughs", aliases: ["chest and shoulder opener"], seconds: 45, cue: "Light stick, wide grip. Slowly reach up and back within your range." },
  { id: "lat_wall", name: "Lat stretch on a wall", seconds: 30, perSide: true, cue: "Rest one forearm on the wall and ease your hips back until you feel your side lengthen." },
  { id: "cross_body", name: "Cross-body shoulder stretch", seconds: 30, perSide: true, cue: "Pull the arm across at chest height." },
  // Every warm-up opens with these two: the legs and hips, whatever the day.
  // Keep the pulse small enough to control both directions.
  { id: "wide_stance", name: "Wide squat pulses", aliases: ["wide stance"], seconds: 60, reps: 50, cue: "Feet wide, knees tracking over toes. Rise and lower a little under control." },
  { id: "side_stance", name: "Lateral lunge pulses", aliases: ["side stance"], seconds: 30, perSide: true, cue: "Sit to one side. Make small, controlled pulses with the bent leg." },
  // A leg day's: the legs moving through what they are about to do.
  { id: "leg_swing", name: "Front-to-back leg swings", aliases: ["leg swings"], seconds: 30, reps: 10, perSide: true, cue: "Hold a support. Swing one leg forward and back without rocking your trunk." },
  { id: "bodyweight_squat", name: "Bodyweight squat", seconds: 30, reps: 10, cue: "Sit down slowly, pause at the bottom, stand up." },
  // A push or pull day's: to ready the shoulders, not to stretch them.
  { id: "ball_shoulder", name: "Shoulder ball massage at wall", aliases: ["ball on the wall"], seconds: 45, perSide: true, cue: "Ball under the front of the shoulder. Lean in and roll slowly." },
  { id: "band_pull_apart", name: "Band pull-apart", seconds: 45, reps: 15, cue: "Arms straight, squeeze the shoulder blades together." },
  { id: "band_external_rotation", name: "Anchored band external rotation", aliases: ["band external rotation"], seconds: 30, reps: 12, perSide: true, cue: "Elbow pinned to your side. Turn the hand out slowly." },
  // The same job with nothing to hold, for away from the gym.
  { id: "arm_circles", name: "Arm circles", seconds: 30, cue: "Arms straight out. Small circles, then bigger." },
  { id: "wall_slide", name: "Wall slide", seconds: 30, reps: 10, cue: "Slide your arms up and down slowly. Stop before your ribs flare." },
  { id: "prone_y_raise", name: "Prone Y-raise", aliases: ["lying y-raise"], seconds: 30, reps: 10, cue: "Face down, arms in a Y, thumbs up. Lift them off the floor." },
  // Shoulder blades for pressing, the upper back for pulling.
  { id: "scapular_pushup", name: "Scapular push-up", seconds: 30, reps: 10, cue: "Arms straight. Let the chest sink between the shoulders, then push it away." },
  { id: "thread_needle", name: "Thread the needle", seconds: 30, perSide: true, cue: "On hands and knees. Slide one arm under the other; the hips stay over the knees." },
  // Yoga: slow holds for the spine, hips and hamstrings.
  { id: "downward_dog", name: "Downward-facing dog", aliases: ["downward dog"], seconds: 45, cue: "Hips high, back long. Bend the knees as much as you need." },
  { id: "low_lunge", name: "Low lunge", aliases: ["half-kneeling hip flexor stretch", "kneeling hip flexor stretch"], seconds: 30, perSide: true, cue: "Back knee down, tailbone tucked. Ease the hips forward, chest up." },
  { id: "pigeon", name: "Pigeon pose", aliases: ["pigeon"], seconds: 45, perSide: true, cue: "Front shin angled, back leg long. Fold forward only if the knee feels nothing." },
  { id: "cobra", name: "Cobra pose", aliases: ["cobra"], seconds: 30, cue: "Face down, hands under the shoulders. Lift the chest; the hips stay down." },
  // Kung fu: loosening the legs and hips the way a class starts — from
  // Järna Kung Fu, beside the wide and side stance above.
  { id: "knee_circles", name: "Standing hip circles", aliases: ["knee circles"], seconds: 45, reps: 10, perSide: true, cue: "Stand tall, hands on hips. Circle one knee slowly, then reverse." },
  { id: "hamstring_bounce", name: "Forward fold pulses", aliases: ["hamstring bounces"], seconds: 45, cue: "Knees soft. Hinge forward and ease back a little without bouncing." },
  { id: "front_kick_swing", name: "Straight-leg front kicks", aliases: ["front kick swings"], seconds: 45, reps: 10, perSide: true, cue: "Arms out, back straight. Swing the straight leg up, then lower it slowly." },
  // Daily's: the hips on the floor, then standing, then kicking — for a high
  // kick and the splits.
  { id: "hip_switch", name: "90/90 hip switches", seconds: 45, reps: 8, cue: "Sit tall. Turn both knees up through center and lower slowly to the other side." },
  // The hip turning in: the range most people lack, and a small one at first.
  // Left and right in turn, not one side then the other: one minute, eight a side.
  { id: "hip_ir", name: "Seated hip internal rotation", seconds: 60, reps: 16, cue: "Feet wide and flat. Fold one knee in toward the other foot, slowly, then back. Left, right, in turn." },
  { id: "hip_opener", name: "90/90 hip get-up", aliases: ["dynamic hip opener", "90/90 hip lift and kneel", "90/90 hip lift"], seconds: 45, reps: 8, perSide: true, cue: "From 90/90, press through your front shin and squeeze your glutes to rise onto both knees. Lower slowly." },
  { id: "kickups", name: "Rocking stretch sequence", aliases: ["kick-ups and stretches"], seconds: 90, cue: "Rock gently onto your upper back. Sit up, pause, then fold into a stretch." },
  { id: "box_stretch", name: "Elevated leg stretch", aliases: ["leg up on a box"], seconds: 45, perSide: true, cue: "Heel on a low box. Lean in. Halfway, step down and reset with the box at your side." },
  { id: "side_kick_swing", name: "Lateral leg swings", aliases: ["side kick swings"], seconds: 30, reps: 10, perSide: true, cue: "Hold on to something. Swing the straight leg up to the side, then lower it slowly." },
  // A leg day's: the ankles and the bottom of the squat.
  { id: "ankle_rock", name: "Knee-to-wall ankle rocks", seconds: 30, reps: 10, perSide: true, cue: "Foot close to the wall. Glide the knee over the second toe, heel down." },
  // The end of the day: the inner thighs and the spine, held while warm.
  { id: "frog", name: "Frog stretch", seconds: 45, cue: "On hands and knees, knees wide. Ease the hips back; the back stays flat." },
  { id: "seated_twist", name: "Seated spinal twist", aliases: ["seated twist"], seconds: 30, perSide: true, cue: "Sit tall, one knee crossed over. Turn from the middle of the back, eyes last." },
  { id: "goblet_hold", name: "Goblet squat hold", seconds: 60, cue: "Light bell at the chest. Sit between your heels. Stand up for a breath if you need one." },
];

export const ROUTINE_MOVES: Stretch[] = [...STRETCHES, ...EXTENDED];
// Retain the original IDs for logs, playback and saved routines. Only merge
// rows at discovery time, after applying the current filters.
export function movementId(id: string): string {
  if (id === "bodyweight_squat") return "bw_squat";
  if (id === "kneeling_hip") return "low_lunge";
  return id;
}

export function distinctMoves<T extends { id: string }>(moves: T[], shown: { id: string }[] = []): T[] {
  const seen = new Set(shown.map(m => movementId(m.id)));
  return moves.filter(move => {
    const id = movementId(move.id);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}
export const stretchById = (id: string): Stretch | undefined => ROUTINE_MOVES.find((s) => s.id === id);

/** A rep, at the slow pace a warm-up move is done at. */
const SECONDS_PER_REP = 3;

/** Roughly how long a move done for reps takes: a rep every few seconds. */
export const secondsFor = (reps: number): number => toStep(reps * SECONDS_PER_REP);

/** How far − and + move a hold, and the range it stays within. */
export const HOLD_STEP = 15;

/**
 * Every move's time is a whole step of `HOLD_STEP` — 15, 30, 45, 60 — never
 * 18 or 36: easy to read on the clock, and the same steps as changing it.
 * The nearest step, and never less than one.
 */
export const toStep = (seconds: number): number => Math.max(HOLD_STEP, Math.round(seconds / HOLD_STEP) * HOLD_STEP);
export const HOLD_RANGE = { min: 15, max: 180 } as const;

export type MobilityMove = {
  /** Unique within its routine. */
  id: string;
  /**
   * The stretch this is, for its picture and guide. Absent for one you typed in
   * yourself, which shows a placeholder.
   */
  stretch?: string;
  name: string;
  /** Seconds to hold. Doubled in effect when `perSide` — it is per side. */
  seconds: number;
  /** Held on each side in turn, so the block is twice this long. */
  perSide?: boolean;
  /** Done for this many reps rather than held — see `Stretch`. `seconds` is then how long they take. */
  reps?: number;
  cue?: string;
  /**
   * What you have changed on this move yourself: its time (or reps), its
   * sides. Only those are yours; everything else follows the app as it is
   * updated — see `liveMove`. Absent on a move saved before this was kept.
   */
  mine?: { time?: true; sides?: true };
};

/** The id a move's picture and guide are found under. */
export const pictureOf = (move: MobilityMove): string => move.stretch ?? move.id;

/**
 * Seconds before a move starts, for the few that need more than a moment to
 * get set: to get to a bar, to pick up a band or a bell, or to let the grip
 * come back after a hang. Everything else gets the routine's usual few
 * seconds. Keyed by the picture's id, so copies in a save get it too.
 */
const SETUP_SECONDS: Record<string, number> = {
  // No extra wait for the dead hang: it opens the routine, and its name and
  // the count-in already give the moment to step up to the bar.
  // Straight after the dead hang: the hands need a rest before the bar again.
  scap_pullup: 15,
  band_pull_apart: 10,
  band_external_rotation: 10,
  goblet_hold: 15,
  turkish_get_up: 15,
};

/** How long to get set before a move, if it needs longer than the usual moment. */
export const setupOf = (move: MobilityMove): number => SETUP_SECONDS[pictureOf(move)] ?? 0;

/**
 * The few moves that grow, like a lift: held to the end of the clock, the
 * next time is `step` seconds longer, up to `to`. Cut short — paused and moved
 * on, so the side is skipped — it stays where it was. The time each has
 * reached is kept in the save, by picture id — see `SessionState.drills`.
 */
export const GROWS: Record<string, { step: number; to: number }> = {
  // A warm-up, before pull-ups: a minute wakes the grip without spending it.
  // The pull-up chain's own dead hang is the one that keeps climbing.
  dead_hang: { step: 5, to: 60 },
};

/** A stretch from the library as a hold in a routine, with its own times unless told otherwise. */
export const holdOf = (
  stretch: Stretch,
  id: string = stretch.id,
  overrides: Partial<Pick<MobilityMove, "seconds" | "perSide">> = {},
): MobilityMove => ({
  id,
  stretch: stretch.id,
  name: stretch.name,
  seconds: stretch.seconds,
  ...(stretch.perSide ? { perSide: true } : {}),
  ...(stretch.reps ? { reps: stretch.reps } : {}),
  ...(stretch.cue ? { cue: stretch.cue } : {}),
  ...overrides,
});

const hold = (id: string, overrides?: Partial<Pick<MobilityMove, "seconds" | "perSide">>) =>
  holdOf(stretchById(id)!, id, overrides);

export type MobilityRoutine = {
  id: string;
  name: string;
  /** What it is for, in lower case. A few words. */
  subtitle: string;
  moves: MobilityMove[];
  enabled?: boolean;
  /**
   * Where it goes: "warmup" for mobility, done before the lifts to get you
   * moving; absent for stretches, done at the end. Built-ins are told apart
   * by id — see `routineUse`.
   */
  use?: RoutineUse;
};

/** Mobility opens a workout; stretches close it. */
export type RoutineUse = "warmup" | "end";

/** Whether a routine is mobility, for the warm-up, or stretches, for the cool-down. */
export const routineUse = (routine: Pick<MobilityRoutine, "id" | "use">): RoutineUse => {
  if (routine.use) return routine.use;
  const id = routine.id.replace(/:away$/, "");
  return (Object.values(WARMUP) as string[]).includes(id) || id.startsWith(SHOULDER_WARMUP) ? "warmup" : "end";
};

/** Your changes to a built-in routine: its name, its holds. Kept beside it, so it can be put back. */
export type MobilityEdit = { name?: string; moves?: MobilityMove[] };

/** The routine every workout ends on until you choose another. */
export const DEFAULT_MOBILITY = "everyday";

/**
 * The warm-ups, one for each kind of day, each readying what that day works:
 * the upper back and shoulders on a push day, the lats and upper back on a
 * pull day, the hips and ankles on a leg day. A workout opens with its
 * day's, straight after the cardio, unless it has one of its own.
 */
export const WARMUP = { push: "warmup_push", pull: "warmup_pull", legs: "warmup_legs" } as const;
export type WarmupDay = keyof typeof WARMUP;

/**
 * Routines the PPLPPL plan had of its own for a day, folded on 2026-11-19
 * into the day warm-ups and the everyday stretch — each id and the one that
 * took its place. Read only by the save migration.
 */
export const RETIRED_PPLPPL: Record<string, string> = {
  pplppl_push: "warmup_push",
  pplppl_pull: "warmup_pull",
  pplppl_legs: "warmup_legs",
  pplppl_push_end: "everyday",
  pplppl_pull_end: "everyday",
  pplppl_legs_end: "everyday",
};

/** Routine-only moves can share a lift's illustration and guide. */
const drill = (
  id: string,
  name: string,
  dose: Pick<MobilityMove, "seconds" | "perSide" | "reps">,
  cue: string,
): MobilityMove => ({ id, name, ...dose, cue });

/** A library stretch done for a count rather than held. */
const forReps = (id: string, reps: number, seconds?: number): MobilityMove => ({
  ...hold(id),
  reps,
  seconds: seconds === undefined ? secondsFor(reps) : toStep(seconds),
});

/**
 * The general warm-up of four moves, retired on 25 November 2026 for Daily,
 * which does all it did and more. Read only by old saves and sessions.
 */
export const EVERYDAY_WARMUP = "warmup";

/**
 * Daily: the one routine every workout opens with, after the cardio and
 * before the day's own. About ten minutes to get limber — the spine, then the
 * hips on the floor, then standing, then kicking — done every day, so it
 * warms you up and, over the weeks, makes you supple: a high kick, the
 * splits. Each move is one of the best at what it does.
 */
export const DAILY = "daily";

/**
 * Daily's short version, for the easy plan: four of its moves, about three
 * minutes. The whole of Daily is ten, too long for someone starting out who
 * has the day's own mobility still to come.
 */
export const QUICK_DAILY = "daily_quick";

/** Retired for the day warm-ups. Read only by old saves and sessions. */
const SHOULDER_WARMUP = "shoulder_warmup";

/**
 * The built-in routines: one, and a good one. The best of the stretches for
 * someone who lifts — hips, hamstrings, glutes, chest and back — in about seven
 * minutes. Every hold has a picture and a guide. Change it in Plan, or make
 * routines of your own for particular days.
 */
export const MOBILITY: MobilityRoutine[] = [
  {
    // After the lifting, while the muscles are warm and stretch furthest: a
    // few long holds for the hips, the inner thighs, the backs of the legs
    // and the spine.
    id: DEFAULT_MOBILITY,
    name: "Everyday stretch",
    subtitle: "deep holds for the hips, legs and spine, while you're warm",
    moves: [hold("couch"), hold("pigeon"), hold("frog"), hold("seated_hamstring"), hold("seated_twist")],
  },
  {
    id: DAILY,
    name: "Daily",
    subtitle: "to get limber, every day: hips, legs and spine",
    use: "warmup",
    moves: [
      { ...forReps("cat_cow", 6, 30), cue: "Slow, one breath each way. Gets your whole spine moving." },
      { ...forReps("worlds_greatest", 3), seconds: 30, cue: "Elbow toward the instep, then turn the chest open. Slow and unhurried." },
      hold("hip_switch"),
      hold("hip_ir"),
      hold("hip_opener"),
      hold("kickups"),
      hold("wide_stance"),
      hold("side_stance"),
      hold("box_stretch"),
      { ...forReps("front_kick_swing", 10), seconds: 30 },
      hold("side_kick_swing"),
    ],
  },
  {
    id: QUICK_DAILY,
    name: "Quick daily",
    subtitle: "four moves to get limber, about three minutes",
    use: "warmup",
    moves: [
      { ...forReps("cat_cow", 6, 30), cue: "Slow, one breath each way. Gets your whole spine moving." },
      { ...forReps("worlds_greatest", 3), seconds: 30, cue: "Elbow toward the instep, then turn the chest open. Slow and unhurried." },
      hold("hip_switch"),
      { ...forReps("front_kick_swing", 10), seconds: 30 },
    ],
  },
  {
    id: WARMUP.push,
    name: "Push mobility",
    subtitle: "the shoulders, before you press",
    moves: [
      { ...forReps("wall_slide", 10), cue: "Back, head and arms against a wall. Slide the arms up to the ceiling, then down." },
      hold("band_pull_apart"),
      hold("band_external_rotation"),
    ],
  },
  {
    id: WARMUP.pull,
    name: "Pull mobility",
    subtitle: "the lats and the upper back, before you pull",
    moves: [
      // One hang that grows: see `GROWS`.
      drill("dead_hang", "Dead hang", { seconds: 45 }, "Hang relaxed, arms straight, shoulders gently down. Breathe."),
      drill("scap_pullup", "Scapular pull-up", { seconds: 30, reps: 8 }, "Arms straight. Pull the shoulders down away from the ears, then let them rise."),
      forReps("thread_needle", 6),
    ],
  },
  {
    id: WARMUP.legs,
    name: "Leg mobility",
    subtitle: "the ankles and the squat, before you squat",
    moves: [
      hold("ankle_rock"),
      hold("goblet_hold"),
    ],
  },
  {
    id: "yoga",
    name: "Yoga flow",
    subtitle: "spine, hips and hamstrings",
    moves: [
      hold("cat_cow", { seconds: 45 }),
      hold("downward_dog"),
      hold("low_lunge"),
      hold("pigeon"),
      hold("cobra"),
      hold("childs_pose"),
      hold("supine_twist"),
    ],
  },
  {
    id: "kung_fu",
    name: "Kung fu mobility",
    subtitle: "legs and hips, the way a kung fu class starts",
    use: "warmup",
    moves: [hold("knee_circles"), hold("wide_stance"), hold("hamstring_bounce"), hold("side_stance"), hold("front_kick_swing")],
  },
  {
    // On all fours and on the floor, like an animal: the spine, shoulders
    // and wrists, for fun, and the get-up to finish.
    id: "animal",
    name: "Animal",
    subtitle: "crawl, arch, push and get up, on the floor",
    use: "warmup",
    moves: [
      drill("back_bend", "Back bend", { seconds: 45 }, "Only use a familiar, comfortable bridge after warming up. Lower slowly and rest between attempts."),
      drill("alligator_crawl", "Alligator crawl", { seconds: 30, reps: 10 }, "Reach one hand forward as the opposite knee comes toward the elbow on its side. Keep your hips steady."),
      drill("cobra_pushup", "Cobra push-up", { seconds: 30, reps: 8 }, "Lower to the floor, lift the chest gently, then lower again before pressing back to plank."),
      // The drill shares the lift's guide and demonstration.
      drill("turkish_get_up", "Turkish get-up", { seconds: 75, reps: 1, perSide: true }, "Slowly, one each side. A light bell or none: eyes on the hand, arm straight, up and back down."),
    ],
  },
];

// Additional drill cards are reachable inside routines but have no standalone library row.
export const routineDrills = new Map(
  MOBILITY.flatMap(r => r.moves).filter(m => !m.stretch).map(m => [m.id, m]),
);

/**
 * Away from a gym there is no band, bar or kettlebell: each move that needs
 * one becomes one that needs nothing and does the same job.
 */
const AWAY = ":away";
const AWAY_SWAP: Record<string, string> = {
  band_pull_apart: "prone_y_raise",
  band_external_rotation: "wall_slide",
  dead_hang: "lat_wall",
  scap_pullup: "prone_y_raise",
  goblet_hold: "bodyweight_squat",
};

/** The version of a routine that needs nothing, or the routine itself if it already doesn't. */
export const awayVersion = (routine: MobilityRoutine): MobilityRoutine => {
  const needs = (m: MobilityMove) => AWAY_SWAP[m.stretch ?? m.id];
  if (!routine.moves.some(needs)) return routine;
  return {
    ...routine,
    id: `${routine.id}${AWAY}`,
    moves: routine.moves.map((m) => {
      const swap = needs(m);
      return swap ? hold(swap) : m;
    })
      // A swap for a move already there is not done twice.
      .filter((m, i, all) => all.findIndex((o) => o.id === m.id) === i),
  };
};

/** Retired warm-ups as they last shipped, so a session started with one still reads. */
const OLD_WARMUPS: MobilityRoutine[] = [
  {
    id: EVERYDAY_WARMUP,
    name: "Warm-up",
    subtitle: "spine, hips and shoulders, about four minutes",
    use: "warmup",
    moves: [
      { ...forReps("cat_cow", 8, 45), cue: "Slow, one breath each way. Gets your whole spine moving." },
      { ...forReps("worlds_greatest", 3), cue: "Hips, hamstrings and upper back in one move." },
      { ...forReps("arm_circles", 20), cue: "Small circles growing big: forwards, then back." },
      { ...forReps("bodyweight_squat", 10), cue: "Sit down to a box or bench and stand up. No weight yet." },
    ],
  },
  {
    id: SHOULDER_WARMUP,
    name: "Shoulder mobility",
    subtitle: "before you press",
    moves: [hold("ball_shoulder"), hold("band_pull_apart"), hold("band_external_rotation")],
  },
  {
    id: "shoulder_warmup_away",
    name: "Shoulder mobility",
    subtitle: "before you press, nothing needed",
    moves: [hold("arm_circles"), hold("wall_slide"), hold("prone_y_raise")],
  },
];

/** Routines earlier versions shipped, all retired for `everyday`. Read only by the save migration. */
export const RETIRED_MOBILITY = ["full_body", "hips", "shoulders", "spine", "quick", SHOULDER_WARMUP];

/**
 * The lean starting pools: the two machines the blocks default to plus one
 * alternative, and the one routine.
 *
 * Kept a little wider than the lifting catalogue because a conditioning block
 * has no equipment fallback — if the treadmill is taken you want a second
 * option there and then, not a trip to the library mid-session.
 *
 * Everything else ships removed and is one tap from coming back.
 */
const LEAN_CARDIO: string[] = ["treadmill", "ski_erg", "row"];
const LEAN_MOBILITY: string[] = [DEFAULT_MOBILITY, DAILY, QUICK_DAILY, WARMUP.push, WARMUP.pull, WARMUP.legs, "yoga", "kung_fu", "animal"];

/** Built-in machines and routines a new phone starts without — added from the foot of their list. */
export const leanHiddenConditioning = (): string[] => [
  ...CARDIO.filter((c) => !LEAN_CARDIO.includes(c.id)).map((c) => c.id),
  ...MOBILITY.filter((m) => !LEAN_MOBILITY.includes(m.id)).map((m) => m.id),
];

/**
 * Machines and routines you have added, kept here so `cardioById` and
 * `mobilityById` resolve them everywhere without threading session state
 * through every call site. The store keeps these in sync; nothing else
 * should write to them.
 *
 * Exactly the arrangement `exercises.ts` uses for custom lifts — see
 * `setCustomExercises` there.
 */
let customCardio: CardioExercise[] = [];
let customMobility: MobilityRoutine[] = [];
let mobilityEdits: Record<string, MobilityEdit> = {};

export const setCustomConditioning = (
  cardio: CardioExercise[],
  mobility: MobilityRoutine[],
) => {
  customCardio = cardio;
  customMobility = mobility;
};

/** Your changes to the built-in routines, as `exerciseEdits` is for lifts. */
export const setMobilityEdits = (edits: Record<string, MobilityEdit>) => {
  mobilityEdits = edits;
};

/**
 * A saved move as it is today. A routine you have changed keeps its own list
 * — which moves, in what order — but each move in it is still the app's:
 * its name, cue, time and sides follow every update, except what you changed
 * on it yourself (`mine`). So changing one hold never freezes the rest.
 *
 * `base` is how the app ships that move in this routine, if it does; else
 * the library's stretch. A move you typed in yourself is all yours.
 */
export const liveMove = (move: MobilityMove, base?: MobilityMove): MobilityMove => {
  const stretch = move.stretch ? stretchById(move.stretch) : undefined;
  const shipped = base ?? (stretch && holdOf(stretch, move.id));
  if (!shipped) return move;
  // Saved before `mine` was kept: whatever differs from the app is taken as
  // yours, so nothing you set is lost.
  const mine = move.mine ?? {
    ...(move.seconds !== shipped.seconds || move.reps !== shipped.reps ? { time: true as const } : {}),
    ...(!!move.perSide !== !!shipped.perSide ? { sides: true as const } : {}),
  };
  const { perSide: _sides, reps: _reps, ...rest } = shipped;
  const perSide = mine.sides ? move.perSide : shipped.perSide;
  // A time of your own keeps the pace saved with it: a copy of a routine
  // that does a library stretch for reps (cat-cow, six slow ones) keeps them.
  const reps = mine.time ? (move.reps ?? shipped.reps) : shipped.reps;
  return {
    ...rest,
    id: move.id,
    seconds: mine.time ? move.seconds : shipped.seconds,
    ...(perSide ? { perSide: true } : {}),
    ...(reps ? { reps } : {}),
    mine,
  };
};

/** A built-in routine as you have changed it, its moves as they are today. */
const withMobilityEdits = (routine: MobilityRoutine): MobilityRoutine => {
  const edit = mobilityEdits[routine.id];
  if (!edit) return routine;
  const moves = edit.moves?.map((m) => liveMove(m, routine.moves.find((b) => b.id === m.id)));
  return { ...routine, ...edit, ...(moves ? { moves } : {}) };
};

/** A routine of your own, its library moves as they are today. */
const liveRoutine = (routine: MobilityRoutine): MobilityRoutine => ({
  ...routine,
  moves: routine.moves.map((m) => liveMove(m)),
});

export const cardioById = (id: string): CardioExercise | undefined =>
  CARDIO.find((c) => c.id === id) ??
  AWAY_CARDIO.find((c) => c.id === id) ??
  customCardio.find((c) => c.id === id);

/**
 * One move on its own (24 December 2026): cat-cow, just cat-cow. Until then
 * a workout could only hold a routine. It is a routine of one move, under
 * the stretch's id with this in front, so everything that runs, times and
 * records a routine runs it too; nothing saved had to change.
 */
const SINGLE = "move:";
export const singleId = (stretchId: string): string => `${SINGLE}${stretchId}`;
/**
 * How long, and on one side or both, is the workout's own, as a lift's sets
 * and reps are: it is said after the stretch in the id a workout keeps
 * ("move:cat_cow@45", "move:pigeon@30e", "@30o" for once), so the same move
 * can run 45 seconds in one workout and 60 in another.
 */
const singleParts = (id: string) => {
  const m = /^move:([^@]+)(?:@(\d+)([eo])?)?$/.exec(id);
  const stretch = m ? stretchById(m[1]) : undefined;
  if (!m || !stretch) return undefined;
  return { stretch, seconds: m[2] ? Number(m[2]) : undefined, perSide: m[3] ? m[3] === "e" : undefined };
};
export const isSingle = (id: string): boolean => !!singleParts(id);
/** The stretch a single is. */
export const singleOf = (id: string): Stretch | undefined => singleParts(id)?.stretch;
/** The same single with a time or sides of this workout's own. */
export const singleWith = (id: string, change: { seconds?: number; perSide?: boolean }): string => {
  const parts = singleParts(id);
  if (!parts) return id;
  const seconds = change.seconds ?? parts.seconds ?? parts.stretch.seconds;
  const perSide = change.perSide ?? parts.perSide ?? !!parts.stretch.perSide;
  const sides = perSide === !!parts.stretch.perSide ? "" : perSide ? "e" : "o";
  return seconds === parts.stretch.seconds && !sides ? singleId(parts.stretch.id) : `${singleId(parts.stretch.id)}@${seconds}${sides}`;
};

export const mobilityById = (id: string): MobilityRoutine | undefined => {
  const alone = singleParts(id);
  if (alone) {
    const { stretch, seconds, perSide } = alone;
    const { perSide: _sides, ...hold } = holdOf(stretch, stretch.id, seconds === undefined ? {} : { seconds });
    return { id, name: stretch.name, subtitle: "", moves: [{ ...hold, ...((perSide ?? stretch.perSide) ? { perSide: true } : {}) }] };
  }
  if (id.endsWith(AWAY)) {
    const home = mobilityById(id.slice(0, -AWAY.length));
    return home && awayVersion(home);
  }
  const old = OLD_WARMUPS.find((m) => m.id === id);
  if (old) return old;
  const builtIn = MOBILITY.find((m) => m.id === id);
  if (builtIn) return withMobilityEdits(builtIn);
  const mine = customMobility.find((m) => m.id === id);
  return mine && liveRoutine(mine);
};

/**
 * Everything currently on offer, in authored order: the built-ins first, then
 * yours. `hidden` is what you have removed — built-ins are hidden rather than
 * deleted so restoring one brings its records back with it.
 */
export const cardioPool = (hidden: string[] = []): CardioExercise[] => [
  ...CARDIO.filter((c) => c.enabled !== false && !hidden.includes(c.id)),
  ...AWAY_CARDIO.filter((c) => !hidden.includes(c.id)),
  ...customCardio,
];

export const mobilityPool = (hidden: string[] = []): MobilityRoutine[] => [
  ...MOBILITY.filter((m) => m.enabled !== false && !hidden.includes(m.id)).map(withMobilityEdits),
  ...customMobility.map(liveRoutine),
];

/** Built-ins you have removed, so they can be put back. */
export const hiddenCardio = (hidden: string[]): CardioExercise[] =>
  [...CARDIO, ...AWAY_CARDIO].filter((c) => hidden.includes(c.id));

export const hiddenMobility = (hidden: string[]): MobilityRoutine[] =>
  MOBILITY.filter((m) => hidden.includes(m.id)).map(withMobilityEdits);

/** The units a machine can measure in, offered when you add one. */
export const METRICS: { label: string; metric: CardioMetric }[] = [
  { label: "Kilometres", metric: KM },
  { label: "Metres", metric: METRES },
  // Reps are never counted (see `onTheClock`): this is the one with only a timer.
  { label: "Just a timer", metric: { unit: "reps", decimals: 0, step: 10 } },
];

/** How long a routine takes, counting both sides of anything one-sided. */
export const routineSeconds = (routine: MobilityRoutine): number =>
  routine.moves.reduce((n, m) => n + toStep(m.seconds) * (m.perSide ? 2 : 1), 0);

/** A distance in its machine's own unit — "1.02 km", "1240 m". */
export const distanceLabel = (cardio: CardioExercise, distance: number): string =>
  `${distance.toFixed(cardio.metric.decimals)} ${cardio.metric.unit}`;

/** A set distance, without trailing zeros — "1 km", "2.5 km", "500 m". */
export const courseLabel = (cardio: CardioExercise, distance: number): string =>
  `${Number(distance.toFixed(cardio.metric.decimals))} ${cardio.metric.unit}`;

/** Seconds as a clock — "4:52", "1:02:10". */
export const timeLabel = (seconds: number): string => {
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};

/**
 * A typed time back to seconds. Forgiving, since it is typed on a number pad
 * mid-gasp: "4:52", "4.52" and "452" are all four fifty-two, and a bare "5"
 * is five minutes. Null for anything that is not a time.
 */
export const parseTime = (text: string): number | null => {
  const t = text.trim();
  if (!t) return null;
  const parts = t.split(/[:.,]/);
  if (parts.length > 3 || parts.some((p) => !/^\d*$/.test(p)) || !parts.some((p) => p.length > 0)) return null;
  const nums = parts.map((p) => Number(p || 0));
  if (nums.length === 1) {
    const digits = parts[0];
    // Up to two digits is minutes; beyond that the last two are seconds.
    if (digits.length <= 2) return nums[0] * 60;
    return nums[0] % 100 < 60 ? Math.floor(nums[0] / 100) * 60 + (nums[0] % 100) : null;
  }
  if (nums.slice(1).some((n) => n >= 60)) return null;
  return nums.reduce((total, n) => total * 60 + n, 0);
};
