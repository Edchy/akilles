/**
 * Session state.
 *
 * Everything lives in one object so it can be dropped into AsyncStorage
 * later without restructuring. Right now it's in-memory + a React context.
 */

import { dayName } from "@/lib/day-name";
import { createContext, useContext } from "react";

import {
  EXERCISES,
  plainExercises,
  PATTERN_LABEL,
  byId,
  isPattern,
  leanHiddenExercises,
  setCustomExercises,
  setExerciseEdits,
  withEdits,
  type Exercise,
  type ExerciseEdit,
  type Pattern,
} from "@/data/exercises";
import {
  CARDIO_DEFAULT,
  AWAY_CARDIO,
  awayVersion,
  CARDIO_MINUTES,
  DAILY,
  DEFAULT_MOBILITY,
  HOLD_RANGE,
  HOLD_STEP,
  MOBILITY,
  WARMUP,
  type WarmupDay,
  cardioById,
  cardioPool,
  courseLabel,
  distanceLabel,
  timeLabel,
  GROWS,
  holdOf,
  hiddenCardio,
  hiddenMobility,
  leanHiddenConditioning,
  lengthOf,
  mobilityById,
  isSingle,
  mobilityPool,
  pictureOf,
  routineUse,
  type RoutineUse,
  routineSeconds,
  setCustomConditioning,
  setMobilityEdits,
  stretchById,
  type CardioBlock,
  type CardioEnd,
  type CardioExercise,
  type CardioLength,
  type MobilityEdit,
  type MobilityMove,
  type MobilityRoutine,
} from "@/data/conditioning";
import {
  DEFAULT_WORKOUTS,
  SHORT_WORKOUTS,
  defaultScheme,
  newId,
  setsFor,
  type Block,
  type Entry,
  type EntryPart,
  type Extra,
  type Scheme,
  type Workout,
  SETS_RANGE,
  inSetsRange,
} from "@/data/split";
import { weightLabel } from "@/lib/weight-label";
import { amount } from "@/lib/units";
import { feelWeight, firstWeight, type Feel, type Lifter } from "@/lib/start-weight";
import { BODYWEIGHT, GYM, fits, gymSteps, nearestWeight, needsOf, TWIN, TWO_BELLS, weightsFor, type Gear, type Kit } from "@/data/kit";
import { closestFirst } from "@/lib/similar";
import { FALL_BACK, fitOf, pick, STAND_IN, type Candidate } from "@/lib/fill";
import { avoidFor, EXTRAS, HOME_BODYWEIGHT, HOME_FULL, SHAPES, type Easy, type Shape, type Time } from "@/data/templates";
import { OLD_PPLPPL_DAYS, PLAN_IDS, PLAN_NAME, PLANS, type PlanId } from "@/data/plans";
import type { Outcome, Say } from "@/data/voice";
import { familyOf, type Family } from "@/data/families";
import { baseId, chainFor, isPlain, setCustomChains, type Chain } from "@/data/chains";
import {
  GROWTH_SLOTS,
  LONGER_STRETCH,
  START_SLOTS,
  type Track,
} from "@/data/growth";
import { KIND_LIFTS, KIND_NAME, KIND_SUBTITLE, LONG_WORKOUT, familyOfLifts, kindOf, type WorkoutKind } from "@/data/kinds";
import {
  applyDecay,
  applyResult,
  learnedStep,
  daysBetween,
  decayFor,
  freshState,
  HOLD_MAX,
  hitTarget,
  ladderOf,
  markSkipped,
  ownRange,
  setsOwnSeconds,
  prescribe,
  targetOf,
  TIMED_SECONDS,
  type Decay,
  type ExerciseState,
  type Prescription,
} from "@/lib/progression";

/**
 * What kind of block an item is.
 *
 * Lifting is the default and everything about the progression engine assumes
 * it. Cardio and mobility are their own things — no weight, no
 * rep ladder — so they are marked rather than squeezed into the same shape.
 */
export type Kind = "lift" | "cardio" | "mobility";

/** The two cardio blocks, by where they sit in the session. */
export const CARDIO_SLOTS: Record<CardioEnd, string> = { open: "Cardio · open", close: "Cardio · finish" };
export const MOBILITY_SLOT = "Mobility";
/** The routine every session opens with, after the cardio: Daily. */
export const DAILY_SLOT = "Daily";
/** The routine after Daily: the one for what the day trains. */
export const WARMUP_SLOT = "Warm-up";

export type Item = Entry & {
  /** Lift unless marked otherwise — see `Kind`. */
  kind?: Kind;
  /**
   * Minutes on the clock, for a cardio block. Fixed at five so the distance
   * is comparable session to session: the only variable is how far you get.
   * Absent on a block run over a set distance — see `course`.
   */
  minutes?: number;
  /**
   * Distance covered, in the machine's own unit. `null` until entered — and
   * it stays null if you skip, which is how a skipped block is told apart
   * from a genuinely bad one.
   */
  distance?: number | null;
  /**
   * The set distance, for a block that times a run rather than measuring
   * one. When present, `seconds` is the score and `distance` is unused.
   */
  course?: number;
  /** Time taken over `course`, in seconds. `null` until entered, as `distance`. */
  seconds?: number | null;
  /**
   * For cardio on the clock alone (see `onTheClock`): the countdown, while it
   * is going — seconds `left` when paused, or when it ends while it runs.
   */
  clock?: { left: number; endAt: number | null };
  /** Cardio on the clock alone, once it ran out: the seconds done. Its "done". */
  ran?: number;
  /** Which poses of a mobility routine you have ticked off. */
  moves?: boolean[];
  /** Per-side routine progress. Skipped steps never count as performed. */
  routineSteps?: ("done" | "skipped" | null)[];
  /**
   * A routine you finished: done, whether or not every move was held to the
   * end. Leaving one out is part of stretching — see `finishRoutine`.
   */
  finished?: boolean;
  /**
   * How a lift's first time felt, answered under the circles once every set
   * is in. Moves next time's weight; see `feelWeight`.
   */
  feel?: Feel;
  /**
   * The first time on a lift, between sets: how many sets were in when you
   * last said how it felt, so the question waits for the next set before it
   * asks again. See `feelNow`.
   */
  feltAt?: number;
  /** "About right" said between sets: the weight is found, and nothing more is asked. */
  feelFound?: boolean;
  /**
   * The chain this lift is a step of — "pullup" — when the workout named the
   * chain rather than one of its steps. `exerciseId` holds the step.
   */
  chain?: string;
  /** The chain's first time: the card asks where you are before anything else. */
  placing?: boolean;
  /** Moved up a step today, by itself, for owning the last one: the card says so. */
  steppedUp?: boolean;
  /** The exercise currently filling this slot. */
  exerciseId: string;
  /** Skipped this session. Only written to history when the workout ends. */
  skipped?: boolean;
  /**
   * The weight was lowered for today only: the session is logged as lifted,
   * and the lift's record stays where it was, so next time opens at the
   * weight you were due. Only means anything while the weight is lighter
   * than that — see `lighterToday`.
   */
  todayOnly?: boolean;
  /**
   * Put off once this session — the bench was taken — and come back after the
   * other lifts. It is not put off twice: skipped again, it is left out.
   */
  later?: boolean;
  /** No longer set: warm-up sets were taken out on 27 December 2026. A workout begun before then may carry it. */
  warmup?: boolean;
  /**
   * Weight for this session. Seeded from history when the workout is built,
   * then changed freely with +/- without touching the stored record.
   */
  weight: number;
  /**
   * Reps logged per set. `null` means the circle is still empty.
   * Length is fixed at the set count when the workout is built.
   */
  logged: (number | null)[];
};

/**
 * The best and the last for one cardio machine, at one block length or one
 * set distance.
 *
 * Two numbers rather than a log: on the screen you want "beat 1.02" and, when
 * you do, to see that it was your furthest. A full history of every five
 * minutes you have ever run is not something anyone reads.
 */
export type CardioRecord = {
  cardioId: string;
  /** Minutes the record was set over. Kept so a changed block length is not compared against the old one. */
  minutes?: number;
  /** The set distance it was timed over, for a timed block. Then `last` and `best` are seconds. */
  course?: number;
  /** Last session's score: distance in the machine's unit, or seconds over a course. */
  last: number;
  /** Furthest ever over the same minutes — or fastest over the same course. */
  best: number;
  /** Sessions actually completed on this machine. */
  sessions: number;
};

/**
 * One exercise as it went, in a finished session's log — see `SessionLog`.
 *
 * A lift keeps what was on the bar, the reps in each circle and the target
 * they were aiming at, so History can colour each set as hit or short
 * without re-running the progression. `outcome` is null for work that is
 * not progressed (speed work, jumps).
 */
export type LogEntry =
  | {
      kind: "lift";
      exerciseId: string;
      scheme: Scheme;
      weight: number;
      reps: (number | null)[];
      /** Reps each set was aiming at. Absent where there is no ladder. */
      target?: number;
      outcome: Outcome | "skipped" | null;
    }
  | {
      /**
       * A goal's step as it went. Goals are gone from the app (2026-11-25);
       * the entries stay, so the past still reads as it happened.
       */
      kind: "goal";
      goalId: string;
      stepId: string;
      goal: string;
      step: string;
      measure: "reps" | "hold" | "practice";
      target: number;
      /** Reps, seconds held, or seconds practised. */
      reps: (number | null)[];
      outcome: "owned" | "hit" | "miss" | "practised";
    }
  | {
      kind: "cardio";
      exerciseId: string;
      /** Distance in the minutes, or seconds over `course`. */
      score: number;
      course?: number;
      minutes?: number;
      /** A new best — or the first go, which is one by definition. */
      best: boolean;
      /** On the clock alone: `score` is the seconds it ran, and never a best. */
      clock?: true;
    };

/** A finished workout, as it happened. Written once, by `finishWorkout`. */
export type SessionLog = {
  workoutId: string;
  /** The workout's name at the time, so a later rename doesn't rewrite the past. */
  name: string;
  startedAt: number;
  finishedAt: number;
  /**
   * How long it really took, in minutes, from the first thing logged to
   * Finish, time away left out (`trainedMinutes`). With `estimate` it is how
   * the next one's length is said: see `workoutPace`. Absent on old entries,
   * and for one left open for hours.
   */
  minutes?: number;
  /** What the app's sum counted for what was done that day, in minutes: sets, cardio, routines. */
  estimate?: number;
  entries: LogEntry[];
  /** Trained in an easy week: lighter, and not counted for progress. */
  easy?: true;
};

/**
 * What a loop keeps while it isn't the one in use: its workouts in order,
 * what's next in it, what's waiting and what's paused — so switching back
 * carries on exactly where it left off.
 */
type LoopBody = Pick<
  SessionState,
  "workouts" | "nextWorkout" | "workoutQueue" | "postponed" | "removedWorkouts" | "planOrder"
>;

/**
 * A plan's growth: when the last offer was answered (or the plan began), how
 * many steps each track has taken, and every slot growth has added — so one
 * you swapped is never added twice, and one you took out never comes back.
 */
export type Growth = {
  since: number;
  steps: Record<Track, number>;
  added: { workoutId: string; slot: string; at: number }[];
  /** When "keep it like this" was last said to more exercises (see `moveUpDue`). */
  stayed?: number;
};

/** A ready-made Gym list put away: see `SessionState.shelf`. */
type Shelved = { body: LoopBody; choices: Record<string, string>; growth?: Growth };

/**
 * A plan of workouts. Only the one in use has no `body`: its body is the
 * state's own. `kit` is what it is trained with — a home with a pair of
 * dumbbells, a hotel with nothing — and absent for a full gym.
 */
type Loop = { id: string; name: string; body?: LoopBody; kit?: Kit };

export type SessionState = {
  /**
   * Your workouts, in cycle order: top to bottom, then round again. Any number
   * from one up — with one, it simply repeats.
   */
  workouts: Workout[];
  /**
   * Id of the workout that comes next. Advances only on finish, to whichever
   * workout follows it in the temporary queue or `workouts`, or when you pick one with Do next. An id
   * rather than a position, so reordering, adding or deleting other workouts
   * never changes what is next.
   */
  nextWorkout: string;
  /** One-time remaining order after postponing a workout. The Plan order stays intact. */
  workoutQueue?: string[];
  /**
   * Workouts put off with "Do it next time" and not yet done, in the order
   * they were due. Putting off another goes behind them, so asking for
   * something else today walks on through the cycle and never brings back
   * one you have just put off.
   */
  postponed?: string[];
  /**
   * Where you are on each chain — a pull-up, a push-up — by the chain's id:
   * the index of your step (see `data/chains.ts`). Absent until the first
   * time the chain comes up and you answer where you are.
   */
  steps?: Record<string, number>;
  /**
   * When each chain's step was last chosen — placed, moved by hand, or moved
   * up by itself — so a step is only owned by training it since: someone who
   * goes back to an easier step isn't moved straight back up.
   */
  stepSince?: Record<string, number>;
  /**
   * Paused workouts: out of the loop, kept as they were — edits and all —
   * with the place they sat, so resuming one puts it back where it was.
   * Any workout can be paused, built in or yours; only a paused one can be
   * deleted for good. (Saved under this name since before pausing covered
   * workouts you made, which used to be deleted outright.)
   */
  removedWorkouts: { workout: Workout; at: number }[];
  /** Display order in Plan, including paused workouts. */
  planOrder?: string[];
  /**
   * Your plans — loops, in the code: Push, pull, legs and the bigger one to
   * start with, and any you add in Settings. The plan in use is the one
   * without a `body` — its workouts, what's next and what's paused are the
   * fields above, so everything that runs the plan works on it as it always
   * has. The others keep theirs in `body`, waiting exactly as they were.
   * Absent only in a save from before plans. See `loopsOf` and `switchLoop`.
   */
  loops?: Loop[];
  /**
   * How far your plan has grown since it started small — see
   * `data/growth.ts`. Absent for a plan that didn't start small (one from
   * before growth), which is never offered more.
   */
  growth?: Growth;
  /** Gym lists put away for a day in December 2026: made into plans on load (`shelfToPlans`). */
  shelf?: Partial<Record<"beginner" | "intermediate" | "advanced", Shelved>>;
  /**
   * Easy weeks: `from`, when the last one began; `askAfter`, when to ask
   * again after a "Not now". See `easyWeekOffer`.
   */
  recovery?: { from?: number; askAfter?: number };
  /** Set once `toGymPlanOne` has looked at this save. */
  defaultPlan?: 1 | 2;
  /**
   * A jump in weight you made over the one offered, by exercise, and how
   * many times running it has been that same jump. At `STEP_TIMES` it
   * becomes the lift's step (see `stepFrom`).
   */
  stepSeen?: Record<string, { step: number; times: number }>;
  /**
   * Your chosen exercise per slot, keyed by `workoutId/entryId`. Absent means
   * the slot's first option. Set from the Plan screen or by swapping
   * mid-workout.
   */
  choices: Record<string, string>;
  /** Exercises you have added to the catalogue. */
  custom: Exercise[];
  /**
   * Exercises with levels made in the few days you could make them (December
   * 2026): kept working, though no new ones can be made. Each names one of
   * `custom` — the exercise a workout holds. Absent from most saves: none.
   */
  ladders?: Chain[];
  /** Your renames, weight steps and starting weights, by exercise id — built-in or yours. */
  exerciseEdits: Record<string, ExerciseEdit>;
  /**
   * A note to yourself per exercise or machine — "speed 10.5, incline 1",
   * "seat on 4" — shown wherever it comes up until you change it. Keyed by
   * `noteKey`. Absent from saves made before notes existed, which simply
   * start with none.
   */
  notes: Record<string, string>;
  /** Shared cardio targets, used by all future workouts with that exercise. */
  cardioTargets?: Record<string, CardioLength>;
  /** One-time correction of treadmill targets saved during the time-based trial. */
  treadmillTargetRevision?: 1;
  /**
   * When the intro — why Klay, and how it works, a short film — was finished or skipped.
   * Absent until then. It opens by itself only on a phone that has trained
   * nothing yet (`wantsIntro`), so a save from before it existed never meets
   * it; Plan's ? opens it any time.
   */
  introSeen?: number;
  /**
   * The first-time tips already shown (see `components/tips.tsx`), by id. Each
   * tip shows once, the first time what it explains comes up, and never again.
   * Absent until the first one.
   */
  tipsSeen?: string[];
  /**
   * Where you trained, in saves before version 23: your usual place or
   * somewhere else, and what each had. Each plan has its own kit now (see
   * `Loop`); `intoLoops` gives them theirs. Never written.
   */
  place?: "usual" | "away";
  kits?: Partial<Record<"usual" | "away", Kit>>;
  /**
   * Exercises ruled out when the plan was made — the ones that load a part
   * you asked Klay to go easy on. Never used to fill a slot, anywhere.
   */
  avoid?: string[];
  /**
   * When the first-launch questions were answered and the plan made from
   * them. Absent on a phone that has never been asked — see `wantsOnboarding`.
   */
  onboarded?: number;
  /**
   * What the first questions learned about you, for starting weights only:
   * how much you have lifted, and your weight and sex if you chose to say.
   * Used for nothing else, and never leaves the phone. See lib/start-weight.
   */
  lifter?: Lifter;
  /**
   * What Klay says out loud: the voice and its chimes, the chimes alone, or
   * nothing (the buzz still comes). Absent is the voice. Asked in the
   * onboarding, set in Settings, and muted any time from the workout's top.
   */
  sound?: Sound;
  /** The sound to come back to when unmuted: the last one that wasn't off. */
  soundOn?: Exclude<Sound, "off">;
  /**
   * Routine cards without their pictures, for when you know the moves: the
   * clock and the words get the room. Holding a card shows its picture.
   */
  pictures?: "hidden";
  /** A look once chosen in Settings (Calm, gone since 23 December 2026): kept so old saves still load, never read. */
  look?: "calm";
  /**
   * Test mode only: every workout runs just its first two exercises, so a
   * whole session can be tried in minutes. Switched from Progress › Test
   * mode, and never shown for your real training.
   */
  shortWorkouts?: boolean;
  /** Cardio machines and mobility routines you have added. */
  customCardio: CardioExercise[];
  customMobility: MobilityRoutine[];
  /**
   * Your changes to built-in routines — their names and holds — by routine
   * id. A routine of your own is changed in place instead.
   */
  mobilityEdits: Record<string, MobilityEdit>;
  /**
   * Built-in exercises you have removed. Hidden rather than deleted, so
   * restoring one brings its training history back with it.
   */
  hidden: string[];
  /**
   * Built-in machines and routines you have removed. Hidden rather than
   * deleted, exactly like a built-in lift, so restoring a machine brings its
   * distance records back with it.
   */
  hiddenConditioning: string[];
  /**
   * One record per exercise PER SCHEME, keyed by `exerciseId:scheme`.
   *
   * An exercise done on a strength day and on a volume day is tracked
   * separately: the two sit on different rep ladders at different weights,
   * so sharing one record would make a volume session bump the strength number.
   */
  history: Record<string, ExerciseState>;
  /**
   * Cardio records, keyed by machine and length — not by slot. See `cardioKey`.
   *
   * The point of the block is to beat your own last go on *that* machine, so
   * a treadmill 1 km is the same benchmark whether it opened or closed the
   * session. Each distance keeps its own record: run 2 km on leg day and it
   * is a record of its own, while the 1 km times stay with the 1 km.
   * Mobility keeps no record: there is nothing to beat.
   */
  conditioning: Record<string, CardioRecord>;
  /**
   * Seconds reached on a routine move that grows — the dead hang — keyed by
   * its picture id. Absent until it has grown once: it starts at the
   * routine's own time. See `GROWS`.
   */
  drills?: Record<string, number>;
  /**
   * Every finished workout, oldest first. `history` is where each lift
   * stands now; this is how it got there. A session is a few hundred bytes,
   * so years of them stay small. Saves from before the log existed simply
   * start with an empty one.
   */
  log: SessionLog[];
  /** The workout currently in progress, or null on the Today screen. */
  active: {
    workoutId: string;
    items: Item[];
    /** Index of the exercise on screen. */
    cursor: number;
    /**
     * When Start was pressed, as epoch milliseconds. Only used to decide
     * whether a saved session is still today's — see `storage.ts`.
     */
    startedAt: number;
    /**
     * When training began: the moment the first thing was logged (a set, a
     * cardio result, a move of a routine), put back by that cardio's own
     * time when it is the first thing. How long the workout took is counted
     * from here, not from Start: see `touched` and `trainedMinutes`.
     */
    beganAt?: number;
    /** When the workout was last touched: see `touched`. */
    touchedAt?: number;
    /** Milliseconds away from it, left out of how long it took: see `touched`. */
    idle?: number;
    /** When a lift set was last logged; persists so rest includes time away. */
    lastSetAt?: number;
    /** A hold whose clock is running — see `startHold`. One at a time. */
    hold?: HoldClock;
    /** Started in an easy week: lighter, fewer sets, and nothing it does moves a lift's record. */
    easy?: boolean;
    /** Legacy session notes, promoted to shared exercise notes on load or finish. */
    notes?: Record<string, string>;
  } | null;
};

const roundTo = (value: number, step: number) =>
  step <= 0 ? value : Math.round(value / step) * step;

/**
 * Weight can only go below zero on a movement that can be *assisted* — a
 * pull-up or dip machine that takes weight off you. There, −30 means
 * bodyweight minus 30, and progress is the number climbing back toward 0.
 * A holds lift counts whole seconds, from none up to `HOLD_MAX`.
 */
const clampWeight = (exercise: Exercise, weight: number): number =>
  exercise.holds
    ? Math.min(HOLD_MAX, Math.max(0, Math.round(weight)))
    : exercise.assistable
      ? weight
      : Math.max(0, weight);

/** Key into `history`. Exercise and scheme together, never exercise alone. */
// A ladder's goal on its own keeps its record with the goal itself (see `plainId`).
export const key = (exerciseId: string, scheme: Scheme) => `${baseId(exerciseId)}:${scheme}`;

/** Key into `choices`: which exercise fills a given slot of a given module. */
export const slotKey = (workoutId: string, entryId: string) => `${workoutId}/${entryId}`;

/**
 * The exercise catalogue: the built-in list plus anything you have added,
 * minus anything you have removed.
 */
export const catalogue = (state: SessionState): Exercise[] =>
  [
    ...EXERCISES.filter((e) => e.enabled !== false && !state.hidden.includes(e.id)),
    ...state.custom,
  ].map(withEdits)
    // Beside each ladder in it, its goal as a plain exercise.
    .concat(plainExercises().filter((e) => !state.hidden.includes(baseId(e.id))));

/**
 * The library: built-in exercises not in your catalogue — never added, or
 * removed since. One tap from the + on a group brings one in.
 */
export const hiddenExercises = (state: SessionState): Exercise[] =>
  EXERCISES.filter((e) => e.enabled !== false && state.hidden.includes(e.id)).map(withEdits);

/**
 * Everything you could add: the catalogue and the library together, built
 * in and your own, minus the speed lifts that belong only to the slots that
 * name them. What Add exercise searches.
 */
export const everyExercise = (state: SessionState): Exercise[] =>
  [...EXERCISES.filter((e) => e.enabled !== false), ...state.custom]
    .filter((e) => !e.restricted)
    .map(withEdits)
    .concat(plainExercises());

/** Whether an exercise is one of yours, rather than built in. */
export const isCustom = (state: SessionState, id: string): boolean =>
  state.custom.some((e) => e.id === id);

/**
 * Whether an exercise can be removed.
 *
 * Anything can go — built-in or not — as long as no movement type is left
 * with nothing in it, since a slot of that type would then have nothing to
 * prescribe. So the last chest press stays, but the fourth one can go.
 */
export const canRemove = (state: SessionState, id: string): boolean => {
  const ex = lookup(state, id);
  if (!ex) return false;
  const list = catalogue(state);
  return ex.patterns.every(
    (p) => list.filter((e) => isPattern(e, p)).length > 1,
  );
};

/** Longest a note can be: a line or two under the name, not a diary. */
export const NOTE_MAX = 140;

/**
 * Where a note is kept: a lift by its id, a machine under `cardio/`, so a
 * lift and a machine you both named "Sled" keep notes of their own.
 */
const noteKey = (id: string, kind: "lift" | "cardio") =>
  kind === "cardio" ? `cardio/${id}` : id;

/** Your note on an exercise or machine, or "" if there is none. */
export const noteFor = (
  state: SessionState,
  id: string,
  kind: "lift" | "cardio" = "lift",
): string => state.notes[noteKey(id, kind)]?.trim() ?? "";

export const sessionNoteFor = (state: SessionState, id: string, kind: "lift" | "cardio" = "lift"): string =>
  (state.active?.notes?.[noteKey(id, kind)] ?? noteFor(state, id, kind)).trim();

export const setSessionNote = (state: SessionState, id: string, text: string, kind: "lift" | "cardio" = "lift"): SessionState =>
  setNote(state, id, text, kind);

/**
 * Write a note, as typed — it saves as you go, so spaces are kept until you
 * are done. Cleared to nothing, it is gone.
 */
export const setNote = (
  state: SessionState,
  id: string,
  text: string,
  kind: "lift" | "cardio" = "lift",
): SessionState => {
  const k = noteKey(id, kind);
  const { [k]: _old, ...rest } = state.notes;
  const note = text.slice(0, NOTE_MAX);
  let active = state.active;
  if (active?.notes && k in active.notes) {
    const { [k]: _session, ...notes } = active.notes;
    active = { ...active, notes };
  }
  return { ...state, active, notes: note.trim() ? { ...rest, [k]: note } : rest };
};

/** Look up an exercise anywhere: built-in or one of yours. */
export const lookup = (state: SessionState, id: string): Exercise | undefined => {
  const mine = state.custom.find((e) => e.id === id);
  return mine ? withEdits(mine) : byId(id);
};

/**
 * Add an exercise of your own. Its movement types decide which slots offer
 * it. The id comes from the name, numbered if that one is taken.
 */
export const addExercise = (
  state: SessionState,
  exercise: Exercise,
): SessionState => {
  const taken = (id: string) =>
    EXERCISES.some((e) => e.id === id) || state.custom.some((e) => e.id === id);
  let id = exercise.id;
  for (let n = 2; taken(id); n++) id = `${exercise.id}_${n}`;
  const custom = [...state.custom, { ...exercise, id }];
  setCustomExercises(custom);
  return { ...state, custom };
};

/**
 * Rename an exercise or change its weight step. Built-in or yours, the edit
 * is stored on its own, so the id — and every record keyed by it — stays
 * the same. A blank name is ignored rather than leaving a nameless row.
 */
export const editExercise = (
  state: SessionState,
  id: string,
  patch: ExerciseEdit,
): SessionState => {
  const next: ExerciseEdit = { ...state.exerciseEdits[id] };
  if (patch.name !== undefined) {
    const name = patch.name.trim();
    if (name) next.name = name;
  }
  if (patch.increment !== undefined && Number.isFinite(patch.increment) && patch.increment > 0) {
    next.increment = patch.increment;
  }
  // A numbered machine moves a step at a time; back in a weight, it steps as it did before.
  if (patch.steps === true) {
    next.steps = true;
    next.increment = 1;
  } else if (patch.steps === false) {
    delete next.steps;
    delete next.increment;
  }
  const exerciseEdits = { ...state.exerciseEdits, [id]: next };
  setExerciseEdits(exerciseEdits);
  const edited = { ...state, exerciseEdits };
  // A step is a whole number: 12.5 kg of dumbbell becomes step 13, not step 12.5.
  if (patch.steps === true) {
    const now = nextWeight(edited, id);
    if (Number.isFinite(now) && !Number.isInteger(now)) return setExerciseWeight(edited, id, Math.max(1, Math.round(now)));
  }
  return edited;
};

/**
 * Each lift you have trained, at its latest weight: what Klay learns your
 * strength from, for lifts you have not done yet.
 */
const trainedLifts = (state: SessionState): { exercise: Exercise; weight: number; lastTrainedAt?: number }[] => {
  const latest = new Map<string, ExerciseState>();
  for (const record of Object.values(state.history)) {
    // Older trained records have no timestamp; an untouched skipped record is not evidence.
    if (!record.lastTrainedAt && !record.lastPerformed && record.skippedLast) continue;
    const seen = latest.get(record.exerciseId);
    if (!seen || (record.lastTrainedAt ?? 0) > (seen.lastTrainedAt ?? 0)) latest.set(record.exerciseId, record);
  }
  return [...latest.values()].flatMap((record) => {
    const exercise = byId(record.exerciseId);
    return exercise ? [{ exercise, weight: record.lastPerformed?.weight ?? record.weight, lastTrainedAt: record.lastTrainedAt }] : [];
  });
};

/**
 * Klay's first weight for a lift you have never done: from your own lifts
 * once there are some, else from the first questions. See lib/start-weight.
 */
const startFor = (state: SessionState, ex: Exercise): ExerciseState => {
  // A user-set starting weight wins. Built-in placeholders are only fallbacks,
  // so related training can inform a new movement even when it has no ratio.
  const manual = state.exerciseEdits[ex.id]?.startWeight ??
    (state.custom.some((e) => e.id === ex.id) ? ex.startWeight : undefined);
  // A guess is a weight you can pick up: on a rack, the one at or under it
  // (2.5 kg a hand is not on a rack of whole kilos: found 17 December 2026).
  const guess = ex.holds ? ex.startWeight : firstWeight(ex, trainedLifts(state), state.lifter);
  const estimate = guess === undefined || ex.holds ? guess : nearestWeight(weightsFor(ex, kitAt(state)) ?? gymSteps(ex), guess);
  return freshState({ ...ex, startWeight: manual ?? estimate ?? ex.startWeight });
};

/**
 * The weight an exercise opens at next time: where its most recently trained
 * record stands, else where it starts.
 */
export const nextWeight = (state: SessionState, id: string): number => {
  const latest = Object.values(state.history)
    .filter((r) => r.exerciseId === id)
    .sort((a, b) => (b.lastTrainedAt ?? 0) - (a.lastTrainedAt ?? 0))[0];
  const ex = lookup(state, id);
  return latest?.weight ?? (ex ? startFor(state, ex).weight : 0);
};

/**
 * Set the weight an exercise opens at. Before any history it is the starting
 * weight; after, every record of it moves too — you know better than the
 * ladder did. A workout in progress picks it up on anything not yet started,
 * so you can step out to Plan mid-session and come back to the new number.
 */
export const setExerciseWeight = (
  state: SessionState,
  id: string,
  weight: number,
): SessionState => {
  const ex = lookup(state, id);
  if (!ex || !Number.isFinite(weight)) return state;
  const w = clampWeight(ex, weight);
  const exerciseEdits = {
    ...state.exerciseEdits,
    [id]: { ...state.exerciseEdits[id], startWeight: w },
  };
  setExerciseEdits(exerciseEdits);
  const history = Object.fromEntries(
    Object.entries(state.history).map(([k, r]) => [
      k,
      // Your number now, so a cut or deload no longer explains it.
      r.exerciseId === id ? { ...r, weight: w, deloads: 0, pendingDecay: undefined, lighterThan: undefined } : r,
    ]),
  );
  const untouched = (log?: (number | null)[]) => !log || log.every((r) => r === null);
  const active = state.active && {
    ...state.active,
    items: state.active.items.map((it) => {
      if (!isLift(it) || it.derive) return it;
      return it.exerciseId === id && untouched(it.logged) ? { ...it, weight: w } : it;
    }),
  };
  return { ...state, exerciseEdits, history, active };
};

/**
 * Remove an exercise from the catalogue. A built-in goes back to the library;
 * one of yours is deleted. Any slot using it falls back to that slot's first
 * option; its training history is kept, so adding it back later resumes where
 * it left off. Refused if it would empty a movement type.
 */
export const removeExercise = (state: SessionState, id: string): SessionState => {
  if (!canRemove(state, id)) return state;
  const choices = { ...state.choices };
  for (const [k, v] of Object.entries(choices)) if (v === id) delete choices[k];
  const custom = state.custom.filter((e) => e.id !== id);
  setCustomExercises(custom);
  // A ladder of yours goes with its exercise.
  const ladders = (state.ladders ?? []).filter((c) => c.id !== id);
  setCustomChains(ladders);
  return {
    ...state,
    choices,
    custom,
    ...(state.ladders ? { ladders } : {}),
    // A built-in is hidden rather than deleted, so it can be restored.
    hidden: isCustom(state, id) ? state.hidden : [...state.hidden, id],
  };
};

/**
 * The exercises a slot can hold: everything in the catalogue sharing the
 * movement pattern of the slot's built-in options.
 *
 * There is no per-slot curation — the library is the catalogue of what exists,
 * and the swap button on a workout decides what that slot uses today.
 */
export const poolFor = (
  state: SessionState,
  _workoutId: string,
  entry: Entry,
): string[] => {
  // Everything of this slot's type, built-in options first in authored order.
  const ids = catalogue(state)
    .filter(
      (e) =>
        isPattern(e, entry.pattern) &&
        // Speed lifts belong to the power day's own slots, not to every slot
        // that happens to share their movement type.
        (!e.restricted || entry.options.includes(e.id)),
    )
    .map((e) => e.id);
  const preferred = entry.options.filter((id) => ids.includes(id));
  return [...preferred, ...ids.filter((id) => !preferred.includes(id))];
};

/**
 * Exercises another slot in this module has already taken.
 *
 * An exercise counting as two types can appear in two slots of one module —
 * a hip thrust is both a hinge and hamstring work. It stays listed in both,
 * but the one another slot is using is shown unavailable rather than hidden,
 * so it is clear *why* you cannot pick it.
 */
export const takenElsewhere = (
  state: SessionState,
  workoutId: string,
  entry: Entry,
): Set<string> =>
  occupiedExercises(state, [...settleSlots(state, workoutId)].filter(([id]) => id !== entry.id).map(([, picked]) => picked));

/**
 * What fills each slot of a workout, settled together so no exercise is in
 * two. First every slot whose own pick is still there keeps it; then each
 * slot left, in order, takes the first of its options no slot has — or, with
 * all of those taken (two slots of one kind: a pull-up chain and a pulldown),
 * one from the library. Settling a slot on its own, against what the others
 * had picked rather than what they ended up with, let two slots that both
 * lost their exercise fall back to the same one (fixed 23 November 2026).
 */
const settleSlots = (state: SessionState, workoutId: string): Map<string, string> => {
  const settled = new Map<string, string>();
  const workout = workoutById(state, workoutId);
  if (!workout) return settled;
  const taken = new Set<string>();
  const pools = new Map(workout.exercises.map((e) => [e.id, poolFor(state, workoutId, e)]));
  for (const e of workout.exercises) {
    const picked = chosenRaw(state, workoutId, e);
    if (pools.get(e.id)!.includes(picked) && !taken.has(picked)) {
      settled.set(e.id, picked);
      taken.add(picked);
    }
  }
  for (const e of workout.exercises) {
    if (settled.has(e.id)) continue;
    const pool = pools.get(e.id)!;
    const spare = () =>
      hiddenExercises(state).find(
        (x) => !x.restricted && x.autoSelect !== false && isPattern(x, e.pattern) && !taken.has(x.id),
      )?.id;
    const pick = pool.find((id) => !taken.has(id)) ?? spare() ?? pool[0];
    settled.set(e.id, pick);
    taken.add(pick);
  }
  return settled;
};

/**
 * The raw choice for a slot without the duplicate filtering, used to work out
 * what other slots have taken. Falls back to the first built-in option.
 */
const chosenRaw = (state: SessionState, workoutId: string, entry: Entry): string =>
  state.choices[slotKey(workoutId, entry.id)] ?? entry.options[0];

/**
 * The exercise filling a slot: your choice, else the first option no other
 * slot has (see `settleSlots`).
 */
export const chosen = (
  state: SessionState,
  workoutId: string,
  entry: Entry,
): string => {
  const settled = settleSlots(state, workoutId).get(entry.id);
  if (settled !== undefined) return settled;
  // A slot that isn't the workout's own: on its own, as it stands.
  const picked = chosenRaw(state, workoutId, entry);
  const pool = poolFor(state, workoutId, entry);
  return pool.includes(picked) ? picked : pool[0];
};

/**
 * Fill every slot of a workout with what this kit allows, top to bottom.
 *
 * `choices` are swaps you made for this kit — your own pick wins as long as
 * the kit has what it needs. `avoid` is what you have ruled out. A slot gets
 * null when nothing fits, and sits that workout out. Each exercise fills one
 * slot at most, so a glute bridge can't be both the hinge and the hamstrings.
 *
 * With a gym's kit and the usual choices this is exactly `chosen`, slot by
 * slot. See `lib/fill.ts` for how a lift too light or too heavy for the
 * weights on hand gives way.
 */
export const fillWorkout = (
  state: SessionState,
  workout: Workout,
  kit: Kit,
  choices: Record<string, string> = state.choices,
  avoid: readonly string[] = state.avoid ?? [],
): Record<string, string | null> => {
  const taken = new Set<string>();
  const usable = (id: string) => !avoid.includes(id) && !taken.has(id) && fits({ id }, kit);
  const candidate = (entry: Entry) => (id: string): Candidate => {
    const ex = byId(id)!;
    const due = dueRecord(state, id, entry.scheme);
    const known = Object.values(state.history).some((record) => record.exerciseId === id || record.exerciseId === TWIN[id]);
    return { ex, due: due.weight, maxed: due.maxed, lighterThan: due.lighterThan, known };
  };
  // Your catalogue first, then the library: a gym catalogue has no push-ups
  // in it, and a hotel room needs them.
  const library = hiddenExercises(state).filter((e) => !e.restricted && e.autoSelect !== false);
  const filled: Record<string, string | null> = {};
  for (const entry of workout.exercises) {
    // What the slot holds at a full gym: everything else is ranked by how
    // close it is to that (see `lib/similar.ts`), so a BB bench press gives
    // way to a DB bench press before a floor press. The slot's own options
    // come in even from the library: a plan made at first launch names
    // exercises nobody has added yet.
    //
    // What it holds is your choice, else the plan's own first exercise, even
    // one not in your catalogue yet. (`chosen` alone only knows the
    // catalogue: on a new install the Advanced plan's kettlebell press,
    // swing and pistol squat were not in it, so each slot was ranked from
    // some other lift and filled with that: a barbell bench press in a plan
    // that has no barbell. Found 17 December 2026.)
    const own = state.choices[slotKey(workout.id, entry.id)] === undefined ? entry.options.find((id) => byId(id) && !avoid.includes(id)) : undefined;
    const planned = byId(own ?? chosen(state, workout.id, entry));
    const closest = (ids: string[]) => closestFirst(planned, ids.map((id) => byId(id)!)).map((e) => e.id);
    const pool = closest([
      ...new Set([
        ...entry.options.filter((id) => byId(id) && !avoid.includes(id)),
        ...poolFor(state, workout.id, entry),
        ...library.filter((e) => isPattern(e, entry.pattern)).map((e) => e.id),
      ]),
    ]);
    const mine = choices[slotKey(workout.id, entry.id)];
    const standIn = STAND_IN[entry.pattern];
    const standIns = standIn
      ? closest([...catalogue(state).filter((e) => !e.restricted), ...library]
          .filter((e) => isPattern(e, standIn))
          .map((e) => e.id))
      : [];
    const ofKind = (pattern: Pattern) =>
      closest([...catalogue(state).filter((e) => !e.restricted), ...library]
        .filter((e) => isPattern(e, pattern) && usable(e.id))
        .map((e) => e.id))
        .map(candidate(entry));
    const id =
      mine && pool.includes(mine) && usable(mine) && fitOf(candidate(entry)(mine), kit) !== "heavy"
        ? mine
        : (pick(
            pool.filter(usable).map(candidate(entry)),
            standIns.filter(usable).map(candidate(entry)),
            kit,
          ) ??
          (FALL_BACK[entry.pattern] ?? []).reduce<string | null>(
            (found, pattern) => found ?? pick(ofKind(pattern), [], kit),
            null,
          ));
    filled[entry.id] = id;
    if (id) taken.add(id);
  }
  return filled;
};

/** What a plan is trained with: its own kit, or a full gym. */
export const kitOfLoop = (state: SessionState, id: string): Kit | undefined =>
  state.loops?.find((l) => l.id === id)?.kit;

/** What the plan in use is trained with. */
export const kitAt = (state: SessionState): Kit => kitOfLoop(state, loopInUse(state)) ?? GYM;

/** One exercise that changes when a plan's equipment does: null is left out. `why` in a few words. */
type EquipmentChange = { workout: string; from: string; to: string | null; why: string };

/** What a missing thing is called, in "no bench", "needs a barbell". */
const MISSING: Partial<Record<Gear, string>> = {
  bench: "no bench",
  barbell: "needs a barbell",
  dumbbells: "needs dumbbells",
  kettlebell: "needs a kettlebell",
  pullup_bar: "needs a pull-up bar",
  machine: "needs a gym machine",
  cable: "needs a cable machine",
  resistance_band: "needs a resistance band",
  band_anchor: "needs somewhere to tie a band",
  stability_ball: "needs an exercise ball",
  medicine_ball: "needs a medicine ball",
  slam_ball: "needs a slam ball",
  rings: "needs gymnastic rings",
  suspension_trainer: "needs suspension straps",
  parallel_bars: "needs dip bars",
  ab_wheel: "needs an ab wheel",
  gym: "needs a station only a gym has",
};

/** Why an exercise gives way with this kit, in a few words. */
const whyNot = (state: SessionState, id: string, scheme: Scheme, kit: Kit): string => {
  const ex = byId(id);
  if (!ex) return "";
  if (!fits({ id }, kit)) {
    if (TWO_BELLS.has(id) && needsOf({ id }).every((g) => kit.gear.includes(g))) return "needs two kettlebells of one weight";
    const missing = needsOf({ id }).filter((g) => !kit.gear.includes(g));
    return missing.map((g) => MISSING[g]).find(Boolean) ?? "needs a station only a gym has";
  }
  const due = dueRecord(state, id, scheme);
  const weights = weightsFor(ex, kit);
  const known = Object.values(state.history).some((r) => r.exerciseId === id || r.exerciseId === TWIN[id]);
  const fit = fitOf({ ex, due: due.weight, maxed: due.maxed, lighterThan: due.lighterThan, known }, kit);
  if (fit === "heavy") return `${weightLabel(ex, nearestWeight(weights, due.weight))} is too heavy for now`;
  if (fit === "light") return "your weights are too light for it";
  if (fit === "outgrown") return "you have outgrown your heaviest weight";
  return "already in this workout";
};

/**
 * What changing a plan's equipment would do to its workouts, slot by slot,
 * before it is saved: "BB bench press → DB bench press", "Leg press, left
 * out". Only the slots that change. Paused workouts are not counted.
 */
export const equipmentChanges = (state: SessionState, planId: string, kit: Kit | undefined): EquipmentChange[] => {
  const view = viewLoop(state, planId);
  const before = kitOfLoop(state, planId);
  const runs = (w: Workout, k: Kit | undefined): Record<string, string | null> =>
    k ? fillWorkout(view, w, k) : Object.fromEntries(w.exercises.map((e) => [e.id, chosen(view, w.id, e)]));
  return planWorkouts(view).flatMap((w) => {
    const was = runs(w, before);
    const now = runs(w, kit);
    return w.exercises.flatMap((e) => {
      const from = was[e.id];
      const to = now[e.id];
      return from && from !== to
        ? [{ workout: dayName(w.name) || "Untitled", from, to, why: kit ? whyNot(view, from, e.scheme, kit) : "back at the gym" }]
        : [];
    });
  });
};

/** At a full gym, where every slot simply holds what Plan says. */
export const atGym = (state: SessionState): boolean => !kitOfLoop(state, loopInUse(state));

/** Whether the cardio machines are here — a gym, or somewhere with machines. */
const hasMachines = (state: SessionState): boolean => kitAt(state).gear.includes("machine");

/**
 * Say what a plan is trained with — undefined for a full gym. Klay fills
 * each of its slots with what is there. The plan in use keeps its kit while
 * a workout is running.
 */
export const setLoopKit = (state: SessionState, id: string, kit: Kit | undefined): SessionState => {
  const loops = withLoops(state);
  if (!loops.some((l) => l.id === id) || (state.active && id === loopInUse(state))) return state;
  return {
    ...state,
    loops: loops.map((l) => {
      if (l.id !== id) return l;
      const { kit: _old, ...rest } = l;
      return kit ? { ...rest, kit } : rest;
    }),
  };
};

/**
 * The lifts a workout runs here, each with the exercise filling it. A slot
 * with nothing here to do it with is left out.
 */
export const liftsToRun = (
  state: SessionState,
  workout: Workout,
): { entry: Entry; exerciseId: string }[] => {
  const entries = exercisesToRun(state, workout);
  if (atGym(state)) {
    return entries.map((entry) => ({ entry, exerciseId: chosen(state, workout.id, entry) }));
  }
  const filled = fillWorkout(state, workout, kitAt(state));
  return entries.flatMap((entry) => {
    const exerciseId = filled[entry.id];
    return exerciseId ? [{ entry, exerciseId }] : [];
  });
};

/** The slots a workout leaves out here, for want of anything to do them with. */
export const sittingOut = (state: SessionState, workout: Workout): Entry[] => {
  const running = new Set(liftsToRun(state, workout).map((l) => l.entry.id));
  return exercisesToRun(state, workout).filter((e) => !running.has(e.id));
};

/**
 * The weight you are due: its own record, otherwise a first-use estimate.
 * Related exercises never lend their rep ladder or replace an existing record.
 */
const dueRecord = (state: SessionState, exerciseId: string, scheme: Scheme) => {
  const own = state.history[key(exerciseId, scheme)];
  const ex = byId(exerciseId)!;
  const latest = Object.values(state.history).filter((record) => record.exerciseId === exerciseId)
    .reduce<ExerciseState | undefined>((best, record) => !best || (record.lastTrainedAt ?? 0) > (best.lastTrainedAt ?? 0) ? record : best, undefined);
  const start = own ?? startFor(state, ex);
  // A hold whose range was changed in the editor has no record under the
  // new range yet. It carries on from the seconds it had reached, and one
  // step on if it had topped out, never back at the bottom: 40 seconds of
  // a hollow hold given a top of 120 is 50 next, not 20.
  if (!own && latest && setsOwnSeconds(ex)) {
    const at = Object.keys(state.history).find((k) => state.history[k] === latest)!;
    const was = targetOf(ladderOf(ex, at.slice(at.lastIndexOf(":") + 1) as Scheme), latest);
    const ladder = ladderOf(ex, scheme);
    const reached = Math.max(0, ladder.filter((s) => s <= was).length - 1);
    const rung = latest.maxed && reached < ladder.length - 1 ? reached + 1 : reached;
    return { ...start, weight: latest.weight, rung, lastTrainedAt: latest.lastTrainedAt, lastPerformed: latest.lastPerformed };
  }
  if (latest) {
    // Rep ladders belong to a rep range; the weight belongs to the exercise.
    // A different range must not revive a stale weight or a near-complete climb.
    return { ...start, weight: latest.weight,
      ...(latest.weight !== start.weight ? { rung: 0, downStreak: 0, reloading: false, maxed: latest.maxed, lighterThan: latest.lighterThan } : {}),
      lastPerformed: latest.lastPerformed ?? start.lastPerformed,
    };
  }
  return start;
};

/**
 * A weight served this much over the one you are due — the only dumbbell
 * here is heavier — starts at the bottom of the reps rather than wherever
 * the ladder had got to: 20 kg for a goblet squat due at 12.5 is 6 reps,
 * not 10. Only where the place has some weights and not others.
 */
export const HEAVIER_START = 1.15;

/** A record met at the weight actually served: see `HEAVIER_START`. */
const servedAt = (state: SessionState, st: ExerciseState, weight: number): ExerciseState => {
  const ex = byId(st.exerciseId);
  const sparse = ex && weightsFor(ex, kitAt(state));
  if (!sparse || st.weight <= 0 || weight <= st.weight * HEAVIER_START) return { ...st, weight };
  const { extra: _extra, ...rest } = st;
  return { ...rest, weight, rung: 0, reloading: false };
};

/** The weight to use here: the one you are due, or the nearest the place has. */
const weightHere = (state: SessionState, ex: Exercise, due: number): number =>
  nearestWeight(weightsFor(ex, kitAt(state)), due);

// ---- the workouts ----

export const workoutById = (state: SessionState, id: string): Workout | undefined =>
  state.workouts.find((w) => w.id === id);

/**
 * What a workout will ask of you if you start it now, in the order it runs:
 * the opening cardio, each lift with the sets, reps and weight it
 * would prescribe, the closing cardio, then mobility. For the Today screen,
 * before anything is built.
 */
export type Level = { at: number; of: number; name: string };

/**
 * Where you are on a ladder: where you were placed, else — a ladder that
 * came to an exercise you already do, like Dips — the highest of its levels
 * you have ever done, so it never asks what your history already says.
 * Undefined: never placed and never done, so the first time asks.
 */
export const placedOn = (state: SessionState, chain: Chain): number | undefined => {
  const placed = state.steps?.[chain.id];
  if (placed !== undefined) return placed;
  const done = new Set(Object.values(state.history).filter((r) => r.lastPerformed).map((r) => r.exerciseId));
  for (let at = chain.steps.length - 1; at >= 0; at--) if (done.has(chain.steps[at].exerciseId)) return at;
  return undefined;
};

/**
 * Your level on a ladder a workout names — pull-up, push-up — counted from
 * the easiest, with the move that level is: "level 2 of 4, scapular
 * pull-up". Where you were placed, else where the ladder starts you. Not for
 * an ordinary exercise, even one that is also a ladder's step.
 */
export const levelOf = (state: SessionState, exerciseId: string): Level | undefined => {
  const chain = chainFor(exerciseId);
  if (!chain) return undefined;
  const at = Math.min(placedOn(state, chain) ?? chain.start, chain.steps.length - 1);
  return { at: at + 1, of: chain.steps.length, name: byId(chain.steps[at].exerciseId)?.name ?? "" };
};

export type PreviewRow = {
  id: string;
  name: string;
  /** A lift: the exercise it is, for its tool's symbol. */
  exerciseId?: string;
  /** "3 × 6", "1 km", "5 min", "about 4 min", "step 2 of 6". */
  amount: string;
  /** The weight, for a loaded lift. */
  weight?: string;
  /**
   * For a lift, what changed since you last did it: the weight went up or
   * came down, it reloads today — same weight, back two rungs — or you never
   * have done it ("new": its weight is still the app's opening guess unless
   * you set one).
   */
  change?: "up" | "down" | "reload" | "new";
  /** The weight is the opening guess for a lift you have never touched. */
  guess?: boolean;
  /** A plain explanation of this exercise's change since its last session. */
  adjustment?: string;
  /** Compact visible label; the full explanation remains available to screen readers. */
  adjustmentLabel?: string;
  /** A ladder: your level on it, counted from the easiest, and that level's move. */
  level?: Level;
  /** A routine: how many moves it plays, one after another. */
  moves?: number;
  /** Which shape and colour it gets. */
  family: Family;
  /** About how long it takes, in minutes, not rounded: what `workoutMinutes` counts for it. */
  minutes: number;
};

/** Compare today's actual prescription with the last target, including rep-only changes. */
const previewAdjustment = (state: ExerciseState, prescription: Prescription): { label: string; detail: string } | undefined => {
  const note = (label: string, detail: string) => ({ label, detail });
  const last = state.lastPerformed;
  if (!last) return undefined;
  const ex = prescription.exercise;
  const before = weightLabel(ex, last.weight);
  if (state.weight !== last.weight) {
    if (ex.holds) {
      return note(state.weight > last.weight ? "Longer hold" : "Shorter hold", `${state.weight > last.weight ? "Longer" : "Shorter"} hold this time — previously ${before}.`);
    }
    if (ex.assistable && (state.weight < 0 || last.weight < 0)) {
      return note(state.weight < last.weight ? "More help" : "Less help", `${state.weight < last.weight ? "More" : "Less"} assistance this time — previously ${before}.`);
    }
    return note(state.weight > last.weight ? "Heavier" : "Lighter", `${state.weight > last.weight ? "Heavier" : "Lighter"} this time — ${state.weight > last.weight ? "up" : "down"} from ${before}.`);
  }
  const target = `${prescription.reps}${ex.timed ? " seconds" : " reps"}`;
  const durationName = ex.movements?.includes("carry") ? "set" : "hold";
  const load = ex.timed ? "" : ex.holds ? "Same hold, " : "Same weight, ";
  if (prescription.reload === "start") {
    return note("Practise", `${load}back to ${target} to practise control before ${ex.holds ? "lengthening the hold" : "adding weight"}.`);
  }
  if (prescription.reps < last.target) {
    return ex.timed
      ? note(`Shorter ${durationName}`, `Shorter ${durationName} this time: ${target}. Build back up.`)
      : note("Fewer reps", `${load}fewer reps this time: ${prescription.reps}. Build back up.`);
  }
  if (prescription.reps > last.target) {
    return ex.timed
      ? note(`Longer ${durationName}`, `Longer ${durationName} this time: ${target}.`)
      : note("More reps", `${load}up to ${target} this time.`);
  }
  return undefined;
};

/**
 * The exercises a workout runs: all of them, or the first two when workouts
 * are short — test mode's switch, or the `EXPO_PUBLIC_SHORT_WORKOUTS` build.
 */
export const exercisesToRun = (state: SessionState, workout: Workout): Entry[] =>
  SHORT_WORKOUTS || state.shortWorkouts ? workout.exercises.slice(0, 2) : workout.exercises;

export const workoutPreview = (state: SessionState, workout: Workout, now = Date.now()): PreviewRow[] => {
  const easy = !!easyWeek(state, now);
  const lifts = liftsToRun(state, workout).map(({ entry, exerciseId }): PreviewRow => {
    const ex = byId(exerciseId)!;
    const known = Object.values(state.history).some((record) => record.exerciseId === baseId(ex.id));
    const due = dueRecord(state, ex.id, entry.scheme);
    const here = weightHere(state, ex, due.weight);
    // What Start will give, an easy week's lighter load included.
    const load = easy ? easyLoad(state, ex, entry, here) : { weight: here, sets: setsFor(entry) };
    const st = servedAt(state, due, load.weight);
    const p = prescribe(st, entry.scheme, load.sets);
    // Speed work takes its weight from another lift on the day; jumps have none.
    const loaded = !entry.derive && !ex.unloaded;
    const last = st.lastPerformed;
    const change = !last
      ? "new"
      : !loaded || easy
        ? undefined
        : st.weight > last.weight
          ? "up"
          : st.weight < last.weight
            ? "down"
            : p.reload === "start"
              ? "reload"
              : undefined;
    const adjustment = loaded && !easy ? previewAdjustment(st, p) : undefined;
    return {
      id: entry.id,
      name: ex.name,
      exerciseId: ex.id,
      amount: `${p.sets} × ${p.reps}${ex.timed ? " s" : ""}${ex.sides ? " each side" : ""}`,
      weight: loaded ? weightLabel(ex, st.weight) : undefined,
      change,
      guess: !known,
      adjustment: adjustment?.detail,
      adjustmentLabel: adjustment?.label,
      level: levelOf(state, ex.id),
      family: familyOf(ex),
      minutes: p.sets * SET_MINUTES,
    };
  });
  const block = (where: CardioWhere, id: string): PreviewRow[] => {
    const plan = cardioHere(state, workout, where);
    return plan ? [{ id, name: plan.machine.name, amount: cardioAmount(plan), family: "cardio", minutes: plan.minutes ?? CARDIO_MINUTES }] : [];
  };
  const routine = (r: MobilityRoutine | null, id: string): PreviewRow[] =>
    r ? [{ id, name: r.name, amount: `${r.moves.length} ${r.moves.length === 1 ? "move" : "moves"} · ${routineMinutes(r)} min`, moves: r.moves.length, family: "mobility", minutes: routineMinutes(r) }] : [];
  // As the session runs them: see `buildWorkout`.
  const lift = new Map(lifts.map((l) => [l.id, l]));
  const rows = (part: Block): PreviewRow[] =>
    partContents(state, workout, part).flatMap((p): PreviewRow[] =>
      "entry" in p ? (lift.has(p.id) ? [lift.get(p.id)!] : [])
      : "cardio" in p ? block(p.cardio, p.id)
      : routine(p.routine === "warmup" ? warmupHere(state, workout) : routinePlan(state, workout, p.routine), p.id),
    );
  // Each at your own pace at this workout, as the whole is (`workoutMinutes`).
  const pace = workoutPace(state, workout.id);
  return [...rows("start"), ...rows("main"), ...rows("finish")].map((row) => ({ ...row, minutes: row.minutes * pace }));
};

/** A set with its rest, in minutes, for saying how long a workout takes. */
const SET_MINUTES = 2.25;

/**
 * About how long a workout takes, in minutes, to the nearest five: its
 * cardio and routines as long as they are, and each set of a lift with its
 * rest. (A short version of the day, the warm-up and two lifts, was
 * offered under Start for a day, 18 December 2026: not liked, taken out.)
 * Once you have done the workout, the sum is taken at your own pace at it:
 * see `workoutPace`.
 */
export const workoutMinutes = (state: SessionState, workout: Workout): number => {
  const sets = new Map(liftsToRun(state, workout).map(({ entry }) => [entry.id, setsFor(entry)]));
  const of = (part: Block): number =>
    partContents(state, workout, part).reduce((n, p) => {
      if ("entry" in p) return n + (sets.get(p.id) ?? 0) * SET_MINUTES;
      if ("cardio" in p) {
        const plan = cardioHere(state, workout, p.cardio);
        return n + (plan ? plan.minutes ?? CARDIO_MINUTES : 0);
      }
      const r = p.routine === "warmup" ? warmupHere(state, workout) : routinePlan(state, workout, p.routine);
      return n + (r ? routineMinutes(r) : 0);
    }, 0);
  return Math.max(5, Math.round(((of("start") + of("main") + of("finish")) * workoutPace(state, workout.id)) / 5) * 5);
};

/**
 * This week, Monday first: for each day, the workout finished on it (its
 * id, the last if there were two), or null. Today shows it as seven
 * circles, as the first film does: what counts is that you went.
 */
export const weekSoFar = (state: SessionState, now: number = Date.now()): { workoutId: string | null; today: boolean }[] => {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const today = (new Date(now).getDay() + 6) % 7;
  const days: (string | null)[] = Array(7).fill(null);
  for (const l of state.log ?? []) {
    if (l.finishedAt < monday.getTime()) continue;
    const day = (new Date(l.finishedAt).getDay() + 6) % 7;
    if (l.finishedAt < monday.getTime() + 7 * 86400000) days[day] = l.workoutId;
  }
  return days.map((workoutId, i) => ({ workoutId, today: i === today }));
};

/**
 * The workout's own family, its shape and colour: from its kind, else from
 * what is in it — see `familyOfLifts`. Today shows it as the big shape over
 * the name. A workout with no lifts is its cardio or stretch.
 */
export const workoutFamily = (state: SessionState, workout: Workout): Family => {
  const rows = workoutPreview(state, workout);
  const lifts = rows.filter(
    (r) => r.family !== "cardio" && r.family !== "mobility",
  );
  return familyOfLifts(kindOf(workout), lifts.map((r) => r.family)) ?? rows[0]?.family ?? "push";
};

/** The family of the item on screen, for the lift screen's colour. */
export const itemFamily = (item: Item): Family =>
  item.kind === "cardio" || item.kind === "mobility"
    ? item.kind
    : familyOf(byId(ladderGoal(item.chain ?? item.exerciseId)));

/**
 * A step on a ladder takes its goal's colour (23 December 2026): a dead hang
 * on the way to a pull-up is a pull card like every other level, so moving
 * between levels never changes the card's colour.
 */
// By the item's chain, not its exercise: on any level but the goal the exercise is that step's own, which is no chain's id.
const ladderGoal = (id: string): string => {
  const chain = chainFor(id);
  return chain ? chain.steps[chain.steps.length - 1].exerciseId : id;
};

/**
 * The workout Start will run. Falls back to the first if the id has gone;
 * none only in a new plan that has no workouts yet.
 */
export const upNext = (state: SessionState): Workout | undefined =>
  workoutById(state, state.nextWorkout) ?? state.workouts[0];

/**
 * The id of the workout after this one, wrapping at the bottom. A workout
 * that no longer exists — deleted mid-session — hands over to whatever is
 * already queued as next, which the delete moved on for it.
 */
/** The workout that comes after this session's, once it is finished. */
export const nextAfterSession = (state: SessionState): Workout | undefined => {
  if (!state.active) return undefined;
  const id = following(state, state.active.workoutId);
  return state.workouts.find((w) => w.id === id);
};

const following = (state: SessionState, id: string): string => {
  const queue = state.workoutQueue?.filter((id) => workoutById(state, id));
  const queuedAt = queue?.indexOf(id) ?? -1;
  if (queue && queuedAt >= 0 && queuedAt + 1 < queue.length) return queue[queuedAt + 1];
  const i = state.workouts.findIndex((w) => w.id === id);
  if (i === -1) return upNext(state)?.id ?? id;
  return state.workouts[(i + 1) % state.workouts.length].id;
};

/** Consume a one-time queue only when a workout is finished or explicitly skipped. */
const advanceWorkout = (
  state: SessionState,
  id: string,
): Pick<SessionState, "nextWorkout" | "workoutQueue" | "postponed"> => {
  const queue = state.workoutQueue?.filter((id) => workoutById(state, id));
  const at = queue?.indexOf(id) ?? -1;
  const remaining = at >= 0 ? queue!.slice(at + 1) : [];
  // Done or skipped, it is no longer waiting.
  const waiting = state.postponed?.filter((p) => p !== id && workoutById(state, p));
  return {
    nextWorkout: following(state, id),
    workoutQueue: remaining.length > 0 ? remaining : undefined,
    postponed: waiting && waiting.length > 0 ? waiting : undefined,
  };
};

/**
 * The next few workouts in the order Start will run them, today's first —
 * the waiting line, then the cycle. For showing what a choice leads to.
 */
export const upcomingWorkouts = (state: SessionState, count: number): Workout[] => {
  const out: Workout[] = [];
  let s = state;
  for (let i = 0; i < count; i++) {
    const w = upNext(s);
    if (!w) break;
    out.push(w);
    s = { ...s, ...advanceWorkout(s, w.id) };
  }
  return out;
};

/** Move one element of a list to another index. */
const move = <T,>(list: T[], from: number, to: number): T[] => {
  if (from === to || from < 0 || from >= list.length) return list;
  const next = [...list];
  const [picked] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, picked);
  return next;
};

/** Change one workout, leaving the rest as they are. */
const patchWorkout = (
  state: SessionState,
  id: string,
  fn: (w: Workout) => Workout,
): SessionState => ({
  ...state,
  workouts: state.workouts.map((w) => (w.id === id ? fn(w) : w)),
});

/** A workout of the plan everyone starts on, as Klay makes it; undefined for any other workout. */
const defaultWorkout = (state: SessionState, id: string): Workout | undefined =>
  loopInUse(state) === FIRST_LOOP ? readyWorkouts(state, "advanced").find((w) => w.id === id) : undefined;

/** Whether this is one of Klay's own workouts in the plan everyone starts on: only those can be reset. */
export const isDefaultWorkout = (state: SessionState, id: string): boolean => !!defaultWorkout(state, id);

/** Whether resetting it would change anything; never the workout being trained. */
export const canResetWorkout = (state: SessionState, id: string): boolean => {
  const made = defaultWorkout(state, id);
  const now = state.workouts.find((w) => w.id === id);
  if (!made || !now || state.active?.workoutId === id) return false;
  return JSON.stringify(now) !== JSON.stringify(made) || Object.keys(state.choices).some((k) => k.split("/")[0] === id);
};

/**
 * One workout back as Klay made it: its name, its exercises, sets, ranges
 * and order, its cardio and routines, and every swap in it. The rest of the
 * plan, its place in the turn, weights and history stay.
 */
export const resetWorkout = (state: SessionState, id: string): SessionState => {
  const made = defaultWorkout(state, id);
  if (!made || !canResetWorkout(state, id)) return state;
  const lifts = new Set(made.exercises.flatMap((e) => e.options));
  return {
    ...patchWorkout(state, id, () => ({ ...made, exercises: made.exercises.map((e) => ({ ...e })) })),
    choices: Object.fromEntries(Object.entries(state.choices).filter(([k]) => k.split("/")[0] !== id)),
    // What it names is in your lists again.
    hidden: state.hidden.filter((x) => !lifts.has(x)),
  };
};

/**
 * Add a copy of a workout — running or paused — at the bottom of the cycle:
 * the same exercises, the same choice in every slot, the same cardio and
 * stretch, named "Legs 2". The template is a workout you already have.
 */
export const copyWorkout = (state: SessionState, fromId: string, id: string): SessionState => {
  const paused = state.removedWorkouts.map((r) => r.workout);
  const from = [...state.workouts, ...paused].find((w) => w.id === fromId);
  if (!from) return state;
  const taken = new Set([...state.workouts, ...paused].map((w) => w.name));
  const base = from.name || "Workout";
  let n = 2;
  while (taken.has(`${base} ${n}`)) n++;
  // Slot choices are keyed by workout, so the copy gets its own set.
  const choices = { ...state.choices };
  for (const [key, exerciseId] of Object.entries(state.choices)) {
    if (key.startsWith(`${fromId}/`)) choices[`${id}/${key.slice(fromId.length + 1)}`] = exerciseId;
  }
  return {
    ...state,
    choices,
    // A copy is the same kind of workout, including Klay's own that predate kinds.
    workouts: [...state.workouts, { ...from, id, name: `${base} ${n}`, kind: kindOf(from) }],
  };
};

/**
 * Add a new workout of a kind at the bottom of the cycle, ready to train:
 * the kind's own balanced lifts, the cardio, warm-up and stretch that every
 * day gets, named for the kind — "Pull", or "Pull 2" when you have one.
 * Empty has the same frame and no lifts. See `KIND_LIFTS`.
 */
export const addWorkoutOfKind = (state: SessionState, id: string, kind: WorkoutKind): SessionState => {
  const paused = state.removedWorkouts.map((r) => r.workout);
  const taken = new Set([...state.workouts, ...paused].map((w) => w.name));
  const base = KIND_NAME[kind];
  let name = base;
  for (let n = 2; taken.has(name); n++) name = `${base} ${n}`;
  const exercises = KIND_LIFTS[kind]();
  const used = new Set(exercises.flatMap((e) => e.options));
  return {
    ...state,
    workouts: [...state.workouts, {
      id, name, kind, subtitle: kind === "free" ? "" : KIND_SUBTITLE[kind], exercises,
      // Ready anywhere, even while the saved place is still the gym.
      ...(kind === "bodyweight" ? { cardio: { open: null, close: null } } : {}),
    }],
    // What it uses joins your catalogue, as Add exercise would do.
    hidden: state.hidden.filter((h) => !used.has(h)),
  };
};

/**
 * Gentle words about a workout's balance, for its sheet. Never a rule:
 * nothing stops you training it. A full body workout missing a whole part
 * of the body says which; any workout past eight lifts says six is plenty.
 */
export const balanceNotes = (state: SessionState, workout: Workout): string[] => {
  const notes: string[] = [];
  const lifts = workout.exercises
    .map((e) => lookup(state, chosen(state, workout.id, e)))
    .filter((e): e is Exercise => e !== undefined);
  if (kindOf(workout) === "full" && lifts.length > 0) {
    const has = new Set(lifts.map((e) => familyOf(e)));
    const missing = (["legs", "push", "pull"] as const).filter((f) => !has.has(f));
    const words = { legs: "legs", push: "pressing", pull: "pulling" };
    if (missing.length > 0) {
      const list = missing.map((f) => words[f]);
      const said = list.length === 1 ? list[0] : `${list.slice(0, -1).join(", ")} or ${list.at(-1)}`;
      notes.push(`No ${said} exercise yet. A full body day has one of each.`);
    }
  }
  if (lifts.length > LONG_WORKOUT) notes.push(`That's a long one: ${lifts.length} exercises. Six is plenty.`);
  return notes;
};

export const renameWorkout = (
  state: SessionState,
  id: string,
  patch: { name?: string; subtitle?: string },
): SessionState => patchWorkout(state, id, (w) => ({ ...w, ...patch }));

/** All workouts in their Plan positions, including paused ones. Older saves are reconstructed. */
export const planWorkouts = (state: SessionState): Workout[] => {
  const rows = [...state.workouts];
  for (const r of [...state.removedWorkouts].reverse()) rows.splice(Math.min(r.at, rows.length), 0, r.workout);
  const order = state.planOrder ?? rows.map((w) => w.id);
  return [...rows].sort((a, b) => {
    const rank = (id: string) => order.includes(id) ? order.indexOf(id) : order.length + rows.findIndex((w) => w.id === id);
    return rank(a.id) - rank(b.id);
  });
};

/**
 * Plan after a drag that may cross from Active to Paused or back: `active`
 * and `paused` are every workout's id, in their new order. A workout dragged
 * down is paused, one dragged up is resumed, and the order is as dropped.
 *
 * Refused — the state comes back unchanged — if nothing would be left
 * active, or the workout you are training would be paused. If what was next
 * is paused, the next active one after it in the old order is next instead.
 */
export const arrangePlan = (state: SessionState, active: string[], paused: string[]): SessionState => {
  const all = new Map([...state.workouts, ...state.removedWorkouts.map((r) => r.workout)].map((w) => [w.id, w]));
  if (active.length === 0 || active.length + paused.length !== all.size) return state;
  if (state.active && paused.includes(state.active.workoutId)) return state;
  if (![...active, ...paused].every((id) => all.has(id))) return state;
  const old = [...state.workouts.map((w) => w.id), ...state.removedWorkouts.map((r) => r.workout.id)];
  let next = state.nextWorkout;
  if (!active.includes(next)) {
    const from = old.indexOf(next);
    const after = [...old.slice(from + 1), ...old.slice(0, from)];
    next = after.find((id) => active.includes(id)) ?? active[0];
  }
  return {
    ...state,
    workouts: active.map((id) => all.get(id)!),
    removedWorkouts: paused.map((id, at) => ({ workout: all.get(id)!, at: active.length + at })),
    nextWorkout: next,
    workoutQueue: state.workoutQueue?.filter((id) => active.includes(id)),
    postponed: state.postponed?.filter((id) => active.includes(id)),
    planOrder: [...active, ...paused],
  };
};

/**
 * For a save from the time loops were gone (before version 23): the loops of
 * an older one fold into one list, every workout in them kept, paused under
 * the running ones. `intoLoops` then sorts them into plans.
 */
export const foldLoops = (state: SessionState): SessionState => {
  if (!state.loops) return state;
  const { loops, ...rest } = state;
  const have = new Set([...state.workouts, ...state.removedWorkouts.map((r) => r.workout)].map((w) => w.id));
  const removed = [...state.removedWorkouts];
  for (const loop of loops) {
    if (!loop.body) continue;
    const theirs = [...loop.body.workouts, ...loop.body.removedWorkouts.map((r) => r.workout)];
    for (const workout of theirs) {
      if (have.has(workout.id)) continue;
      have.add(workout.id);
      removed.push({ workout, at: state.workouts.length + removed.length });
    }
  }
  return { ...rest, removedWorkouts: removed };
};

/** Whether a workout can be paused. The last one stays: the loop needs something in it. */
export const canPauseWorkout = (state: SessionState): boolean => state.workouts.length > 1;

/**
 * Pause a workout: it leaves the loop and waits, exactly as it was — its
 * exercises, its choices, its place. If it was next, the one after it becomes
 * next, so the loop carries on from the same place. Training history is per
 * exercise, not per workout, so nothing you lifted is touched either way.
 */
export const pauseWorkout = (state: SessionState, id: string): SessionState => {
  if (!canPauseWorkout(state) || state.active?.workoutId === id) return state;
  const at = state.workouts.findIndex((w) => w.id === id);
  if (at === -1) return state;
  return {
    ...state,
    planOrder: planWorkouts(state).map((w) => w.id),
    workouts: state.workouts.filter((w) => w.id !== id),
    nextWorkout: state.nextWorkout === id ? following(state, id) : state.nextWorkout,
    workoutQueue: state.workoutQueue?.filter((queued) => queued !== id),
    postponed: state.postponed?.filter((waiting) => waiting !== id),
    removedWorkouts: [
      ...state.removedWorkouts.filter((r) => r.workout.id !== id),
      { workout: state.workouts[at], at },
    ],
  };
};

/**
 * Delete a workout directly, with its slot choices and queue references.
 * Keep at least one workout and protect the session currently in progress.
 * Logged training and exercise records belong to the past and stay intact.
 */
export const deleteWorkout = (state: SessionState, id: string): SessionState => {
  const running = state.workouts.some((w) => w.id === id);
  const paused = state.removedWorkouts.some((r) => r.workout.id === id);
  if ((!running && !paused) || state.active?.workoutId === id || (running && state.workouts.length === 1)) return state;
  const choices = { ...state.choices };
  for (const k of Object.keys(choices)) if (k.startsWith(`${id}/`)) delete choices[k];
  return {
    ...state,
    choices,
    workouts: state.workouts.filter((w) => w.id !== id),
    planOrder: planWorkouts(state).map((w) => w.id).filter((workoutId) => workoutId !== id),
    nextWorkout: state.nextWorkout === id ? following(state, id) : state.nextWorkout,
    workoutQueue: state.workoutQueue?.filter((workoutId) => workoutId !== id),
    postponed: state.postponed?.filter((workoutId) => workoutId !== id),
    removedWorkouts: state.removedWorkouts.filter((r) => r.workout.id !== id),
  };
};

/**
 * Plan's list in a new order: `ids` is every workout, running and paused,
 * as dropped. A paused one keeps its place among the others and stays
 * paused; the running ones take turns in the order they now stand.
 */
export const orderPlan = (state: SessionState, ids: string[]): SessionState => {
  const running = new Set(state.workouts.map((w) => w.id));
  const after = arrangePlan(state, ids.filter((id) => running.has(id)), ids.filter((id) => !running.has(id)));
  return after === state ? state : { ...after, planOrder: ids };
};

/**
 * Put a paused workout back where it sat, or at the bottom if the loop has
 * since got shorter. What is next does not change.
 */
export const resumeWorkout = (state: SessionState, id: string): SessionState => {
  const entry = state.removedWorkouts.find((r) => r.workout.id === id);
  if (!entry || workoutById(state, id)) return state;
  const workouts = [...state.workouts];
  const order = planWorkouts(state);
  const position = order.filter((w) => state.workouts.some((active) => active.id === w.id) || w.id === id).findIndex((w) => w.id === id);
  workouts.splice(position, 0, entry.workout);
  return {
    ...state,
    workouts,
    planOrder: order.map((w) => w.id),
    removedWorkouts: state.removedWorkouts.filter((r) => r.workout.id !== id),
  };
};

/** Make a workout the next one Start runs. */
export const setNextWorkout = (state: SessionState, id: string): SessionState =>
  workoutById(state, id)
    ? { ...state, nextWorkout: id, workoutQueue: undefined, postponed: undefined }
    : state;

// ---- plans ----
//
// In the code a plan is a loop: a set of workouts taking turns. Settings
// calls them plans. Only one is in use; the others wait exactly as they
// were. History, notes and the log belong to no plan, so a lift's weight is
// the same whichever plan it is trained in.

/** The id of the plan in use when there is no list of plans (a save from before plans). */
export const FIRST_LOOP = "ppl";

/** A plan's own fields, taken from the state while it is the one in use. */
const bodyOf = (state: SessionState): LoopBody => ({
  workouts: state.workouts,
  nextWorkout: state.nextWorkout,
  workoutQueue: state.workoutQueue,
  postponed: state.postponed,
  removedWorkouts: state.removedWorkouts,
  planOrder: state.planOrder,
});

/** A plan waiting with these workouts, the first of them next. */
const waitingBody = (workouts: Workout[]): LoopBody => ({
  workouts,
  nextWorkout: workouts[0]?.id ?? "",
  removedWorkouts: [],
});

/** The plans everyone starts with: Push, pull, legs in use, the others waiting. */
const startingLoops = (): Loop[] => [
  { id: "ppl", name: PLAN_NAME.ppl },
  { id: "pplppl", name: PLAN_NAME.pplppl, body: waitingBody(PLANS.pplppl) },
  { id: "kettlebell_flow", name: PLAN_NAME.kettlebell_flow, body: waitingBody(PLANS.kettlebell_flow) },
  { id: "glutes_home", name: PLAN_NAME.glutes_home, body: waitingBody(PLANS.glutes_home) },
];

/** The id of the plan in use. */
export const loopInUse = (state: SessionState): string =>
  state.loops?.find((l) => !l.body)?.id ?? FIRST_LOOP;

/**
 * The state with this plan in place of the one in use: every function that
 * works on the plan then works on it. A workout in progress is untouched.
 * The same state for the plan already in use, or one that isn't there.
 */
export const viewLoop = (state: SessionState, id: string): SessionState => {
  const target = state.loops?.find((l) => l.id === id);
  if (!state.loops || !target?.body) return state;
  const current = loopInUse(state);
  const b = target.body;
  return {
    ...state,
    // Each one set, so nothing of the plan being put away is left behind.
    workouts: b.workouts,
    nextWorkout: b.nextWorkout,
    workoutQueue: b.workoutQueue,
    postponed: b.postponed,
    removedWorkouts: b.removedWorkouts ?? [],
    planOrder: b.planOrder,
    // The plan coming in leaves its body behind and keeps its kit.
    loops: state.loops.map((l) => {
      if (l.id === current) return { ...l, body: bodyOf(state) };
      if (l.id !== id) return l;
      const { body: _body, ...rest } = l;
      return rest;
    }),
  };
};

/** Do something to one plan, in use or not; the plan in use stays the one in use. */
export const inLoop = (
  state: SessionState,
  id: string,
  fn: (loop: SessionState) => SessionState,
): SessionState => {
  const current = loopInUse(state);
  if (id === current) return fn(state);
  if (!state.loops?.some((l) => l.id === id)) return state;
  const view = viewLoop(state, id);
  const done = fn(view);
  return done === view ? state : viewLoop(done, current);
};

/**
 * Train from another plan: Today's next comes from it from now on, where it
 * left off, and the one it replaces waits exactly where it was. Its lifts
 * and routines join your lists, so nothing it names is missing. Not while a
 * workout is running.
 */
export const switchLoop = (state: SessionState, id: string): SessionState => {
  if (state.active || id === loopInUse(state)) return state;
  const s = viewLoop(state, id);
  if (s === state) return state;
  const workouts = planWorkouts(s);
  const lifts = new Set(workouts.flatMap((w) => w.exercises.flatMap((e) => e.options)));
  const routines = new Set(
    workouts.flatMap((w) =>
      [w.daily === undefined ? DAILY : w.daily, w.warmup, w.mobility, ...(w.extras ?? []).map((x) => x.routine)].filter(
        (r): r is string => !!r,
      ),
    ),
  );
  return {
    ...s,
    hidden: s.hidden.filter((x) => !lifts.has(x)),
    hiddenConditioning: s.hiddenConditioning.filter((x) => !routines.has(x)),
  };
};

type LoopSummary = { id: string; name: string; inUse: boolean; workouts: Workout[] };

/** Every plan with its workouts as Plan lists them, paused ones too. */
export const loopsOf = (state: SessionState): LoopSummary[] =>
  state.loops
    ? state.loops.map((l) => ({
        id: l.id,
        name: l.name,
        inUse: !l.body,
        workouts: planWorkouts(viewLoop(state, l.id)),
      }))
    : [{ id: FIRST_LOOP, name: PLAN_NAME.ppl, inUse: true, workouts: planWorkouts(state) }];

/** The plan's name. */
export const loopName = (state: SessionState, id: string): string =>
  loopsOf(state).find((l) => l.id === id)?.name ?? "";

/** A name no other plan has: "Travel", else "Travel 2". */
const freeLoopName = (state: SessionState, name: string, except?: string): string => {
  const base = name.trim() || "New plan";
  const taken = new Set(loopsOf(state).filter((l) => l.id !== except).map((l) => l.name));
  let free = base;
  for (let n = 2; taken.has(free); n++) free = `${base} ${n}`;
  return free;
};

/** The list of plans, made explicit for a save that only has the one in use. */
const withLoops = (state: SessionState): Loop[] =>
  state.loops ?? [{ id: FIRST_LOOP, name: PLAN_NAME.ppl }];

/** A new, empty plan, waiting until you use it. Its workouts are added on Plan. */
export const newLoop = (state: SessionState, id: string, name: string): SessionState => {
  const loops = withLoops(state);
  if (loops.some((l) => l.id === id)) return state;
  const named = freeLoopName({ ...state, loops }, name);
  return { ...state, loops: [...loops, { id, name: named, body: waitingBody([]) }] };
};

/**
 * The workouts a new plan gets for what there is to train with: Push, Pull,
 * Legs, each slot filled from that equipment and nothing you go easy on. A
 * slot nothing fills is left out. Their ids carry the plan's, so no two
 * plans share a workout. Also for showing the plan before it is made.
 */
export const workoutsForKit = (state: SessionState, planId: string, kit: Kit | undefined): Workout[] =>
  shapePlan(state, SHAPES.ppl, kit ?? GYM, state.avoid ?? []).map((w) => ({ ...w, id: `${planId}_${w.id}`, kind: kindOf(w) }));

/**
 * A new plan, made whole: its workouts are there the moment it is (see
 * `workoutsForKit`), waiting until you use it. Nothing for equipment that
 * fills no workout, or an id already taken. (`newLoop` made an empty one,
 * to be filled by hand: nobody should have to. 14 December 2026.)
 */
export const addPlan = (state: SessionState, id: string, name: string, kit: Kit | undefined): SessionState => {
  const loops = withLoops(state);
  if (loops.some((l) => l.id === id)) return state;
  const workouts = workoutsForKit(state, id, kit);
  if (workouts.length === 0) return state;
  const named = freeLoopName({ ...state, loops }, name);
  return { ...state, loops: [...loops, { id, name: named, body: waitingBody(workouts), ...(kit ? { kit } : {}) }] };
};

/**
 * A plan's name as it is said: the first one, until you name it, is "Gym Plan
 * One": a gym plan, and the first of however many. ("My plan" until 27
 * December 2026, which said neither.)
 */
export const planTitle = (state: SessionState, id: string): string => {
  const name = loopName(state, id);
  return id === FIRST_LOOP && name === PLAN_NAME.ppl ? "Gym Plan One" : name;
};

/**
 * Klay's own other plans, on every phone, waiting, whether wanted or not:
 * the old bigger plan, Kettlebell Flow and Glutes at home. Nobody chose
 * them, so the list of plans leaves them out: it is Gym Plan One, and the plans
 * you made. (Kettlebell Flow and Glutes at home were listed until 27
 * December 2026.)
 */
const OLD_EXTRAS = ["pplppl", "kettlebell_flow", "glutes_home"];

/**
 * Your plans, as the list of plans shows them: the one in use, and every
 * other you made. Klay's own other plans are left out while they wait
 * untouched; one you changed or renamed is yours and stays.
 */
export const plansOf = (state: SessionState): LoopSummary[] =>
  loopsOf(state)
    // The old bigger plan is Gym Plan One now, so its waiting copy is never
    // listed: when Gym Plan One's exercises changed (27 December 2026) the
    // copy no longer matched, read as one you had changed, and showed up.
    .filter((l) => l.inUse || (l.id !== "pplppl" && (!OLD_EXTRAS.includes(l.id) || canRestore(loopsSaid(state), l.id))))
    .map((l) => ({ ...l, name: planTitle(state, l.id) }));

/** What a new plan starts as: see `addPlanFrom`. */
export type PlanStart = "copy" | "simple" | "advanced" | "home" | "home_bell" | "empty";

/** A plan's body and swaps under new workout ids, so two plans never share one. */
const rekeyed = (body: LoopBody, choices: Record<string, string>, to: (id: string) => string): { body: LoopBody; choices: Record<string, string> } => {
  const ids = new Set([...body.workouts, ...(body.removedWorkouts ?? []).map((r) => r.workout)].map((w) => w.id));
  const id = (old: string) => (ids.has(old) ? to(old) : old);
  const workout = (w: Workout): Workout => ({ ...w, id: id(w.id), kind: kindOf(w), exercises: w.exercises.map((e) => ({ ...e })) });
  return {
    body: {
      workouts: body.workouts.map(workout),
      nextWorkout: id(body.nextWorkout),
      workoutQueue: body.workoutQueue?.map(id),
      postponed: body.postponed?.map(id),
      removedWorkouts: (body.removedWorkouts ?? []).map((r) => ({ ...r, workout: workout(r.workout) })),
      planOrder: body.planOrder?.map(id),
    },
    choices: Object.fromEntries(
      Object.entries(choices).flatMap(([k, v]) => {
        const [w, ...slot] = k.split("/");
        return ids.has(w) ? [[`${to(w)}/${slot.join("/")}`, v]] : [];
      }),
    ),
  };
};

/**
 * A new plan of your own, waiting until you use it: a copy of the one you
 * are on, with your swaps; one of Klay's, as Klay makes it; or empty, to
 * fill yourself. The plan you are on is untouched, so this is the way to
 * try something without losing what you have. Weights and history belong
 * to no plan: a lift weighs the same in every one.
 */
export const addPlanFrom = (state: SessionState, id: string, start: PlanStart): SessionState => {
  const said = loopsSaid(state);
  const loops = said.loops!;
  if (loops.some((l) => l.id === id)) return state;
  const to = (old: string) => `${id}_${old}`;
  const add = (name: string, body: LoopBody, choices: Record<string, string>, kit?: Kit): SessionState => {
    const used = new Set(body.workouts.flatMap((w) => w.exercises.flatMap((e) => e.options)));
    return {
      ...said,
      loops: [...loops, { id, name: freeLoopName(said, name), body, ...(kit ? { kit } : {}) }],
      choices: { ...said.choices, ...choices },
      hidden: said.hidden.filter((h) => !used.has(h)),
    };
  };
  if (start === "empty") return add("New plan", waitingBody([]), {});
  if (start === "copy") {
    const current = loopInUse(said);
    const mine = new Set(planWorkouts(said).map((w) => w.id));
    const own = Object.fromEntries(Object.entries(said.choices).filter(([k]) => mine.has(k.split("/")[0])));
    const copy = rekeyed(bodyOf(said), own, to);
    return add(`${planTitle(said, current)} copy`, copy.body, copy.choices, kitOfLoop(said, current));
  }
  const kit: Kit | undefined = start === "home" ? BODYWEIGHT : start === "home_bell" ? { gear: ["kettlebell"] } : undefined;
  const made =
    start === "simple" ? readyWorkouts(said, "beginner")
    : start === "advanced" ? readyWorkouts(said, "advanced")
    : shapePlan(said, kit!.gear.includes("kettlebell") ? [...PLANS.kettlebell_flow, HOME_BODYWEIGHT] : HOME_FULL, kit!, said.avoid ?? []);
  if (made.length === 0) return state;
  const name = start === "simple" ? "Simple" : start === "advanced" ? "Advanced" : start === "home" ? "Home" : "Home with Kettlebell Flow";
  return add(name, rekeyed(waitingBody(made), {}, to).body, {}, kit);
};

/**
 * Gym lists put away on the `shelf` (17 December 2026, for a day) become
 * plans of their own, so nothing changed in them is lost. For saves.
 */
export const shelfToPlans = (state: SessionState): SessionState => {
  const { shelf, ...rest } = state;
  if (!shelf) return state;
  let s: SessionState = loopsSaid(rest);
  for (const level of ["beginner", "intermediate", "advanced"] as const) {
    const put = shelf[level];
    if (!put) continue;
    const id = `was_${level}`;
    if (s.loops!.some((l) => l.id === id)) continue;
    const moved = rekeyed(put.body, put.choices, (old) => `${id}_${old}`);
    s = {
      ...s,
      loops: [...s.loops!, { id, name: freeLoopName(s, level === "advanced" ? "Advanced" : "Simple"), body: moved.body }],
      choices: { ...s.choices, ...moved.choices },
    };
  }
  return s;
};

/**
 * For saves (version 44): a phone training on PPL advanced has it as My
 * plan from now on, exactly as it stands: its workouts, your changes to
 * them, whose turn it is and a workout under way. PPL advanced is what
 * everyone starts on since 27 December 2026, so the plan you have been
 * doing is the one called Gym Plan One, not a second plan beside it.
 *
 * The plan that was Gym Plan One is not thrown away: it waits as "Earlier plan",
 * a plan of your own, to delete or go back to. A name you gave PPL advanced
 * is kept. A phone on any other plan is left as it is.
 */
export const advancedIsMyPlan = (state: SessionState): SessionState => {
  const loops = state.loops;
  const using = loops?.find((l) => !l.body);
  const mine = loops?.find((l) => l.id === FIRST_LOOP);
  if (!loops || using?.id !== "pplppl" || !mine?.body) return state;
  // The earlier plan under workout ids of its own, with the swaps that were its alone.
  const here = new Set(planWorkouts(state).map((w) => w.id));
  const its = new Set([...mine.body.workouts, ...(mine.body.removedWorkouts ?? []).map((r) => r.workout)].map((w) => w.id));
  const own = Object.fromEntries(Object.entries(state.choices).filter(([k]) => its.has(k.split("/")[0]) && !here.has(k.split("/")[0])));
  const earlier = rekeyed(mine.body, own, (old) => `was_ppl_${old}`);
  const rest = loops.filter((l) => l !== using && l !== mine);
  const next: SessionState = {
    ...state,
    growth: undefined,
    choices: { ...Object.fromEntries(Object.entries(state.choices).filter(([k]) => !(k in own))), ...earlier.choices },
    loops: [
      { id: FIRST_LOOP, name: using.name === PLAN_NAME.pplppl ? PLAN_NAME.ppl : using.name, ...(using.kit ? { kit: using.kit } : {}) },
      { id: "pplppl", name: PLAN_NAME.pplppl, body: waitingBody(PLANS.pplppl) },
      ...rest,
    ],
  };
  const worth = mine.body.workouts.length > 0;
  return worth
    ? { ...next, loops: [...next.loops!, { id: "was_ppl", name: freeLoopName(next, "Earlier plan"), body: earlier.body, ...(mine.kit ? { kit: mine.kit } : {}) }] }
    : next;
};

/**
 * For saves, once: a phone that has trained, and whose Gym Plan One is
 * still the plan everyone used to start on (bench, shoulder press, push-up
 * and so on), gets the plan everyone starts on now: PPL advanced. It comes
 * from the PPL advanced that was waiting on that phone, so changes made to
 * it there are kept, and whose turn it was in it.
 *
 * The plan it replaces waits as "Earlier plan" if you had changed it; as
 * Klay made it, there is nothing of yours in it and it goes. Weights and
 * history belong to no plan and stay. Waits for a workout under way to end,
 * and leaves a phone on a plan of its own, or one with equipment set, alone. `defaultPlan` says it is
 * done, so it is never done twice (a plan put back the old way stays).
 */
export const toGymPlanOne = (state: SessionState): SessionState => {
  if (state.defaultPlan || state.active) return state;
  const done: SessionState = { ...state, defaultPlan: 1 };
  if (!state.loops || state.log.length === 0 || loopInUse(state) !== FIRST_LOOP) return done;
  if (readyNow(state) === "advanced" || !state.loops.some((l) => l.id === "pplppl" && l.body)) return done;
  // A plan told what it is trained with was set up on purpose for that: left as it is.
  if (kitOfLoop(state, FIRST_LOOP)) return done;
  const changed = canRestore(state, FIRST_LOOP);
  const moved = advancedIsMyPlan(switchLoop(state, "pplppl"));
  if (loopInUse(moved) !== FIRST_LOOP) return done;
  return { ...(changed ? moved : deleteLoop(moved, "was_ppl")), defaultPlan: 1 };
};

/** Rename a plan. A blank name is ignored; one another plan has gets a number. */
export const renameLoop = (state: SessionState, id: string, name: string): SessionState => {
  const loops = withLoops(state);
  if (!name.trim() || !loops.some((l) => l.id === id)) return state;
  const free = freeLoopName({ ...state, loops }, name, id);
  return { ...state, loops: loops.map((l) => (l.id === id ? { ...l, name: free } : l)) };
};

/**
 * Delete a plan that isn't in use, and its workouts. What you lifted in them
 * stays: history and the log belong to no plan.
 */
export const deleteLoop = (state: SessionState, id: string): SessionState => {
  const loop = state.loops?.find((l) => l.id === id);
  if (!loop?.body) return state;
  const gone = new Set(planWorkouts(viewLoop(state, id)).map((w) => w.id));
  return {
    ...state,
    loops: state.loops!.filter((l) => l.id !== id),
    choices: Object.fromEntries(Object.entries(state.choices).filter(([k]) => !gone.has(k.split("/")[0]))),
  };
};

/** The plans `clearOtherPlans` would take away: every listed plan but the one in use and Gym Plan One. */
export const otherPlans = (state: SessionState): LoopSummary[] =>
  plansOf(state).filter((p) => !p.inUse && p.id !== FIRST_LOOP);

/**
 * Every plan but the one in use and Gym Plan One, gone: the ones you made are
 * deleted, and one of Klay's you changed goes back as Klay made it, which
 * takes it out of the list (see `plansOf`). Weights and history belong to
 * no plan and stay. For clearing out after trying things.
 */
export const clearOtherPlans = (state: SessionState): SessionState =>
  otherPlans(state).reduce((s, p) => (isBuiltInPlan(p.id) ? restoreLoop(s, p.id) : deleteLoop(s, p.id)), state);

/**
 * Plans back to how a new phone has them: you are on Gym Plan One, it is the plan
 * everyone starts on (its workouts as Klay makes them; any you added,
 * changed, paused or deleted put right, its name too), and every other plan
 * is gone. Weights, history, notes and the log stay. Not while a workout is
 * running.
 */
export const resetPlans = (state: SessionState): SessionState => {
  if (state.active) return state;
  const said = loopsSaid(state);
  const home = loopInUse(said) === FIRST_LOOP ? said : switchLoop(said, FIRST_LOOP);
  if (loopInUse(home) !== FIRST_LOOP) return state;
  const alone = clearOtherPlans(home);
  const made = startFrom(alone, "advanced");
  return { ...made, loops: made.loops?.map((l) => (l.id === FIRST_LOOP ? { ...l, name: PLAN_NAME.ppl } : l)) };
};

// ---- restoring a built-in plan ----

/** The plans Klay ships: see `PLAN_IDS`. */
const isBuiltInPlan = (id: string): id is PlanId => (PLAN_IDS as string[]).includes(id);

/**
 * Push, pull, legs as Klay made it for you — filled as the first questions
 * filled it, for this plan's equipment and what you ruled out — grown as far
 * as yours has: the small start, every slot growth has added, and the cardio
 * and stretch it has given. Restoring undoes your edits, never the growth
 * you earned. A plan from before growth started whole, so it comes back whole.
 */
const grownPpl = (state: SessionState): Workout[] => {
  const growth = state.growth;
  const made = shapePlan(state, DEFAULT_WORKOUTS, kitOfLoop(state, "ppl") ?? GYM, state.avoid ?? []);
  if (!growth) return made;
  return made.map(startSmall).map((w) => {
    const added = (growth?.added ?? [])
      .filter((a) => a.workoutId === w.id)
      .flatMap((a) => {
        const entry = GROWTH_SLOTS[w.id]?.find((e) => e.id === a.slot);
        return entry && !w.exercises.some((e) => e.id === entry.id) ? [{ ...entry }] : [];
      });
    let out: Workout = { ...w, exercises: [...w.exercises, ...added] };
    if ((growth?.steps.cardio ?? 0) > 0 && out.cardio?.close === null) {
      const { close: _none, ...rest } = out.cardio;
      out = { ...out, cardio: rest };
    }
    if ((growth?.steps.stretch ?? 0) > 0 && out.mobility === undefined) out = { ...out, mobility: LONGER_STRETCH };
    return out;
  });
};

/**
 * A built-in plan's workouts as Klay made them. The first plan as the plan
 * it is: Gym Plan One on a phone that has it (until 27 December 2026
 * restoring it there brought back the old three-day plan), the old plan,
 * grown as far as yours, on one that still has that.
 */
const originalWorkouts = (state: SessionState, id: PlanId): Workout[] =>
  id === "ppl" ? (readyNow(state) === "advanced" ? readyWorkouts(state, "advanced") : grownPpl(state)) : PLANS[id];

/**
 * A phone already moved to Gym Plan One whose first plan is the old one
 * again (Restore to original did that until 27 December 2026): Gym Plan One
 * back in its place. Once, as `toGymPlanOne`; `defaultPlan: 2` says it is done.
 */
export const gymPlanOneAgain = (state: SessionState): SessionState => {
  if (state.defaultPlan === 2 || state.active) return state;
  const done: SessionState = { ...state, defaultPlan: 2 };
  if (!state.loops || state.log.length === 0 || loopInUse(state) !== FIRST_LOOP) return done;
  if (readyNow(state) === "advanced" || kitOfLoop(state, FIRST_LOOP)) return done;
  return { ...fresh(state, "advanced", Date.now()), defaultPlan: 2 };
};

/**
 * A built-in plan back as Klay made it: its workouts, their order and what
 * is in them, with your swaps, paused and added workouts gone, and its own
 * name. Weights, history, its equipment and which plan you are on stay.
 * Not the plan in use while a workout is running.
 */
export const restoreLoop = (state: SessionState, id: string): SessionState => {
  if (!isBuiltInPlan(id) || !state.loops?.some((l) => l.id === id)) return state;
  if (state.active && id === loopInUse(state)) return state;
  const workouts = originalWorkouts(state, id).map((w) => ({ ...w, exercises: w.exercises.map((e) => ({ ...e })) }));
  const old = new Set(planWorkouts(viewLoop(state, id)).map((w) => w.id));
  const mine = new Set([...old, ...workouts.map((w) => w.id)]);
  let next = inLoop(state, id, (s) => ({
    ...s,
    workouts,
    nextWorkout: workouts[0]?.id ?? "",
    workoutQueue: undefined,
    postponed: undefined,
    removedWorkouts: [],
    planOrder: undefined,
  }));
  next = {
    ...next,
    loops: next.loops!.map((l) => (l.id === id ? { ...l, name: PLAN_NAME[id] } : l)),
    // Swaps in its workouts go; swaps in other plans' stay.
    choices: Object.fromEntries(Object.entries(next.choices).filter(([k]) => !mine.has(k.split("/")[0]))),
  };
  // What it names is in your lists again, as when you first switch to it.
  const lifts = new Set(workouts.flatMap((w) => w.exercises.flatMap((e) => e.options)));
  return { ...next, hidden: next.hidden.filter((x) => !lifts.has(x)) };
};

// ---- places: the gym, and home ----

/**
 * Where you train. Each place has its own list of workouts, and going to
 * one leaves the other exactly as it was: a month away is a month on the
 * Home list, and the Gym list is waiting, untouched, when you are back.
 * This took the place of pausing workouts (16 December 2026): one list with
 * some of it switched off was hard to read.
 */
export type Place = "gym" | "home";

/** The plan that is the Home list. The Gym list is the first plan, `FIRST_LOOP`. */
export const HOME_LOOP = "home";

/** The place whose list is in use; none on a plan from before places. */
export const placeNow = (state: SessionState): Place | undefined => {
  const id = loopInUse(state);
  return id === FIRST_LOOP ? "gym" : id === HOME_LOOP ? "home" : undefined;
};

/**
 * Go to a place: its list is the one in use. Home is made the first time
 * you go there, for what you say you have there (`kit`; nothing said is
 * nothing but your body): see `homeFor`. Not while a workout is running.
 */
export const goToPlace = (state: SessionState, place: Place, kit: Kit = BODYWEIGHT): SessionState => {
  if (state.active) return state;
  const id = place === "gym" ? FIRST_LOOP : HOME_LOOP;
  return switchLoop(place === "home" ? withHome(state, kit) : state, id);
};

/** Whether Home has been made: until it has, going there asks what you have. */
export const homeMade = (state: SessionState): boolean => !!state.loops?.some((l) => l.id === HOME_LOOP);

/**
 * Home's two workouts for what is there, taking turns. With a kettlebell:
 * Kettlebell Flow, then a bodyweight day for what the Flow leaves out.
 * Without: full body A and B, each slot filled from what there is. See
 * `data/templates`. Their ids carry the plan's, as every made plan's do.
 */
export const homeFor = (state: SessionState, kit: Kit): Workout[] => {
  const shape = kit.gear.includes("kettlebell") ? [...PLANS.kettlebell_flow, HOME_BODYWEIGHT] : HOME_FULL;
  return shapePlan(state, shape, kit, state.avoid ?? []).map((w) => ({ ...w, id: `${HOME_LOOP}_${w.id}`, kind: kindOf(w) }));
};

/** Home there, waiting, made for a kit; as it is if it was made before. */
const withHome = (state: SessionState, kit: Kit): SessionState => {
  if (homeMade(state)) return state;
  const workouts = homeFor(state, kit);
  if (workouts.length === 0) return state;
  return { ...state, loops: [...withLoops(state), { id: HOME_LOOP, name: "Home", body: waitingBody(workouts), kit }] };
};

/**
 * Say again what there is at home, there: the two workouts are made again
 * for it, as Start over would. What you lifted stays. Not mid-workout, and
 * only from Home.
 */
export const remakeHome = (state: SessionState, kit: Kit): SessionState =>
  state.active || loopInUse(state) !== HOME_LOOP ? state : startOver(setLoopKit(state, HOME_LOOP, kit));

/** The Home list as Klay makes it, for what there is to train with there. */
const homeWorkouts = (state: SessionState): Workout[] => homeFor(state, kitOfLoop(state, HOME_LOOP) ?? BODYWEIGHT);

/** The list of plans said out loud, so the one in use can be restored by its id. */
const loopsSaid = (state: SessionState): SessionState => (state.loops ? state : { ...state, loops: withLoops(state) });

/**
 * The list in use back as Klay made it: Push, Pull, Legs, with the workouts
 * you added, removed or changed put right. Weights and history stay. The
 * way back from any amount of customizing. Not while a workout is running.
 */
export const startOver = (state: SessionState): SessionState => {
  if (state.active) return state;
  const id = loopInUse(state);
  if (id === FIRST_LOOP && readyNow(state) === "advanced") return startFrom(state, "advanced");
  if (isBuiltInPlan(id)) return restoreLoop(loopsSaid(state), id);
  if (id !== HOME_LOOP) return state;
  const workouts = homeWorkouts(state);
  if (workouts.length === 0) return state;
  const mine = new Set([...planWorkouts(state), ...workouts].map((w) => w.id));
  return {
    ...state,
    workouts,
    nextWorkout: workouts[0].id,
    workoutQueue: undefined,
    postponed: undefined,
    removedWorkouts: [],
    planOrder: undefined,
    choices: Object.fromEntries(Object.entries(state.choices).filter(([k]) => !mine.has(k.split("/")[0]))),
  };
};

/** Whether the list in use differs from how Klay made it, so starting over would change something. */
export const canStartOver = (state: SessionState): boolean => {
  if (state.active) return false;
  const id = loopInUse(state);
  if (id === FIRST_LOOP && readyNow(state) === "advanced") {
    return state.removedWorkouts.length > 0 || Object.keys(state.choices).length > 0 || JSON.stringify(state.workouts) !== JSON.stringify(readyWorkouts(state, "advanced"));
  }
  if (isBuiltInPlan(id)) return canRestore(loopsSaid(state), id);
  if (id !== HOME_LOOP) return false;
  return state.removedWorkouts.length > 0 || JSON.stringify(state.workouts) !== JSON.stringify(homeWorkouts(state));
};

// ---- ready-made plans, by experience ----

/**
 * The three ready-made Gym lists, all Push, Pull, Legs. Beginner is where
 * everyone starts: a few lifts a workout, growing as you keep coming.
 * Intermediate is the same plan whole from the first day, nothing to wait
 * for. Advanced is the three-sets-a-lift plan with more in each workout.
 * Someone who already trains picks theirs once instead of adding lifts by
 * hand.
 */
export type Ready = "beginner" | "intermediate" | "advanced";
export const READY: Ready[] = ["beginner", "intermediate", "advanced"];

/** A level's workouts as Klay makes them, for the gym's equipment and what you ruled out. */
export const readyWorkouts = (state: SessionState, level: Ready): Workout[] => {
  const kit = kitOfLoop(state, FIRST_LOOP) ?? GYM;
  if (level === "advanced") return shapePlan(state, PLANS.pplppl, kit, state.avoid ?? []);
  const whole = shapePlan(state, DEFAULT_WORKOUTS, kit, state.avoid ?? []);
  return level === "beginner" ? whole.map(startSmall) : whole;
};

/** Which ready-made plan the Gym list is, or grew from. */
export const readyNow = (state: SessionState): Ready => {
  const gym = viewLoop(loopsSaid(state), FIRST_LOOP);
  const ids = new Set(planWorkouts(gym).map((w) => w.id));
  const advanced = PLANS.pplppl.some((w) => ids.has(w.id)) && !DEFAULT_WORKOUTS.some((w) => ids.has(w.id));
  return advanced ? "advanced" : gym.growth ? "beginner" : "intermediate";
};

/**
 * Put a ready-made plan in the Gym list's place, as Klay makes it. Weights
 * and history stay, as ever. Used by the first run, for the plan picked
 * there, and by Start over on the Advanced one. Only on the first plan, and
 * not while a workout is running. (For a day, 17 December 2026, the plan it
 * replaced was put away on a `shelf` to come back to: plans of your own do
 * that now, see `addPlanFrom`, and `shelfToPlans` for what was put away.)
 */
export const startFrom = (state: SessionState, level: Ready, now = Date.now()): SessionState => {
  if (state.active || loopInUse(state) !== FIRST_LOOP) return state;
  return fresh(state, level, now);
};

/** A ready-made plan as Klay makes it, in the Gym list's place. */
const fresh = (state: SessionState, level: Ready, now: number): SessionState => {
  const workouts = readyWorkouts(state, level).map((w) => ({ ...w, exercises: w.exercises.map((e) => ({ ...e })) }));
  if (workouts.length === 0) return state;
  const mine = new Set([...planWorkouts(state), ...workouts].map((w) => w.id));
  const lifts = new Set(workouts.flatMap((w) => w.exercises.flatMap((e) => e.options)));
  return {
    ...state,
    workouts,
    nextWorkout: workouts[0].id,
    workoutQueue: undefined,
    postponed: undefined,
    removedWorkouts: [],
    planOrder: undefined,
    choices: Object.fromEntries(Object.entries(state.choices).filter(([k]) => !mine.has(k.split("/")[0]))),
    hidden: state.hidden.filter((x) => !lifts.has(x)),
    growth: level === "beginner" ? { since: now, steps: { lift: 0, cardio: 0, stretch: 0 }, added: [] } : undefined,
  };
};

/**
 * Whether a built-in plan has been changed from how Klay made it, in ways
 * you would see: its name, its workouts and their order, or what is in them.
 */
export const canRestore = (state: SessionState, id: string): boolean => {
  if (!isBuiltInPlan(id) || !state.loops?.some((l) => l.id === id)) return false;
  if (loopName(state, id) !== PLAN_NAME[id]) return true;
  const order = (s: SessionState) => planWorkouts(viewLoop(s, id)).map((w) => w.id).join();
  return order(state) !== order(restoreLoop(state, id)) || restoreChanges(state, id).length > 0;
};

/** What restoring would do, workout by workout, in a few words each. */
export const restoreChanges = (state: SessionState, id: string): { workout: string; what: string }[] => {
  if (!isBuiltInPlan(id)) return [];
  const now = viewLoop(state, id);
  const after = viewLoop(restoreLoop(state, id), id);
  // What each slot names — your swap, else the plan's own — so a lift kept
  // out of your lists until the plan is used still counts as there.
  const list = (s: SessionState, w: Workout) =>
    w.exercises.map((e) => lookup(s, s.choices[slotKey(w.id, e.id)] ?? e.options[0])?.name ?? "");
  const and = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
  /** "Back: DB shoulder press. Goes: Lateral raise." — or the order, when only that moved. */
  const diff = (was: string[], is: string[]): string => {
    const back = is.filter((n) => !was.includes(n));
    const goes = was.filter((n) => !is.includes(n));
    const parts = [back.length ? `Back: ${and(back)}.` : "", goes.length ? `Goes: ${and(goes)}.` : ""].filter(Boolean);
    return parts.length ? parts.join(" ") : was.join() !== is.join() ? "Back in its original order." : "";
  };
  const out: { workout: string; what: string }[] = [];
  for (const w of planWorkouts(now)) {
    const back = after.workouts.find((x) => x.id === w.id);
    const paused = (now.removedWorkouts ?? []).some((r) => r.workout.id === w.id);
    if (!back) {
      out.push({ workout: dayName(w.name) || "Untitled", what: "Goes: it is not part of this plan." });
      continue;
    }
    const what = [
      paused ? "Back in the plan, no longer paused." : "",
      w.name !== back.name ? `Named ${back.name} again.` : "",
      diff(list(now, w), list(after, back)),
    ].filter(Boolean).join(" ");
    if (what) out.push({ workout: back.name, what });
  }
  for (const w of after.workouts) {
    if (!planWorkouts(now).some((x) => x.id === w.id)) out.push({ workout: dayName(w.name), what: `Back in the plan: ${and(list(after, w))}.` });
  }
  return out;
};

/** The plan a workout is in, running or paused. */
export const loopOfWorkout = (state: SessionState, workoutId: string): string | undefined =>
  loopsOf(state).find((l) => l.workouts.some((w) => w.id === workoutId))?.id;

/** Every running workout in every plan: for what reaches across them all. */
const everyLoopWorkout = (state: SessionState): Workout[] =>
  state.loops ? state.loops.flatMap((l) => viewLoop(state, l.id).workouts) : state.workouts;

/**
 * Plans came back on 2026-11-19, after a time with one list of workouts
 * that switching between the built-in plans paused and resumed. Such a save
 * becomes two plans: the built-in one its running workouts are, and the
 * other, made from that plan's paused workouts — or fresh, if it had none.
 * Workouts of your own stay with the plan in use, running or paused. Where
 * you trained becomes each plan's kit: the one in use gets where you are
 * now, the other your usual place.
 */
export const intoLoops = (state: SessionState): SessionState => {
  if (state.loops) return state;
  // The advanced plan as it was then: six days, not today's three.
  const of = (plan: PlanId) => new Set(plan === "pplppl" ? OLD_PPLPPL_DAYS : PLANS[plan].map((w) => w.id));
  const running = state.workouts.map((w) => w.id);
  const current: PlanId = running.length > 0 && running.every((id) => of("pplppl").has(id)) ? "pplppl" : "ppl";
  const other: PlanId = current === "ppl" ? "pplppl" : "ppl";
  const theirs = of(other);
  const waiting = state.removedWorkouts.map((r) => r.workout).filter((w) => theirs.has(w.id));
  const order = planWorkouts(state).map((w) => w.id);
  waiting.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const fresh = other === "ppl" ? DEFAULT_WORKOUTS.map(startSmall) : PLANS.pplppl;
  const body = waitingBody(waiting.length > 0 ? waiting : fresh);
  // Each plan where you trained it: the one in use where you are now, the
  // other at your usual place.
  const usual = state.kits?.usual;
  const here = state.place === "away" ? (state.kits?.away ?? BODYWEIGHT) : usual;
  const kitted = (loop: Loop, kit: Kit | undefined): Loop => (kit ? { ...loop, kit } : loop);
  const loops: Loop[] = [
    kitted({ id: current, name: PLAN_NAME[current] }, here),
    kitted({ id: other, name: PLAN_NAME[other], body }, usual),
  ];
  const { place: _place, kits: _kits, ...rest } = state;
  return {
    ...rest,
    removedWorkouts: state.removedWorkouts.filter((r) => !theirs.has(r.workout.id)),
    planOrder: state.planOrder?.filter((id) => !theirs.has(id)),
    // The two plans there were then; Kettlebell Flow comes with version 27.
    loops: (["ppl", "pplppl"] as const).map((id) => loops.find((l) => l.id === id)!),
  };
};

/**
 * Add a chosen exercise to the bottom of a workout. Its slot takes the
 * exercise's own movement type, so Swap offers its alternatives as for any
 * other; one from the library joins your catalogue on the way in. An
 * exercise the workout already has is refused — the same lift twice in one
 * session.
 */
/**
 * The exercises a workout really serves: each slot's pick, and for a chain
 * (push-ups, pull-ups) the step you are on. A chain at the incline step is
 * an incline push-up today, so adding one would be dropped from the session
 * as a repeat: it counts as already in.
 */
function occupiedExercises(state: SessionState, ids: string[], live = false): Set<string> {
  // A ladder counts as the step you are on, since that is the exercise the
  // session would hold twice. A combo no longer takes its moves with it
  // (23 December 2026; the user's call): a combo beside one of its own
  // moves is allowed, "if someone wants to do that, let them".
  const members = (id: string) => {
    const chain = live ? undefined : chainFor(id);
    const at = chain ? Math.min(placedOn(state, chain) ?? chain.start, chain.steps.length - 1) : 0;
    return [id, baseId(id), chain?.steps[at]?.exerciseId ?? id];
  };
  const occupied = new Set(ids.flatMap(members));
  // Both ways round: a ladder added after the step it is on is the same clash.
  const result = new Set(occupied);
  if (!live) for (const e of [...EXERCISES, ...state.custom]) {
    if (chainFor(e.id) && members(e.id).some((id) => occupied.has(id))) result.add(e.id);
  }
  return result;
}

export const servedIn = (state: SessionState, workout: Workout): Set<string> =>
  occupiedExercises(state, workout.exercises.map(e => chosen(state, workout.id, e)));

export const addExerciseToWorkout = (
  state: SessionState,
  workoutId: string,
  exerciseId: string,
  entryId: string = newId("s"),
  part?: EntryPart,
): SessionState => {
  const w = workoutById(state, workoutId);
  const ex = lookup(state, exerciseId);
  if (!w || !ex) return state;
  if (servedIn(state, w).has(exerciseId)) return state;
  const pattern = ex.patterns[0];
  const entry: Entry = {
    id: entryId,
    slot: PATTERN_LABEL[pattern],
    pattern,
    options: [exerciseId],
    scheme: defaultScheme(pattern),
    ...(part ? { part } : {}),
  };
  return {
    ...patchWorkout(state, workoutId, (wk) => ({ ...wk, exercises: [...wk.exercises, entry] })),
    hidden: state.hidden.filter((h) => h !== exerciseId),
  };
};

/**
 * Make an exercise of your own and put it straight into a workout — Add
 * exercise's "Create" when the search finds nothing.
 */
export const createExerciseInWorkout = (
  state: SessionState,
  workoutId: string,
  exercise: Exercise,
  entryId: string = newId("s"),
  part?: EntryPart,
): SessionState => {
  const made = addExercise(state, exercise);
  const id = made.custom[made.custom.length - 1].id;
  return addExerciseToWorkout(made, workoutId, id, entryId, part);
};

/** Fewest and most sets a slot can be given (see `split.ts`). */
export { SETS_RANGE };

/** Change how a slot is trained: its rep range or set count. */
export const updateEntry = (
  state: SessionState,
  workoutId: string,
  entryId: string,
  patch: Partial<Pick<Entry, "scheme" | "sets">>,
): SessionState =>
  patchWorkout(state, workoutId, (w) => ({
    ...w,
    exercises: w.exercises.map((e) => {
      if (e.id !== entryId) return e;
      const next = { ...e, ...patch };
      if (patch.sets !== undefined) {
        next.sets = inSetsRange(patch.sets);
      }
      return next;
    }),
  }));

/** Take a slot out of a workout. The exercise and its history stay in the catalogue. */
export const removeEntry = (
  state: SessionState,
  workoutId: string,
  entryId: string,
): SessionState => {
  const choices = { ...state.choices };
  delete choices[slotKey(workoutId, entryId)];
  return {
    ...patchWorkout(state, workoutId, (w) => ({
      ...w,
      exercises: w.exercises.filter((e) => e.id !== entryId),
    })),
    choices,
  };
};

/**
 * A fresh install.
 *
 * The catalogue opens *lean*: one exercise for each job the five modules
 * actually name, and three machines and routines for the conditioning blocks.
 * Everything else the app knows about starts in `hidden` — it is not gone,
 * it is listed under "Removed" in the library and comes back with one tap.
 *
 * The effect is that the app asks nothing of you on day one, and grows only
 * where you decide it should: to swap an exercise out, you first put one in.
 */
export const initialState: SessionState = {
  treadmillTargetRevision: 1,
  workouts: DEFAULT_WORKOUTS,
  nextWorkout: DEFAULT_WORKOUTS[0].id,
  removedWorkouts: [],
  loops: startingLoops(),
  choices: {},
  custom: [],
  exerciseEdits: {},
  notes: {},
  customCardio: [],
  customMobility: [],
  mobilityEdits: {},
  hidden: leanHiddenExercises(),
  hiddenConditioning: leanHiddenConditioning(),
  history: {},
  conditioning: {},
  log: [],
  active: null,
};

/**
 * Back to a fresh install: the starting program, the starting catalogue, no
 * edits, no history. For testing — and for starting over. The module-level
 * lists that resolve custom exercises and edits are cleared with it.
 */
export const resetToDefault = (): SessionState => {
  setCustomExercises([]);
  setCustomChains([]);
  setExerciseEdits({});
  setCustomConditioning([], []);
  setMobilityEdits({});
  return initialState;
};

/** Correct saved and in-memory trial settings, without reinterpreting old records. */
export const correctTreadmillTarget = (state: SessionState): SessionState => {
  if (state.treadmillTargetRevision === 1) return state;
  const correct = (workout: Workout): Workout => {
    let changed = false;
    const cardio = { ...workout.cardio };
    for (const where of ["open", "close"] as const) {
      const block = cardio[where];
      if (block?.machine === "treadmill" && block.course === undefined && block.minutes !== undefined) {
        cardio[where] = { machine: "treadmill", course: 1 };
        changed = true;
      }
    }
    return changed ? { ...workout, cardio } : workout;
  };
  const saved = state.cardioTargets?.treadmill;
  return {
    ...state,
    treadmillTargetRevision: 1,
    cardioTargets: saved?.course === undefined && saved?.minutes !== undefined
      ? { ...state.cardioTargets, treadmill: { course: 1 } }
      : state.cardioTargets,
    workouts: state.workouts.map(correct),
    removedWorkouts: state.removedWorkouts.map((entry) => ({ ...entry, workout: correct(entry.workout) })),
    active: state.active ? { ...state.active, items: state.active.items.map((item) =>
      isCardio(item) && item.exerciseId === "treadmill" && item.course === undefined
        ? { ...item, ...lengthFields({ course: 1 }) }
        : item,
    ) } : null,
  };
};

/**
 * What time has cost you, as an offer rather than a fact.
 *
 * Nothing here writes anything. It reports what a layoff WOULD take off, and
 * the change only happens if you accept it on the Today screen. Your weights
 * are yours: the app can notice you have been away, but it should not quietly
 * rewrite what you lift while you were gone.
 */
type DecayOffer = {
  /** History key, so accepting can find the record again. */
  key: string;
  exerciseId: string;
  scheme: Scheme;
  decay: Decay;
  /** What it is now, and what it would become. */
  from: number;
  to: number;
};

/**
 * Everything a layoff would cut, across the catalogue.
 *
 * Read-only and cheap, so the Today screen can call it on every render
 * without a stale copy to keep in sync.
 */
export const decayOffers = (
  state: SessionState,
  now: number = Date.now(),
): DecayOffer[] => {
  const offers: DecayOffer[] = [];
  for (const [k, record] of Object.entries(state.history)) {
    const scheme = k.split(":")[1] as Scheme;
    const decay = decayFor(record, now);
    if (!decay) continue;
    offers.push({
      key: k,
      exerciseId: record.exerciseId,
      scheme,
      decay,
      from: record.weight,
      to: applyDecay(record, decay, now).weight,
    });
  }
  return offers;
};

/**
 * The longest time any lift has been idle, in days. Used for the prompt's
 * headline — "3 weeks since your last workout" is the fact you recognise,
 * not a per-exercise breakdown.
 */

export const daysSinceTrained = (
  state: SessionState,
  now: number = Date.now(),
): number | null => {
  let newest: number | null = null;
  for (const record of Object.values(state.history)) {
    if (typeof record.lastTrainedAt !== "number") continue;
    newest = newest === null ? record.lastTrainedAt : Math.max(newest, record.lastTrainedAt);
  }
  return newest === null ? null : daysBetween(newest, now);
};

/**
 * Accept the offer: write the cuts to history.
 *
 * Called only from the Today screen's prompt, never on a timer and never as
 * a side effect of opening the app.
 */
export const acceptDecay = (
  state: SessionState,
  now: number = Date.now(),
): SessionState => {
  const history = { ...state.history };
  for (const offer of decayOffers(state, now)) {
    history[offer.key] = applyDecay(history[offer.key], offer.decay, now);
  }
  return { ...state, history };
};

export const buildWorkout = (
  state: SessionState,
  _now: number = Date.now(),
): SessionState => {
  const workout = upNext(state);
  if (!workout) return state;
  const easy = !!easyWeek(state, _now);
  /** Chains moved up a step today, to where. */
  const moved: Record<string, number> = {};
  // Weight cuts are NOT applied here. They are offered on the Today screen
  // and written only if accepted — see `decayOffers` and `acceptDecay`.
  return {
    ...state,
    active: {
      workoutId: workout.id,
      items: (() => {
        // In the order they run.
        const runOrder = (["start", "main", "finish"] as const).flatMap((part) => partIds(workout, part));
        // A chain is done at your step; its first time, at its start, and
        // the card asks where you are.
        // A step owned since it was chosen moves up by itself (December
        // 2026): the next step, said on the card, Easier one tap away.
        const stepOf = (named: string, scheme: Scheme) => {
          // A ladder's goal on its own: that exercise, and no ladder.
          if (isPlain(named)) return { chain: undefined, at: undefined, up: false, exerciseId: baseId(named) };
          const chain = chainFor(named);
          const placed = chain ? placedOn(state, chain) : undefined;
          const up = chain && placed !== undefined ? stepsUp(state, chain, placed, scheme) : false;
          const at = placed !== undefined && up ? placed + 1 : placed;
          if (chain && up && at !== undefined) moved[chain.id] = at;
          return { chain, at, up, exerciseId: chain ? chain.steps[Math.min(at ?? chain.start, chain.steps.length - 1)].exerciseId : named };
        };
        // Never the same exercise twice in one session. A chain's step can be
        // another slot's exercise (push-ups at the incline step, beside an
        // incline push-up slot): the first in run order stays, the other sits
        // this session out.
        const inSession = new Set<string>();
        const lifts = [...liftsToRun(state, workout)]
          .sort((a, b) => runOrder.indexOf(a.entry.id) - runOrder.indexOf(b.entry.id))
          .filter(({ entry, exerciseId: named }) => {
            const { exerciseId } = stepOf(named, entry.scheme);
            if (inSession.has(exerciseId)) return false;
            inSession.add(exerciseId);
            return true;
          })
          .map(({ entry: e, exerciseId: named }) => {
          const { chain, at, up, exerciseId } = stepOf(named, e.scheme);
          const ex = byId(exerciseId)!;
          // A derived lift takes a fraction of another exercise's current
          // working weight, so it keeps up on its own.
          const own = dueRecord(state, exerciseId, e.scheme);
          const weight = e.derive
            ? roundTo(
                (
                  state.history[key(e.derive.from, e.derive.scheme)] ??
                  startFor(state, byId(e.derive.from)!)
                ).weight * e.derive.fraction,
                ex.increment || 2.5,
              )
            : weightHere(state, ex, own.weight);
          const { weight: easyWeight, sets } = easy ? easyLoad(state, ex, e, weight) : { weight, sets: setsFor(e) };

          return {
            ...e,
            exerciseId,
            ...(chain ? { chain: chain.id, ...(at === undefined ? { placing: true } : {}), ...(up ? { steppedUp: true } : {}) } : {}),
            ...(easy ? { sets } : {}),
            weight: easy ? easyWeight : weight,
            logged: Array<number | null>(sets).fill(null),
          };
        });

        // Each block in its order: usually cardio and a warm-up to start,
        // the lifts, then cardio and a stretch to finish — but what is in a
        // block and its order are the workout's own (see `partIds`). Every
        // block is skippable like any other, and can be left out altogether.
        const lift = new Map(lifts.map((l) => [l.id, l]));
        const run = (part: Block): Item[] =>
          partContents(state, workout, part).flatMap((p): Item[] => {
            const item =
              "entry" in p ? lift.get(p.id)
              : "cardio" in p ? cardioBlock(state, workout, p.cardio)
              // On a day that presses, the shoulders are readied before
              // anything loads them; away from a gym, band moves become
              // ones that need nothing.
              : p.routine === "warmup" ? warmupBlock(state, workout)
              : p.routine === "end" ? mobilityBlock(state, workout)
              : routineBlock(routinePlan(state, workout, p.routine), p.id);
            return item ? [item] : [];
          });
        return [...run("start"), ...run("main"), ...run("finish")];
      })(),
      cursor: 0,
      startedAt: Date.now(),
      ...(easy ? { easy: true } : {}),
    },
    // Read after the items above are built, which is what fills `moved`.
    ...(Object.keys(moved).length > 0
      ? {
          steps: { ...state.steps, ...moved },
          stepSince: { ...state.stepSince, ...Object.fromEntries(Object.keys(moved).map((id) => [id, _now])) },
        }
      : {}),
  };
};

/**
 * Whether a chain moves up from `at` today: the step owned — its top, every
 * set on target, the last time — and trained since it was chosen, with a
 * step above it.
 */
const stepsUp = (state: SessionState, chain: Chain, at: number, scheme: Scheme): boolean => {
  if (at >= chain.steps.length - 1) return false;
  const id = chain.steps[at].exerciseId;
  const record = state.history[key(id, scheme)];
  if (!record?.lastTrainedAt || record.lastTrainedAt <= (state.stepSince?.[chain.id] ?? 0)) return false;
  return owns(id, record, scheme);
};

/** The same values, whatever order their keys are in; an `undefined` key is no key. */
/** What a card holds of what you did to it: logged, weighed, swapped, put off, run. */
const YOURS = [
  "logged", "skipped", "later", "feel", "feltAt", "feelFound", "todayOnly", "finished", "clock", "ran", "moves",
  "routineSteps", "distance", "seconds", "exerciseId", "weight", "steppedUp", "placing",
] as const satisfies readonly (keyof Item)[];

const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    const bs = b as unknown[];
    return a.length === bs.length && a.every((v, i) => same(v, bs[i]));
  }
  const ao = a as Record<string, unknown>;
  const bo = b as Record<string, unknown>;
  const keys = new Set([...Object.keys(ao), ...Object.keys(bo)]);
  for (const k of keys) if (!same(ao[k], bo[k])) return false;
  return true;
};

/**
 * A change made to the plan while its workout is under way reaches the
 * session too, wherever that is safe: an exercise, cardio or routine added
 * comes in where the plan puts it; one taken out goes; new sets, reps or
 * order apply to the cards still ahead.
 *
 * Only cards you have not touched follow. A card is untouched when it is
 * still exactly as Start built it — the plan before the change, built again,
 * gives the same card. Anything logged, weighed, swapped, put off or ticked
 * stays as it is, and so does every card up to the one on screen — unless
 * the plan moves a card still ahead in front of one of them: then it goes
 * there and is next. Something new lands after the
 * card on screen at the earliest — on the Finish card, it is the next thing.
 *
 * Runs on every change the session itself didn't make (see `use-saved.ts`).
 */
export const followPlan = (prev: SessionState, next: SessionState): SessionState => {
  const active = next.active;
  if (!active || prev === next || prev.active !== active) return next;
  if (!workoutById(prev, active.workoutId) || !workoutById(next, active.workoutId)) return next;
  const now = Date.now();
  const fresh = (s: SessionState): Item[] =>
    buildWorkout({ ...s, nextWorkout: active.workoutId, active: null }, now).active?.items ?? [];
  const before = new Map(fresh(prev).map((it) => [it.id, it]));
  const after = fresh(next);
  const afterById = new Map(after.map((it) => [it.id, it]));
  const order = new Map(after.map((it, i) => [it.id, i]));

  const { items, cursor } = active;
  const head = items.slice(0, cursor + 1);
  const holding = active.hold ? items[active.hold.item] : undefined;
  // Touched means you did something to it. Anything else a card carries can
  // drift from a fresh build of the same plan — a weight read again, a
  // routine's grown seconds — and must not keep it from following.
  const untouched = (it: Item) => {
    const was = before.get(it.id);
    return it !== holding && !!was && YOURS.every((k) => same(it[k], was[k]));
  };

  // The cards still ahead: touched ones stay put; untouched ones become the
  // plan's version, or go.
  type Spot = { keep: Item } | { follow: string };
  const ahead: Spot[] = items.slice(cursor + 1).flatMap((it): Spot[] =>
    !untouched(it) ? [{ keep: it }] : afterById.has(it.id) ? [{ follow: it.id }] : [],
  );
  // The untouched ones in the plan's new order, in the places they had.
  const following = ahead
    .flatMap((x) => ("follow" in x ? [x.follow] : []))
    .sort((a, b) => order.get(a)! - order.get(b)!);
  let k = 0;
  const was = new Map(items.map((it) => [it.id, it]));
  const tail: Item[] = ahead.map((x) => {
    if ("keep" in x) return x.keep;
    const id = following[k++];
    const card = afterById.get(id)!;
    // Nothing changed for it: the very same card, so nothing redraws.
    return same(card, was.get(id)) ? was.get(id)! : card;
  });

  // What the plan has that the session doesn't comes in after what comes
  // before it in the plan.
  const present = new Set([...head, ...tail].map((it) => it.id));
  after.forEach((it, i) => {
    if (present.has(it.id)) return;
    let at = 0;
    for (let j = i - 1; j >= 0; j--) {
      const t = tail.findIndex((x) => x.id === after[j].id);
      if (t >= 0) {
        at = t + 1;
        break;
      }
    }
    tail.splice(at, 0, it);
    present.add(it.id);
  });

  // A card still ahead that the plan has just moved in front of one already
  // behind you — the row put before the pull-ups you did — goes there, and
  // the workout opens on it: what you moved up is what's next. Not while a
  // hold is counting.
  const oldOrder = new Map([...before.keys()].map((id, i) => [id, i]));
  const done = [...head];
  const pulled: Item[] = [];
  if (!holding) {
    for (const id of following) {
      const card = tail.find((x) => x.id === id)!;
      const at = done.findIndex(
        (x) =>
          order.has(x.id) && oldOrder.has(x.id) && oldOrder.has(id) &&
          order.get(x.id)! > order.get(id)! && oldOrder.get(x.id)! < oldOrder.get(id)!,
      );
      if (at < 0) continue;
      tail.splice(tail.indexOf(card), 1);
      done.splice(at, 0, card);
      pulled.push(card);
    }
  }

  const merged = [...done, ...tail];
  const onTo = pulled.length ? Math.min(...pulled.map((it) => merged.indexOf(it))) : cursor;
  if (onTo === cursor && merged.length === items.length && merged.every((it, i) => it === items[i])) return next;
  const held = holding ? merged.indexOf(holding) : -1;
  const { hold, ...rest } = active;
  return {
    ...next,
    active: { ...rest, items: merged, cursor: onTo, ...(hold && held >= 0 ? { hold: { ...hold, item: held } } : {}) },
  };
};

/** The workout being trained, or next. Only asked for with a workout to give. */
export const currentWorkout = (state: SessionState): Workout =>
  ((state.active && workoutById(state, state.active.workoutId)) || upNext(state))!;

/**
 * Rest between sets, in seconds: long enough to do the next set as well as
 * the last. The first lift of the day — the biggest — gets two and a half
 * minutes; small muscles and the core a minute; the rest a minute and a half.
 */
export const REST = { first: 150, main: 90, small: 60 } as const;

/** The rest before the next set of the lift on screen, or null off a lift. */
export const restSeconds = (state: SessionState): number | null => {
  const active = state.active;
  const item = active?.items[active.cursor];
  if (!active || !item || !isLift(item)) return null;
  if (active.items.findIndex(isLift) === active.cursor) return REST.first;
  const ex = lookup(state, item.exerciseId);
  const own = ownRange(ex);
  return (own && own.min >= 10) || ex?.patterns[0] === "abs" ? REST.small : REST.main;
};

/** The prescription for the exercise currently on screen. */
export const currentPrescription = (state: SessionState): Prescription | null => {
  if (!state.active) return null;
  const item = state.active.items[state.active.cursor];
  // Conditioning has no weight, no reps and no ladder — nothing to prescribe.
  if (!item || !isLift(item)) return null;
  const st =
    dueRecord(state, item.exerciseId, item.scheme);
  // The session's own weight, which +/- edits without touching history.
  const { top, ...p } = prescribe(servedAt(state, st, item.weight), item.scheme, setsFor(item));
  // The top only as it was reached, and not on a ladder's step with one
  // above it: that moves on by itself (see `stepsUp`).
  const chain = item.chain ? chainFor(item.chain) : undefined;
  const above = !!chain && chain.steps.findIndex((s) => s.exerciseId === item.exerciseId) < chain.steps.length - 1;
  return top && item.weight === st.weight && !above ? { ...p, top } : p;
};

/** Write a change to the on-screen exercise's session values. */
const patchItem = (
  state: SessionState,
  fn: (item: Item) => Item,
): SessionState => {
  if (!state.active) return state;
  const { items, cursor } = state.active;
  return {
    ...state,
    active: {
      ...state.active,
      items: items.map((it, i) => (i === cursor ? fn(it) : it)),
    },
  };
};

/**
 * Tap a set's circle.
 *
 *   empty → target reps → target-1 → ... → 1 → 0 → empty
 *
 * The first tap logs a clean set, further taps count down if you fell short,
 * 0 is a set not done, and tapping past it clears the circle in case of a
 * mis-tap. A timed hold counts
 * down five seconds a tap, so a 40-second plank that gave out early is a few
 * taps, not thirty.
 */
export const tapSet = (
  state: SessionState,
  setIndex: number,
): SessionState =>
  writeSet(state, setIndex, (current, target, step) =>
    current === null ? target : current === 0 ? null : Math.max(0, current - step),
  );

/**
 * Long press: the set back to how it began, not yet done, in one move
 * (23 December 2026; it wrote 0, a missed set, which read as a number
 * someone had entered). A set not done is still reached by tapping down.
 */
export const skipSet = (
  state: SessionState,
  setIndex: number,
): SessionState => writeSet(state, setIndex, () => null);

const writeSet = (
  state: SessionState,
  setIndex: number,
  next: (current: number | null, target: number, step: number) => number | null,
): SessionState => {
  if (!state.active) return state;
  const p = currentPrescription(state);
  if (!p) return state;
  const { items, cursor } = state.active;
  const log = items[cursor].logged;
  if (!log) return state;

  const step = p.exercise.timed ? TIMED_SECONDS : 1;
  const updated = log.map((r, j) => (j === setIndex ? next(r, p.reps, step) : r));
  // Rep corrections and clearing a circle are edits, not another finished set;
  // nor is a set not done, which needs no rest after it.
  const newlyLogged = log[setIndex] === null && updated[setIndex] != null && updated[setIndex] !== 0;

  return {
    ...state,
    active: {
      ...state.active,
      ...(newlyLogged ? { lastSetAt: Date.now() } : {}),
      items: items.map((it, i) =>
        i === cursor ? { ...it, logged: updated } : it,
      ),
    },
  };
};

/**
 * A timed hold's clock: tap an empty circle and, after a moment to get into
 * position, it counts down from the target; at zero it stops by itself and
 * the set is in, done. Tapped before then, it stops, and what was held is
 * logged — a set short of the target.
 * Kept in the workout as the moment counting starts, so a locked phone or a
 * swipe to another card can't lose or stretch it.
 */
export type HoldClock = {
  /** The card it's on. */
  item: number;
  set: number;
  /** When counting starts: the tap, plus `GET_READY`. */
  startAt: number;
  /**
   * A hold done one side at a time (see `Exercise.sides`): the seconds each
   * side holds for. The first side counts down from it, there is `SWITCH`
   * to change sides, then the second counts down — see `holdPhase`.
   */
  sides?: number;
  /** The target: what is logged at most, however long the clock was left. */
  goal?: number;
};

/** Seconds to get into position — hands on the bar, down on the floor — before a hold counts. */
const GET_READY = 3;

/** The running hold on the card on screen, if there is one. */
export const holdOn = (state: SessionState): HoldClock | null => {
  const hold = state.active?.hold;
  return hold && hold.item === state.active!.cursor ? hold : null;
};

/** Whole seconds a hold has counted at `now`; below zero while getting ready. */
export const heldFor = (hold: Pick<HoldClock, "startAt">, now: number): number =>
  Math.floor((now - hold.startAt) / 1000);

/** Seconds to change sides in a one-side-at-a-time hold. */
export const SWITCH = 5;

/**
 * Where a hold is at `now`: which side, and its whole seconds — below zero
 * while getting ready or changing sides. A hold on both sides at once has
 * no side. The first side stops by itself at its target; the second keeps
 * counting, as any hold does.
 */
export const holdPhase = (
  hold: Pick<HoldClock, "startAt" | "sides">,
  now: number,
): { side: "first" | "switch" | "second" | null; at: number } => {
  const t = (now - hold.startAt) / 1000;
  if (!hold.sides || t < hold.sides) return { side: hold.sides ? "first" : null, at: Math.floor(t) };
  const second = t - hold.sides - SWITCH;
  if (second < 0) return { side: "switch", at: Math.floor(second) };
  return { side: "second", at: Math.floor(second) };
};

/**
 * Start a hold's clock on this card. A clock left running on another card
 * gives way — it's this one you're doing now.
 */
export const startHold = (state: SessionState, set: number, now: number, sides?: number, goal?: number): SessionState =>
  state.active
    ? {
        ...state,
        active: {
          ...state.active,
          hold: { item: state.active.cursor, set, startAt: now + GET_READY * 1000, ...(sides ? { sides } : {}), ...(goal ? { goal } : {}) },
        },
      }
    : state;

/** Put the clock away, logging nothing: tapped while still getting ready, or the set marked not done. */
export const cancelHold = (state: SessionState): SessionState => {
  if (!state.active?.hold) return state;
  const { hold: _, ...active } = state.active;
  return { ...state, active };
};

/** Stop the clock and log what it read. */
export const stopHold = (state: SessionState, now: number): SessionState => {
  const hold = state.active?.hold;
  if (!hold) return state;
  const cleared = cancelHold(state);
  // One side at a time, the set is as good as its weaker side: stopped on
  // the first side, what it held; on the second, what that held, up to the
  // first's target; while changing sides, the second side never started.
  const phase = holdPhase(hold, now);
  const raw = phase.side === "second" ? Math.min(phase.at, hold.sides!) : phase.side === "switch" ? 0 : phase.at;
  // Never more than the target: the clock stops there (left running behind
  // a locked phone, it is stopped on the way back).
  const held = hold.goal ? Math.min(raw, hold.goal) : raw;
  if (held < 1 || cleared.active!.cursor !== hold.item) return cleared;
  return writeSet(cleared, hold.set, () => held);
};

/** Every circle filled? Then it's logged, hit or miss. */
export const allSetsLogged = (state: SessionState): boolean => {
  const item = state.active?.items[state.active.cursor];
  if (!item || !isLift(item)) return false;
  return item.logged.every((r) => r !== null);
};

/**
 * What today's logged sets mean for next time, worked out by running the
 * real progression on them — so the line on screen can never disagree with
 * what actually happens. Null until every set is logged, and for work that
 * does not progress.
 */
type Verdict = {
  outcome: Outcome;
  /** Which of Klay's lists answers it — a hit that starts or ends a reload has its own. */
  say: Say;
  fact: string;
  /** What next time moves up to — "45 kg", "9 reps" — when it moves up at all. */
  up?: string;
};

/**
 * Next time's record after a first time that felt too light or too heavy:
 * the weight moved (see `feelWeight`), and the reps back to the bottom of
 * the ladder to start the new weight properly.
 */
const withFeel = (
  exercise: Exercise,
  after: ExerciseState,
  feel: Feel | undefined,
  weights: number[] | null,
): ExerciseState =>
  feel === "light" || feel === "heavy"
    ? { ...after, weight: feelWeight(exercise, after.weight, feel, weights), rung: 0, downStreak: 0, reloading: false }
    : after;

/**
 * Whether the lift on screen is one Klay is still learning — never trained,
 * and a weight to move — so it asks how it felt once every set is in.
 */
export const asksFeel = (state: SessionState): boolean => {
  if (!willAskFeel(state)) return false;
  const item = state.active!.items[state.active!.cursor];
  return !item.feelFound && !item.logged.some((r) => r === null);
};

/**
 * Whether to ask how the set just done felt, with sets still to come: the
 * first time on a lift, after every set until one is "about right". The
 * answer moves the weight for the sets left today (`feelNow`), so a guess
 * that was off is put right in one visit rather than over several.
 */
export const asksFeelNow = (state: SessionState): boolean => {
  if (!willAskFeel(state)) return false;
  const item = state.active!.items[state.active!.cursor];
  const done = item.logged.filter((r) => r !== null).length;
  return !item.feelFound && done > 0 && done < item.logged.length && done > (item.feltAt ?? 0);
};

/**
 * Say how the set just done felt, between sets: too light or too heavy moves
 * the weight for the next set, and it asks again after that one; about right
 * keeps it, and the question is over for this lift.
 */
export const feelNow = (state: SessionState, feel: Feel): SessionState =>
  patchItem(state, (it) => {
    const feltAt = it.logged.filter((r) => r !== null).length;
    if (feel === "right") return { ...it, feltAt, feelFound: true };
    const ex = byId(it.exerciseId)!;
    const rack = weightsFor(ex, kitAt(state)) ?? gymSteps(ex) ?? null;
    return { ...it, feltAt, weight: clampWeight(ex, feelWeight(ex, it.weight, feel, rack)) };
  });

/**
 * Whether this lift asks how it felt once its sets are in — known from the
 * start, so the card can make room for the question before it comes rather
 * than change its whole layout under you when it does.
 */
export const willAskFeel = (state: SessionState): boolean => {
  const item = state.active?.items[state.active.cursor];
  if (!item || !isLift(item) || item.derive || item.skipped) return false;
  const ex = byId(item.exerciseId);
  if (!ex || ex.bodyweight || ex.holds || ex.timed || ex.unloaded) return false;
  return !Object.values(state.history).some((r) => r.exerciseId === item.exerciseId && r.lastTrainedAt);
};

/** Say how the first time felt; the same answer again takes it back. */
export const setFeel = (state: SessionState, feel: Feel): SessionState =>
  patchItem(state, (it) => ({ ...it, feel: it.feel === feel ? undefined : feel }));

/**
 * A lift being done lighter than it was due, by your own hand: the weight
 * you were due, and whether you said it is for today only. Null for anything
 * else: a first time (there is nothing to go back to), a hold, assistance,
 * an easy week.
 *
 * Asked once the sets are in (see the card's `Why`): "Just today" keeps the
 * record where it was; "From now on", which is what happens unasked, makes
 * the lighter weight the lift's own. (Until 19 December 2026 a lower weight
 * always became the lift's weight, so easing back in after time away cost
 * you the number you had.)
 */
export const lighterToday = (state: SessionState, item = state.active?.items[state.active.cursor]): { due: number; todayOnly: boolean } | null => {
  if (!item || !isLift(item) || item.derive || item.skipped || state.active?.easy) return null;
  const ex = byId(item.exerciseId);
  if (!ex || ex.unloaded || ex.holds || ex.timed || ex.assistable) return null;
  if (!Object.values(state.history).some((r) => r.exerciseId === item.exerciseId && r.lastTrainedAt)) return null;
  const due = weightHere(state, ex, dueRecord(state, ex.id, item.scheme).weight);
  return item.weight < due ? { due, todayOnly: !!item.todayOnly } : null;
};

/** Say whether today's lighter weight is for today only. */
export const setTodayOnly = (state: SessionState, todayOnly: boolean): SessionState =>
  patchItem(state, (it) => ({ ...it, todayOnly }));

export const nextTime = (state: SessionState): Verdict | null => {
  const item = state.active?.items[state.active.cursor];
  return item ? verdictFor(state, item) : null;
};

/**
 * Hit, miss or drop, read from the reps rather than from what moved: a hit
 * that starts a reload leaves the weight where it was, and on a one-rung
 * ladder the rung does not move either.
 */
const readOutcome = (
  before: ExerciseState,
  after: ExerciseState,
  logged: (number | null)[],
  scheme: Scheme,
): Outcome => {
  const ladder = ladderOf(byId(before.exerciseId), scheme);
  return after.deloads > before.deloads
    ? "drop"
    : hitTarget(logged, targetOf(ladder, before))
      ? "hit"
      : "miss";
};

/**
 * How many times running the same jump has to be made over the weight
 * offered before it becomes the lift's step. Once is a strong day, or a
 * weight put right; three times is how this machine's stack goes.
 * (Until 27 December 2026 one jump was enough, so 10 kg set to 20 once
 * made every later step 10.)
 */
export const STEP_TIMES = 3;

/** The jump made on this lift, done at `lifted` when `due` was offered: see `learnedStep`. */
const jumpFrom = (state: SessionState, exercise: Exercise, due: ExerciseState, lifted: number): number | null =>
  state.active?.easy || exercise.steps ? null : learnedStep(exercise, due, lifted, !!(weightsFor(exercise, kitAt(state)) ?? gymSteps(exercise)));

/** That jump counted: how many times running it has now been the same one. */
const jumpSeen = (state: SessionState, exercise: Exercise, due: ExerciseState, lifted: number): { step: number; times: number } | null => {
  const step = jumpFrom(state, exercise, due, lifted);
  if (!step) return null;
  const seen = state.stepSeen?.[exercise.id];
  return { step, times: seen?.step === step ? seen.times + 1 : 1 };
};

/** The step this lift teaches now: the same jump made `STEP_TIMES` times running. */
const stepFrom = (state: SessionState, exercise: Exercise, due: ExerciseState, lifted: number): number | null => {
  const seen = jumpSeen(state, exercise, due, lifted);
  return seen && seen.times >= STEP_TIMES ? seen.step : null;
};

/**
 * The steps this session teaches, a row a lift, for the moment after
 * Finish: "Leg press", "3 kg". Read before it is committed.
 */
export const stepsLearned = (state: SessionState): { name: string; step: string }[] =>
  (state.active?.items ?? []).flatMap((item) => {
    if (!isLift(item) || item.skipped || item.derive || !item.logged.some((r) => r !== null && r > 0)) return [];
    const exercise = byId(item.exerciseId)!;
    const step = stepFrom(state, exercise, dueRecord(state, item.exerciseId, item.scheme), item.weight);
    return step ? [{ name: exercise.name, step: amount(exercise, step) }] : [];
  });

const verdictFor = (state: SessionState, item: Item): Verdict | null => {
  const verdict = verdictPlain(state, item);
  const lighter = verdict ? lighterToday(state, item) : null;
  // Lighter for today only: nothing moves, and it says so. Never "up".
  if (!verdict || !lighter?.todayOnly) return verdict;
  const { up: _up, ...rest } = verdict;
  return { ...rest, fact: `Back to ${weightLabel(byId(item.exerciseId)!, lighter.due)} next time.` };
};

const verdictPlain = (state: SessionState, item: Item): Verdict | null => {
  if (item.skipped || !isLift(item) || item.derive) return null;
  const exercise = byId(item.exerciseId)!;
  if (exercise.unloaded || item.logged.some((r) => r === null)) return null;

  const st = dueRecord(state, item.exerciseId, item.scheme);
  const before = servedAt(state, st, item.weight);
  const weights = weightsFor(exercise, kitAt(state));
  // Said with the step this session teaches, as Finish will count it.
  const step = stepFrom(state, exercise, st, item.weight) ?? undefined;
  const after = withFeel(step ? { ...exercise, increment: step } : exercise, applyResult(before, item.scheme, item.logged, Date.now(), weights, step), item.feel, weights);
  const ladder = ladderOf(exercise, item.scheme);
  const outcome = readOutcome(before, after, item.logged, item.scheme);
  // A first time that felt off says so, before anything the reps would say.
  if (item.feel === "light" || item.feel === "heavy") {
    const weight = weightLabel(exercise, after.weight);
    return item.feel === "light"
      ? { outcome, say: "hit", fact: `Heavier next time: ${weight}.`, up: weight }
      : { outcome, say: "drop", fact: `Lighter next time: ${weight}.` };
  }
  const weight = weightLabel(exercise, after.weight);
  // "10 reps", or "40 s" on a timed hold.
  const target = `${targetOf(ladder, after)}${exercise.timed ? " s" : " reps"}`;

  if (outcome === "drop") {
    const lighterThan = after.lighterThan;
    if (lighterThan !== undefined && weights && !weights.some((w) => w < lighterThan)) {
      return { outcome, say: "drop", fact: "A lighter weight is needed. None here, so use another exercise next time." };
    }
    const fact =
      after.weight >= before.weight
        ? // Nothing to say about the weight on a bodyweight lift.
          `${after.weight <= 0 ? "Back" : exercise.holds ? "Same hold, back" : "Same weight, back"} to ${target} next time.`
        : exercise.holds
          ? `Back to a ${weight} next time.`
          : exercise.assistable && after.weight < 0
            ? `More assistance next time: ${weight}.`
            : `Lighter next time: ${weight}.`;
    return { outcome, say: "drop", fact };
  }
  if (outcome === "miss") {
    const fact = exercise.timed
      ? "The same again next time."
      : exercise.holds
        ? "Same hold and reps next time."
        : "Same weight and reps next time.";
    return { outcome, say: "miss", fact };
  }
  if (after.reloading && !before.reloading) {
    return {
      outcome,
      say: "reload",
      fact: `Next time: ${weight} again, starting from ${target}.`,
    };
  }
  if (after.weight !== before.weight) {
    // A loaded hold starts its time again lower at the new weight: said
    // together, so the shorter time reads as the step up it is.
    const fact = exercise.timed ? `Heavier next time: ${weight}, for ${target}.` : `Up to ${weight} next time.`;
    return { outcome, say: before.reloading ? "owned" : "hit", fact, up: weight };
  }
  if (after.rung === before.rung) {
    // At the top with nowhere further to go: the same again, which is the point.
    const again = exercise.holds && after.weight > 0 ? `${target} with a ${weight}` : target;
    return { outcome, say: "hit", fact: `${again} again next time. That's the top.` };
  }
  return { outcome, say: "hit", fact: `${target} next time.`, up: target };
};

/**
 * What this session earned, a row a lift: its name and what it moves up to
 * next time — "DB bench press", "45 kg". Only the lifts that move up —
 * heavier, or more reps — in the order they were done. The end card reads
 * them out one by one.
 */
export const goingUp = (state: SessionState): { name: string; up: string }[] =>
  (state.active?.items ?? []).flatMap((item) => {
    const up = verdictFor(state, item)?.up;
    return up ? [{ name: byId(item.exerciseId)!.name, up }] : [];
  });

/** A lift's next time against this time, for the end card: which way it moves, and from what to what. */
export type Change = { name: string; way: "up" | "down" | "same"; from?: string; to?: string };

/**
 * What changes next time, a row a lift done in full, in the order they
 * were done: the ones going up, the ones going down, and the ones that stay
 * (`way`). The end card lists the first two and counts the third. Said from
 * the same reckoning as each lift's own verdict (`verdictFor`).
 */
export const changesNextTime = (state: SessionState): Change[] =>
  (state.active?.items ?? []).flatMap((item): Change[] => {
    const verdict = verdictFor(state, item);
    if (!verdict) return [];
    const exercise = byId(item.exerciseId)!;
    const name = exercise.name;
    // Lighter for today only: nothing moves.
    if (lighterToday(state, item)?.todayOnly) return [{ name, way: "same" }];
    const st = dueRecord(state, item.exerciseId, item.scheme);
    const before = servedAt(state, st, item.weight);
    const weights = weightsFor(exercise, kitAt(state));
    const step = stepFrom(state, exercise, st, item.weight) ?? undefined;
    const after = withFeel(step ? { ...exercise, increment: step } : exercise, applyResult(before, item.scheme, item.logged, Date.now(), weights, step), item.feel, weights);
    const ladder = ladderOf(exercise, item.scheme);
    const amount = (x: ExerciseState) => `${targetOf(ladder, x)}${exercise.timed ? " s" : " reps"}`;
    if (after.weight !== before.weight) {
      return [{ name, way: after.weight > before.weight ? "up" : "down", from: weightLabel(exercise, before.weight), to: weightLabel(exercise, after.weight) }];
    }
    const was = targetOf(ladder, before);
    const next = targetOf(ladder, after);
    if (next === was) return [{ name, way: "same" }];
    return [{ name, way: next > was ? "up" : "down", from: amount(before), to: amount(after) }];
  });

/**
 * The cardio bests set in this session, before it is committed: further in
 * the minutes or faster over the course than ever before, with what it beat.
 */
export const bestsToday = (state: SessionState): { name: string; from: string; to: string }[] =>
  (state.active?.items ?? []).flatMap((item) => {
    const record = cardioRecord(state, item);
    const score = scoreOf(item);
    const cardio = isCardio(item) ? cardioById(item.exerciseId) : undefined;
    if (!record || score === null || !cardio) return [];
    const timed = isTimed(item);
    if (timed ? score >= record.best : score <= record.best) return [];
    const say = (v: number) => (timed ? timeLabel(v) : distanceLabel(cardio, v));
    return [{ name: timed ? `${cardio.name} ${courseLabel(cardio, item.course!)}` : cardio.name, from: say(record.best), to: say(score) }];
  });

/**
 * How the whole session went, lift by lift, for the finished screen. Only
 * lifts that progress are counted; cardio, mobility and speed work are not
 * scored. `unfinished` is lifts skipped or left with sets empty.
 */
export const sessionTally = (
  state: SessionState,
): {
  hit: number;
  miss: number;
  drop: number;
  unfinished: number;
  lifts: number;
  /** Hits that reload next time — counted among the hits as well. */
  reload: number;
} => {
  const tally = { hit: 0, miss: 0, drop: 0, unfinished: 0, lifts: 0, reload: 0 };
  for (const item of state.active?.items ?? []) {
    if (!isLift(item) || item.derive || byId(item.exerciseId)?.unloaded) continue;
    tally.lifts++;
    const v = verdictFor(state, item);
    if (v) tally[v.outcome]++;
    else tally.unfinished++;
    if (v?.say === "reload") tally.reload++;
  }
  return tally;
};

/**
 * Change the working weight for this session. Nothing is written to history
 * until the workout ends, so leaving mid-session discards the edit.
 */
export const nudgeWeight = (state: SessionState, direction: 1 | -1): SessionState =>
  patchItem(state, (it) => {
    const ex = byId(it.exerciseId)!;
    const step = ex.increment || 2.5;
    // Dumbbells go along the rack, whatever is in the kit: 9, 10, 12.5.
    const rack = weightsFor(ex, kitAt(state)) ?? gymSteps(ex);
    if (rack) {
      const next = direction > 0 ? rack.find((w) => w > it.weight) : [...rack].reverse().find((w) => w < it.weight);
      if (next !== undefined) return { ...it, weight: clampWeight(ex, next) };
    }
    return { ...it, weight: clampWeight(ex, it.weight + step * direction) };
  });

/**
 * Go to a step of the chain on screen — your answer the first time, Easier
 * or Harder, or one picked from the list. It is where you are from now on,
 * in every workout with this chain. The sets start again: they were the
 * other step's.
 */
export const goToStep = (state: SessionState, step: number): SessionState => {
  const item = state.active?.items[state.active.cursor];
  const chain = item?.chain ? chainFor(item.chain) : undefined;
  if (!item || !chain) return state;
  const at = Math.max(0, Math.min(step, chain.steps.length - 1));
  const ex = byId(chain.steps[at].exerciseId);
  if (!ex) return state;
  const moved = patchItem(state, (it) => ({
    ...it,
    exerciseId: ex.id,
    placing: undefined,
    weight: weightHere(state, ex, dueRecord(state, ex.id, it.scheme).weight),
    logged: Array<number | null>(setsFor(it)).fill(null),
  }));
  return { ...moved, steps: { ...state.steps, [chain.id]: at }, stepSince: { ...state.stepSince, [chain.id]: Date.now() } };
};

/** The chain on screen and your step on it, or null for an ordinary lift. */
export const stepHere = (state: SessionState): { chain: Chain; at: number; owned: boolean } | null => {
  const item = state.active?.items[state.active.cursor];
  const chain = item?.chain ? chainFor(item.chain) : undefined;
  if (!item || !chain) return null;
  const at = chain.steps.findIndex((s) => s.exerciseId === item.exerciseId);
  // Not one of its steps — never "step 1" for something that isn't.
  if (at < 0) return null;
  return { chain, at, owned: ownsStep(state, item) };
};

/**
 * A step is owned the way a lift's weight is: the top of its ladder, every
 * set on target, the last time it was done. Then the next step is offered.
 */
const ownsStep = (state: SessionState, item: Item): boolean =>
  owns(item.exerciseId, state.history[key(item.exerciseId, item.scheme)], item.scheme);

const owns = (exerciseId: string, record: ExerciseState | undefined, scheme: Scheme): boolean => {
  const ex = byId(exerciseId);
  if (!ex || !record?.lastPerformed) return false;
  if (record.maxed) return true;
  const ladder = ladderOf(ex, scheme);
  return record.rung >= ladder.length - 1 && hitTarget(record.lastPerformed.reps, record.lastPerformed.target ?? ladder[ladder.length - 1]);
};

export const editWeight = (state: SessionState, weight: number): SessionState =>
  patchItem(state, (it) => ({
    ...it,
    weight: clampWeight(byId(it.exerciseId)!, weight),
  }));

/**
 * Finish the on-screen exercise and move to the next.
 *
 * The result is held on the item, not written to history — the whole session
 * is committed at the end, so Back can revisit and change anything.
 */
export const completeExercise = (state: SessionState): SessionState => {
  if (!state.active) return state;
  // Patch first, then advance off the patched state — spreading the original
  // `active` here would throw the patch away.
  const patched = patchItem(state, (it) => ({ ...it, skipped: false }));
  return {
    ...patched,
    active: { ...patched.active!, cursor: patched.active!.cursor + 1 },
  };
};

/**
 * Change which exercise fills a slot in the program. Plan only: it changes
 * what the workout uses from its next run, never a session in progress —
 * that session keeps the shape it started with. See `swapForSession`.
 */
export const chooseExercise = (
  state: SessionState,
  workoutId: string,
  entryId: string,
  exerciseId: string,
): SessionState => {
  // Refuse an exercise another slot in this module is already using: it would
  // mean doing the same movement twice in one session.
  const entry = workoutById(state, workoutId)?.exercises.find((e) => e.id === entryId);
  if (entry && takenElsewhere(state, workoutId, entry).has(exerciseId)) return state;
  return {
    ...state,
    choices: { ...state.choices, [slotKey(workoutId, entryId)]: exerciseId },
  };
};

/**
 * Swap the exercise on screen for this session only — the machine is taken,
 * the dumbbells are gone. The program is untouched; the next run of this
 * workout offers the usual exercise again. Changing it for good is Plan's
 * job.
 *
 * Refused once a set is logged (that work would be thrown away), and for an
 * exercise the rest of the session is already using.
 */
export const swapForSession = (state: SessionState, exerciseId: string): SessionState => {
  if (!state.active) return state;
  const { items, cursor } = state.active;
  const item = items[cursor];
  // Allowed after sets are logged too — the sheet says first that they go.
  if (!item || !isLift(item) || item.exerciseId === exerciseId) return state;
  if (currentTaken(state).has(exerciseId)) return state;
  const ex = lookup(state, exerciseId);
  if (!ex || (ex.restricted && !item.options.includes(exerciseId))) return state;
  // Seeded from that exercise's own history, so it opens at the right weight.
  return patchItem(state, (it) => ({
    ...it,
    exerciseId,
    // A chain's card keeps its chain, but shows it only for one of its steps
    // (see `stepHere`): swapped for anything else, it's just that exercise —
    // and swapped back today, the steps return.
    weight: weightHere(state, ex, dueRecord(state, exerciseId, it.scheme).weight),
    logged: Array<number | null>(setsFor(it)).fill(null),
  }));
};

/**
 * Swap the exercise on screen for good, from the card: today's session, and
 * the workout's slot in the plan, so it is this one from now on. If the plan
 * refuses it (another slot uses it), today is still swapped.
 */
export const swapForGood = (state: SessionState, exerciseId: string): SessionState => {
  const active = state.active;
  const item = active?.items[active.cursor];
  const swapped = swapForSession(state, exerciseId);
  if (!active || !item || swapped === state) return state;
  return swapInPlan(swapped, active.workoutId, item.id, exerciseId);
};

/**
 * Whether the lift on screen can be taken out of its workout from the card:
 * a slot of the plan (not something added for today), with no set in yet,
 * and not the workout's only lift.
 */
export const canRemoveHere = (state: SessionState): boolean => {
  const active = state.active;
  const item = active?.items[active.cursor];
  if (!active || !item || !isLift(item) || item.logged.some((r) => r !== null)) return false;
  const workout = workoutById(state, active.workoutId);
  return !!workout && workout.exercises.length > 1 && workout.exercises.some((e) => e.id === item.id);
};

/**
 * Take the lift on screen out of its workout, from the card: gone from
 * today, and from the plan from now on. The next card takes its place. The
 * exercise and its history stay in the catalogue (see `removeEntry`).
 */
export const removeForGood = (state: SessionState): SessionState => {
  if (!canRemoveHere(state)) return state;
  const active = state.active!;
  const item = active.items[active.cursor];
  const items = active.items.filter((_, i) => i !== active.cursor);
  return removeEntry({ ...state, active: { ...active, items } }, active.workoutId, item.id);
};

/**
 * The pool for the exercise on screen, read live rather than from the copy
 * taken when the workout was built — so an edit made in the library while a
 * session is running shows up immediately.
 */
export const currentPool = (state: SessionState): string[] => {
  if (!state.active) return [];
  const item = state.active.items[state.active.cursor];
  if (!item) return [];
  if (isConditioning(item)) return conditioningPool(state, item).map((o) => o.id);
  const pool = poolFor(state, state.active.workoutId, item);
  // Your own exercises of this movement first, then the library's, so there
  // is always something to swap to; away, only what this place has.
  const library = hiddenExercises(state)
    .filter((e) => !e.restricted && isPattern(e, item.pattern))
    .map((e) => e.id);
  const all = [...pool, ...library.filter((id) => !pool.includes(id))];
  return atGym(state) ? all : all.filter((id) => fits({ id }, kitAt(state)));
};

/**
 * Exercises the rest of the running workout is using — read from the live
 * items rather than the plan, since a swap mid-session changes them.
 */
export const currentTaken = (state: SessionState): Set<string> => {
  if (!state.active) return new Set();
  const { items, cursor } = state.active;
  return occupiedExercises(state, items
    .filter((it, i) => i !== cursor && isLift(it))
    .map((it) => it.exerciseId), true);
};

/** How many exercises are in the session, and how many are behind you. */
export const exerciseCount = (
  state: SessionState,
  which: "total" | "done",
): number => {
  if (!state.active) return 0;
  const { items, cursor } = state.active;
  return which === "done" ? cursor : items.length;
};

/**
 * Whether skipping the lift on screen only puts it off: it is a lift, it has
 * not been put off already, and another lift is still to come. It then comes
 * back after the last of them (see `skipExercise`) — so a taken bench never
 * means waiting, or losing the lift. Cardio, a warm-up and the stretch are
 * simply skipped.
 */
export const comesBack = (state: SessionState): boolean => {
  if (!state.active) return false;
  const { items, cursor } = state.active;
  const item = items[cursor];
  if (!item || !isLift(item) || item.later) return false;
  return items.slice(cursor + 1).some(isLift);
};

/**
 * Skip the exercise on screen and move to the next.
 *
 * A lift is put off rather than dropped, the first time (see `comesBack`):
 * it moves to after the last lift, and
 * the next one takes its place on screen. Skipped again when it comes back,
 * it is left out like anything else.
 *
 * Nothing is written to history here — the weight and rep ladder must come
 * back untouched, and a skip you undo with Back should leave no trace. The
 * flag is applied at the end of the workout, to whatever was still unlogged.
 */
export const skipExercise = (state: SessionState): SessionState => {
  if (!state.active) return state;
  const { items, cursor } = state.active;
  const item = items[cursor];

  if (comesBack(state)) {
    // The cursor stays: the next lift slides in under it.
    const rest = items.filter((_, i) => i !== cursor);
    const after = rest.findLastIndex(isLift) + 1;
    return {
      ...state,
      active: {
        ...state.active,
        items: [...rest.slice(0, after), { ...item, later: true }, ...rest.slice(after)],
      },
    };
  }

  const next = items.map((it, i) => (i === cursor ? { ...it, skipped: true } : it));

  return {
    ...state,
    active: { ...state.active, items: next, cursor: cursor + 1 },
  };
};

/**
 * Whether any training actually happened in a session: a set logged on
 * something not skipped, or a cardio distance entered. Ticking mobility poses
 * does not count — it records nothing, so there is nothing to commit.
 */
export const didTrain = (active: SessionState["active"]): boolean =>
  (active?.items ?? []).some((item) => {
    if (item.skipped || isMobility(item)) return false;
    if (isCardio(item)) return cardioDone(item);
    return item.logged.some((r) => r !== null);
  });

/**
 * Finish the workout and advance the cycle. Nothing is owed if it was short.
 *
 * **This is the only place history is written.** Everything during a session —
 * circle taps, weight edits, skips — lives on the session's items, so
 * you can go Back and change any of it. The commit happens once, here, whether
 * you finished every exercise or left partway through.
 *
 * Anything with no set logged counts as skipped: its weight and
 * rep ladder are left untouched and it is flagged for next time.
 *
 * A session where nothing was trained at all is cancelled rather than
 * committed: the same workout stays next and nothing is flagged as skipped.
 * Starting and immediately leaving should not quietly drop a workout from the
 * rotation or fill History with skips for a session that never happened.
 */
export const finishWorkout = (
  state: SessionState,
  now: number = Date.now(),
): SessionState => {
  // Keep notes from pre-update sessions, including when no sets were logged.
  const legacy = Object.entries(state.active?.notes ?? {});
  if (legacy.length) {
    const notes = { ...state.notes };
    for (const [key, value] of legacy) {
      if (value.trim()) notes[key] = value;
      else delete notes[key];
    }
    state = { ...state, notes };
  }
  if (!didTrain(state.active)) return { ...state, active: null };

  const history = { ...state.history };
  const conditioning = { ...state.conditioning };
  const drills = { ...state.drills };
  const entries: LogEntry[] = [];

  const commit = (
    exerciseId: string,
    scheme: Scheme,
    weight: number,
    logged: (number | null)[],
    performed: boolean,
    feel?: Feel,
    /** Lighter for today only (see `lighterToday`): logged, and the record left alone. */
    todayOnly = false,
  ) => {
    const k = key(exerciseId, scheme);
    const prior = dueRecord({ ...state, history }, exerciseId, scheme);
    if (todayOnly && performed) {
      // You trained it, so the time away is over; the weight and the reps
      // you were on are as you left them.
      if (history[k]) history[k] = { ...history[k], lastTrainedAt: now };
      entries.push({ kind: "lift", exerciseId, scheme, weight, reps: logged, outcome: null });
      return;
    }
    // An easy week moves no record, up or down, and a skip isn't held
    // against you either: only the log says what you did — and the record
    // that you trained, so the week never reads as time away.
    if (state.active?.easy) {
      if (!performed) return;
      if (history[k]) history[k] = { ...history[k], lastTrainedAt: now };
      entries.push({ kind: "lift", exerciseId, scheme, weight, reps: logged, outcome: null });
      return;
    }
    // Trained: the session's weight is what you actually lifted, so it carries
    // over. Skipped: nothing was lifted, so the record keeps the weight it
    // already had — a weight nudged up and then skipped was never trained at.
    const base = performed ? servedAt(state, prior, weight) : prior;
    // Only some weights here — one kettlebell — and a step up goes to the
    // next one there is, or nowhere.
    const weights = weightsFor(byId(exerciseId)!, kitAt(state));
    // The weight offered was changed, to one heavier than last time: the
    // same jump made `STEP_TIMES` times running is this lift's step from
    // now on (see `learnedStep`), kept where a step set by hand is kept, so
    // Exercises shows it and can change it. Until then it is only counted.
    const seen = performed ? jumpSeen(state, byId(exerciseId)!, prior, weight) : null;
    if (seen) {
      const { [exerciseId]: _counted, ...others } = state.stepSeen ?? {};
      if (seen.times >= STEP_TIMES) state = { ...editExercise(state, exerciseId, { increment: seen.step }), stepSeen: others };
      else state = { ...state, stepSeen: { ...others, [exerciseId]: seen } };
    }
    const after = performed
      ? withFeel(byId(exerciseId)!, applyResult(base, scheme, logged, now, weights), feel, weights)
      : markSkipped(base);
    history[k] = after;

    const ladder = ladderOf(byId(exerciseId), scheme);
    entries.push({
      kind: "lift",
      exerciseId,
      scheme,
      weight: base.weight,
      reps: logged,
      target: targetOf(ladder, performed ? base : prior),
      // The same reading as the verdict on the workout screen.
      outcome: performed ? readOutcome(base, after, logged, scheme) : "skipped",
    });
  };

  for (const item of state.active?.items ?? []) {
    // Cardio keeps its own record: last and best over the block length or
    // the course. A block with no score entered — skipped, or left before the
    // number went in — writes nothing, so the mark to beat stays where it was.
    if (isCardio(item)) {
      // On the clock alone: the minutes are logged as done, with no record —
      // there is no number to beat.
      if (item.ran) {
        if (!item.skipped) {
          entries.push({ kind: "cardio", exerciseId: item.exerciseId, score: item.ran, minutes: item.minutes ?? CARDIO_MINUTES, best: false, clock: true });
        }
        continue;
      }
      const score = scoreOf(item);
      if (item.skipped || score === null) continue;
      const k = itemKey(item);
      const prior = conditioning[k];
      entries.push({
        kind: "cardio",
        exerciseId: item.exerciseId,
        score,
        ...(item.course !== undefined
          ? { course: item.course }
          : { minutes: item.minutes ?? CARDIO_MINUTES }),
        best: !prior || isBetter(item, score, prior.best),
      });
      conditioning[k] = {
        cardioId: item.exerciseId,
        ...(item.course !== undefined
          ? { course: item.course }
          : { minutes: item.minutes ?? CARDIO_MINUTES }),
        last: score,
        best: prior ? (isBetter(item, score, prior.best) ? score : prior.best) : score,
        sessions: (prior?.sessions ?? 0) + 1,
      };
      continue;
    }
    // Mobility is a checklist — except a move that grows, held to the end of
    // its clock on every side: next time it is a step longer.
    if (isMobility(item)) {
      const routine = mobilityById(item.exerciseId);
      routine?.moves.forEach((move, index) => {
        const id = pictureOf(move);
        const grows = GROWS[id];
        if (!grows || item.skipped || !item.moves?.[index]) return;
        const now = drills[id] ?? move.seconds;
        drills[id] = Math.min(grows.to, now + grows.step);
      });
      continue;
    }

    const touched = item.logged.some((r) => r !== null);
    const performed = touched && !item.skipped;

    // Speed work takes its weight from the heavy day and jumps have no weight
    // at all, so neither has a ladder to climb or a number worth storing —
    // but the log still says you did them.
    if (item.derive || byId(item.exerciseId)!.unloaded) {
      if (performed) {
        entries.push({
          kind: "lift",
          exerciseId: item.exerciseId,
          scheme: item.scheme,
          weight: item.weight,
          reps: item.logged,
          outcome: null,
        });
      }
      continue;
    }

    commit(item.exerciseId, item.scheme, item.weight, item.logged, performed, item.feel, !!lighterToday(state, item)?.todayOnly);
  }

  const active = state.active!;
  // How long it took and what the sum counted for it: next time's length is said from these (`workoutPace`).
  const took = active.beganAt === undefined ? null : trainedMinutes(state, now);
  const timing = took === null ? {} : { minutes: Math.round(took * 10) / 10, estimate: Math.round(estimateDone(state) * 10) / 10 };
  const session: SessionLog = {
    workoutId: active.workoutId,
    name: workoutById(state, active.workoutId)?.name ?? "Workout",
    // Very old saves carried no start time.
    startedAt: typeof active.startedAt === "number" ? active.startedAt : now,
    finishedAt: now,
    ...timing,
    entries,
    ...(active.easy ? { easy: true as const } : {}),
  };

  return {
    ...state,
    history,
    conditioning,
    ...(Object.keys(drills).length ? { drills } : {}),
    log: [...(state.log ?? []), session],
    ...advanceWorkout(state, active.workoutId),
    active: null,
  };
};

export const isComplete = (state: SessionState): boolean =>
  !!state.active && state.active.cursor >= state.active.items.length;

// ---- the row of cards ----

/**
 * The session as it is for one card of its row: the same state with that
 * card on screen. Everything that reads "the exercise on screen" then reads
 * this card, so each card of the row can be drawn — and logged on — in full.
 */
export const atCard = (state: SessionState, index: number): SessionState =>
  state.active ? { ...state, active: { ...state.active, cursor: index } } : state;

/** Go to a card of the row: any of them, done or not; one past the last is the end. */
export const goToCard = (state: SessionState, index: number): SessionState => {
  if (!state.active) return state;
  const cursor = Math.min(Math.max(index, 0), state.active.items.length);
  return cursor === state.active.cursor ? state : atCard(state, cursor);
};

/**
 * How a card stands: done or not. A lift is done once every set is in —
 * short of the reps or not: the reps you did were done, and next time's
 * weight already takes care of the rest.
 */
export type CardMark = "todo" | "done";

export const cardMark = (state: SessionState, index: number): CardMark => {
  const item = state.active?.items[index];
  if (!item) return "todo";
  if (isCardio(item)) return cardioDone(item) ? "done" : "todo";
  if (isMobility(item)) return item.finished || (item.moves?.length && item.moves.every(Boolean)) ? "done" : "todo";
  return allSetsLogged(atCard(state, index)) ? "done" : "todo";
};

/**
 * About how long is left of the workout under way, in minutes, to the
 * nearest five: what `workoutMinutes` counts, less every card done and
 * every set already in. Nothing left is 0.
 */
export const minutesLeft = (state: SessionState): number => {
  const left = (state.active?.items ?? []).reduce((n, _, i) => n + cardMinutesLeft(state, i), 0);
  return left <= 0 ? 0 : Math.max(5, Math.round(left / 5) * 5);
};

/** What is left of one card of the workout under way, in minutes, not rounded: nothing once it is done. */
export const cardMinutesLeft = (state: SessionState, index: number): number => {
  const it = state.active?.items[index];
  if (!it || cardMark(state, index) === "done") return 0;
  const pace = workoutPace(state, state.active!.workoutId);
  if (isCardio(it)) return (it.minutes ?? CARDIO_MINUTES) * pace;
  if (isMobility(it)) {
    const routine = mobilityById(it.exerciseId);
    return routine ? routineMinutes(routine) * pace : 0;
  }
  return it.logged.filter((r) => r === null).length * SET_MINUTES * pace;
};

/** A card's name: the lift, the machine, the routine. */
export const cardName = (state: SessionState, index: number): string =>
  nextItemName(atCard(state, index - 1)) ?? "";

// ---- cardio & mobility ----

/**
 * Key into `conditioning`. Machine and block length together: five minutes on
 * the treadmill is not comparable with ten, so they never share a record.
 * A timed block is keyed by its course the same way — `treadmill:1km` and
 * `treadmill:2km` are two records, and neither is `treadmill:5m`.
 */
export const cardioKey = (cardioId: string, minutes: number) =>
  `${cardioId}:time:${Number(minutes.toFixed(3))}min`;

export const courseKey = (cardioId: string, course: number) => {
  const unit = cardioById(cardioId)?.metric.unit ?? "km";
  // Rounded so 1, 1.0 and 0.1 + 0.9 all land on the same record.
  return `${cardioId}:distance:${Number(course.toFixed(3))}${unit}`;
};

const itemKey = (item: Item) =>
  item.course !== undefined
    ? courseKey(item.exerciseId, item.course)
    : cardioKey(item.exerciseId, item.minutes ?? CARDIO_MINUTES);

/** The record for a cardio block's machine and length, if you have ever done one. */
export const cardioRecord = (state: SessionState, item: Item): CardioRecord | undefined =>
  isCardio(item) ? state.conditioning[itemKey(item)] : undefined;

/** Whether a block is timed over a set distance rather than a set time. */
export const isTimed = (item: Item): boolean => isCardio(item) && item.course !== undefined;

/** The block's score: seconds over a course, or distance in the minutes. */
export const scoreOf = (item: Item): number | null =>
  (isTimed(item) ? item.seconds : item.distance) ?? null;

/** Whether a cardio block is done: its score entered, or its clock run out. */
export const cardioDone = (item: Item): boolean => scoreOf(item) !== null || !!item.ran;

/** Better means further in the minutes, but faster over a course. */
const isBetter = (item: Item, score: number, than: number): boolean =>
  isTimed(item) ? score < than : score > than;

/** The fields an item carries for a block of this length, score still to enter. */
const lengthFields = (length: CardioLength) =>
  length.course !== undefined
    ? { course: length.course, seconds: null, minutes: undefined, distance: undefined, clock: undefined, ran: undefined }
    : { minutes: length.minutes, distance: null, course: undefined, seconds: undefined, clock: undefined, ran: undefined };

/**
 * The key old saves filed cardio and mobility choices under, when one choice
 * served every workout. Read only by the migration that moved them into each
 * workout — see `storage.ts`.
 */
export const CONDITIONING_ID = "conditioning";

/** Whether an item is one of the conditioning blocks rather than a lift. */
export const isCardio = (item: Item): boolean => item.kind === "cardio";
export const isMobility = (item: Item): boolean => item.kind === "mobility";
export const isConditioning = (item: Item): boolean =>
  item.kind === "cardio" || item.kind === "mobility";
/** Anything with a weight and a rep ladder: not cardio or mobility. */
export const isLift = (item: Item): boolean => !item.kind || item.kind === "lift";

/** A workout's cardio block at one end, worked out: the machine and how long. */
type CardioPlan = { machine: CardioExercise } & CardioLength;

/**
 * What a workout runs at one end of the session, or null if it has no cardio
 * there.
 *
 * A machine removed from the catalogue since falls back to the default for
 * that end — or whatever is left — at that machine's own length, since a
 * distance set in another machine's unit means nothing on it. The workout
 * keeps pointing at the one you chose, so putting it back restores the block.
 */
export const cardioPlan = (
  state: SessionState,
  workout: Workout,
  where: CardioWhere,
): CardioPlan | null => {
  const block = isEnd(where) ? workout.cardio?.[where] : extraOf(workout, where)?.cardio ?? null;
  if (block === null) return null;
  const pool = cardioPool(state.hiddenConditioning);
  const own = block && pool.find((c) => c.id === block.machine);
  // This workout's own length if it has one; else the machine's usual one, from the Library.
  const ownLength = block && (block.course !== undefined || block.minutes !== undefined);
  if (own) return { machine: own, ...lengthOf(own, ownLength ? block : (state.cardioTargets?.[own.id] ?? block)) };
  const fallback = pool.find((c) => c.id === CARDIO_DEFAULT[isEnd(where) ? where : "open"]) ?? pool[0];
  return fallback ? { machine: fallback, ...lengthOf(fallback, state.cardioTargets?.[fallback.id]) } : null;
};

/**
 * Where a cardio block is in a workout: one of the two it has always had —
 * the one that opens it and the one that closes it — or one of its extras,
 * by id.
 */
export type CardioWhere = CardioEnd | (string & {});
/** Where a routine is: Daily, the warm-up, the stretch it ends on, or an extra by id. */
export type RoutineWhere = RoutineEnd | (string & {});

const isEnd = (where: string): where is CardioEnd => where === "open" || where === "close";
const extraOf = (workout: Workout, id: string): Extra | undefined => workout.extras?.find((x) => x.id === id);

/** The usual target, including an existing planned target before shared settings were added. */
export const cardioTarget = (state: SessionState, id: string): CardioLength => {
  const saved = state.cardioTargets?.[id];
  const machine = cardioById(id);
  if (saved) return machine ? lengthOf(machine, saved) : saved;
  for (const workout of state.workouts) {
    for (const where of ["open", "close"] as const) {
      const plan = cardioPlan(state, workout, where);
      if (plan?.machine.id === id) return plan.course !== undefined ? { course: plan.course } : { minutes: plan.minutes };
    }
  }
  return lengthOf(cardioById(id)!);
};

/**
 * The cardio as it runs here. At the gym, the workout's machine. Without
 * machines, the opening block becomes a walk or jog outside — skipping rope
 * one swap away — for as many minutes as the workout's own block runs, and
 * the closing block is left out.
 */
const cardioHere = (
  state: SessionState,
  workout: Workout,
  where: CardioWhere,
): CardioPlan | null => {
  if (hasMachines(state)) return cardioPlan(state, workout, where);
  const block = isEnd(where) ? workout.cardio?.[where] : extraOf(workout, where)?.cardio ?? null;
  if (block === null) return null;
  const plan = cardioPlan(state, workout, where);
  if (plan && AWAY_CARDIO.some((exercise) => exercise.id === plan.machine.id)) return plan;
  // Away, only the opening block becomes a walk; the rest are left out.
  if (where !== "open") return null;
  const outdoor = AWAY_CARDIO[0];
  return { machine: outdoor, ...lengthOf(outdoor, state.cardioTargets?.[outdoor.id] ?? { minutes: block?.minutes ?? CARDIO_MINUTES }) };
};

/** "1 km" or "5 min". */
export const cardioAmount = (plan: CardioPlan): string =>
  plan.course !== undefined ? courseLabel(plan.machine, plan.course) : `${plan.minutes} min`;

/**
 * Swap the exercise a workout's slot uses, for good: any exercise of the
 * slot's movement, from your catalogue or the library — one from the library
 * joins your catalogue on the way in. Refused for one another slot is using.
 */
export const swapInPlan = (
  state: SessionState,
  workoutId: string,
  entryId: string,
  exerciseId: string,
): SessionState => {
  const entry = workoutById(state, workoutId)?.exercises.find((e) => e.id === entryId);
  const ex = lookup(state, exerciseId);
  if (!entry || !ex || ex.restricted) return state;
  if (takenElsewhere(state, workoutId, entry).has(exerciseId)) return state;
  let shown: SessionState = { ...state, hidden: state.hidden.filter((h) => h !== exerciseId) };
  // From "Any exercise": the slot becomes the new exercise's kind, so the
  // next swap offers its relatives. Its sets and reps stay as you set them.
  if (!isPattern(ex, entry.pattern)) {
    const pattern = ex.patterns[0];
    shown = patchWorkout(shown, workoutId, (w) => ({
      ...w,
      exercises: w.exercises.map((e) =>
        e.id === entryId ? { ...e, pattern, slot: PATTERN_LABEL[pattern], options: [exerciseId] } : e,
      ),
    }));
  }
  const next = chooseExercise(shown, workoutId, entryId, exerciseId);
  return next === shown ? state : next;
};

/**
 * Only the exercises the plan in use can do with its equipment: everything
 * at a full gym. What the Library and Add exercise show.
 */
export const doableHere = (state: SessionState, list: Exercise[]): Exercise[] =>
  atGym(state) ? list : list.filter((e) => fits({ id: e.id }, kitAt(state)));

/**
 * Everything a swap for today could reach from "Any exercise": the whole
 * library, or away from a full gym only what this place has.
 */
export const swapAnywhere = (state: SessionState): Exercise[] => {
  const all = everyExercise(state);
  return atGym(state) ? all : all.filter((e) => fits({ id: e.id }, kitAt(state)));
};

/** A routine's length, to the nearest minute. */
export const routineMinutes = (routine: MobilityRoutine): number =>
  Math.max(1, Math.round(routineSeconds(routine) / 60));

/**
 * The routine a workout ends on, or null if it has none. Yours if you chose
 * one and it is still in the catalogue; otherwise the everyday stretch, or
 * whatever is left.
 */
export const mobilityPlan = (state: SessionState, workout: Workout): MobilityRoutine | null => {
  if (workout.mobility === null) return null;
  const pool = mobilityPool(state.hiddenConditioning);
  const usable = (id: string | undefined) => (id ? pool.find((m) => m.id === id) : undefined);
  return usable(workout.mobility) ?? usable(DEFAULT_MOBILITY) ?? pool[0] ?? null;
};

/**
 * The routine a workout opens with, before its day's own, or null if it has
 * none: yours if you chose one and it is still in the catalogue, else Daily
 * — or none, if you have taken Daily out of the catalogue.
 */
export const dailyPlan = (state: SessionState, workout: Workout): MobilityRoutine | null => {
  if (workout.daily === null) return null;
  const pool = mobilityPool(state.hiddenConditioning);
  const usable = (id: string | undefined) => (id ? pool.find((m) => m.id === id) : undefined);
  return usable(workout.daily) ?? usable(DAILY) ?? null;
};

/**
 * What kind of day a workout is, for its warm-up: push, pull or legs, by
 * which its lifts are mostly; on a tie, whichever comes first in it. Null for
 * a day with no lifts of those kinds.
 */
export const warmupDay = (state: SessionState, workout: Workout): WarmupDay | null => {
  const count: Record<WarmupDay, number> = { push: 0, pull: 0, legs: 0 };
  const order: WarmupDay[] = [];
  for (const { exerciseId } of liftsToRun(state, workout)) {
    const family = familyOf(byId(exerciseId));
    if (family !== "push" && family !== "pull" && family !== "legs") continue;
    count[family] += 1;
    if (!order.includes(family)) order.push(family);
  }
  return order.reduce<WarmupDay | null>((best, day) => (best === null || count[day] > count[best] ? day : best), null);
};

/**
 * The routine a workout opens with, or null. Yours if you chose one and it
 * is still in the catalogue; otherwise the warm-up for its kind of day.
 */
export const warmupPlan = (state: SessionState, workout: Workout): MobilityRoutine | null => {
  if (workout.warmup === null) return null;
  const pool = mobilityPool(state.hiddenConditioning);
  const usable = (id: string | undefined) => (id ? pool.find((m) => m.id === id) : undefined);
  const own = usable(workout.warmup);
  if (own) return own;
  const day = warmupDay(state, workout);
  return day ? (usable(WARMUP[day]) ?? null) : null;
};

/** The warm-up as it runs here: away from a gym, its band moves become ones that need nothing. */
const warmupHere = (state: SessionState, workout: Workout): MobilityRoutine | null => {
  const plan = warmupPlan(state, workout);
  return plan && (kindOf(workout) === "bodyweight" || !hasMachines(state)) ? awayVersion(plan) : plan;
};

/**
 * The workouts that open or end on a routine, so an edit can say who else it
 * reaches: in the plan in use, as they run; in the others, the ones that
 * name it. (A waiting plan's own routines may still be in the library, and
 * only come out of it when you switch to that plan.)
 */
export const workoutsUsing = (state: SessionState, routineId: string): Workout[] => {
  const here = new Set(state.workouts.map((w) => w.id));
  return everyLoopWorkout(state).filter(
    (w) =>
      (here.has(w.id)
        ? mobilityPlan(state, w)?.id === routineId ||
          warmupPlan(state, w)?.id === routineId ||
          dailyPlan(state, w)?.id === routineId
        : w.mobility === routineId || w.warmup === routineId || (w.daily === undefined ? DAILY : w.daily) === routineId) ||
      !!w.extras?.some((x) => x.routine === routineId),
  );
};

/** A cardio block for one end of the session, or null if the workout has none there. */
const cardioBlock = (state: SessionState, workout: Workout, where: CardioWhere): Item | null => {
  const plan = cardioHere(state, workout, where);
  if (!plan) return null;
  const slot = isEnd(where) ? CARDIO_SLOTS[where] : where;
  return {
    kind: "cardio",
    id: slot,
    slot,
    // The pattern and scheme are never read for a conditioning block — they
    // exist only because `Item` extends the lifting `Entry`.
    pattern: "abs",
    options: [],
    scheme: "volume",
    exerciseId: plan.machine.id,
    ...lengthFields(plan),
    weight: 0,
    logged: [],
  };
};

/** The closing mobility block, or null if the workout has none. */
const mobilityBlock = (state: SessionState, workout: Workout): Item | null =>
  routineBlock(mobilityPlan(state, workout), MOBILITY_SLOT);

/** The warm-up block after the opening cardio, or null if the workout has none. */
const warmupBlock = (state: SessionState, workout: Workout): Item | null =>
  routineBlock(warmupHere(state, workout), WARMUP_SLOT);

/** A routine as a block in the session, under its slot. */
const routineBlock = (routine: MobilityRoutine | null, slot: string): Item | null => {
  if (!routine) return null;
  return {
    kind: "mobility",
    id: slot,
    slot,
    pattern: "abs",
    options: [],
    scheme: "volume",
    exerciseId: routine.id,
    moves: routine.moves.map(() => false),
    weight: 0,
    logged: [],
  };
};

// ---- a workout's cardio and mobility, from Plan ----

/**
 * Set a workout's cardio at one end. A block changes the machine or its
 * length; undefined puts back the default; null takes the cardio out. Like
 * every Plan change it applies from the next session, not the one running.
 */
export const setCardio = (
  state: SessionState,
  workoutId: string,
  where: CardioWhere,
  block: CardioBlock | null | undefined,
): SessionState =>
  patchWorkout(state, workoutId, (w) => {
    // An extra: changed, or — null — taken out. It has no default to go back to.
    if (!isEnd(where)) {
      if (block === undefined) return w;
      return block === null
        ? { ...w, extras: w.extras?.filter((x) => x.id !== where) }
        : { ...w, extras: w.extras?.map((x) => (x.id === where ? { ...x, cardio: block } : x)) };
    }
    const cardio = { ...w.cardio };
    if (block === undefined) delete cardio[where];
    else cardio[where] = block;
    return { ...w, cardio };
  });

/** Put a different machine at one end, at that machine's default length. */
export const chooseCardio = (
  state: SessionState,
  workoutId: string,
  where: CardioWhere,
  machine: string,
): SessionState => setCardio(state, workoutId, where, { machine });

/** Which of the workout's cardio a running block is: the opening one, the closing one, or an extra. */
export const cardioEnd = (item: Item): CardioWhere =>
  item.id === CARDIO_SLOTS.close ? "close" : item.id === CARDIO_SLOTS.open ? "open" : item.id;

/**
 * Set the routine a workout opens with. Undefined goes back to the shoulder
 * warm-up on a day that presses; null takes it out.
 */
export const setWarmup = (
  state: SessionState,
  workoutId: string,
  routine: string | null | undefined,
): SessionState =>
  patchWorkout(state, workoutId, (w) => {
    const { warmup: _old, ...rest } = w;
    return routine === undefined ? rest : { ...rest, warmup: routine };
  });

/** Set the routine a workout opens with. Undefined goes back to Daily; null takes it out. */
export const setDaily = (
  state: SessionState,
  workoutId: string,
  routine: string | null | undefined,
): SessionState =>
  patchWorkout(state, workoutId, (w) => {
    const { daily: _old, ...rest } = w;
    return routine === undefined ? rest : { ...rest, daily: routine };
  });

/**
 * Set the routine a workout ends on. Undefined goes back to the one that
 * suits its exercises; null takes mobility out.
 */
export const setMobility = (
  state: SessionState,
  workoutId: string,
  routine: string | null | undefined,
): SessionState =>
  patchWorkout(state, workoutId, (w) => {
    const { mobility: _old, ...rest } = w;
    return routine === undefined ? rest : { ...rest, mobility: routine };
  });

/** The routine at a place in a workout: its warm-up, its stretch, or an extra. */
export const routinePlan = (state: SessionState, workout: Workout, where: RoutineWhere): MobilityRoutine | null => {
  if (where === "daily") return dailyPlan(state, workout);
  if (where === "warmup") return warmupPlan(state, workout);
  if (where === "end") return mobilityPlan(state, workout);
  const id = extraOf(workout, where)?.routine;
  // A move on its own is in no pool: it is itself.
  return (id && (isSingle(id) ? mobilityById(id) : mobilityPool(state.hiddenConditioning).find((m) => m.id === id))) || null;
};

/** Put a routine at a place in a workout, or — null — take it out. */
export const chooseRoutine = (
  state: SessionState,
  workoutId: string,
  where: RoutineWhere,
  routine: string | null,
): SessionState => {
  if (where === "daily") return setDaily(state, workoutId, routine);
  if (where === "warmup") return setWarmup(state, workoutId, routine);
  if (where === "end") return setMobility(state, workoutId, routine);
  return patchWorkout(state, workoutId, (w) => ({
    ...w,
    extras: routine === null
      ? w.extras?.filter((x) => x.id !== where)
      : w.extras?.map((x) => (x.id === where ? { ...x, routine } : x)),
  }));
};

/**
 * Add cardio or a routine to a block of a workout, at its end — never in
 * place of what is there. As many as you like.
 */
export const addExtra = (
  state: SessionState,
  workoutId: string,
  part: Block,
  what: { cardio: CardioBlock } | { routine: string },
  id: string = newId("x"),
): SessionState =>
  patchWorkout(state, workoutId, (w) => ({
    ...w,
    extras: [...(w.extras ?? []), { id, ...(part === "main" ? {} : { part }), ...what }],
  }));

/** One thing in a block of a workout: an exercise, cardio, or a routine. */
export type Placed =
  | { id: string; entry: Entry }
  | { id: string; cardio: CardioWhere }
  | { id: string; routine: RoutineWhere };

/**
 * Every id in one block of a workout, in the order they run — whether or
 * not there is anything there now (a workout with no warm-up still has its
 * place). Without an order of your own: cardio, then the warm-up, then the
 * rest at the start; the stretch last of all at the finish; what was added
 * after what was there. With one, yours, and anything it doesn't name after.
 */
export const partIds = (workout: Workout, part: Block): string[] => {
  const entries = workout.exercises.filter((e) => (e.part ?? "main") === part).map((e) => e.id);
  const extras = (workout.extras ?? []).filter((x) => (x.part ?? "main") === part).map((x) => x.id);
  const usual =
    part === "start" ? [CARDIO_SLOTS.open, DAILY_SLOT, WARMUP_SLOT, ...entries, ...extras]
    : part === "finish" ? [...entries, CARDIO_SLOTS.close, MOBILITY_SLOT, ...extras]
    : [...entries, ...extras];
  const order = workout.order?.[part]?.filter((id) => usual.includes(id));
  if (!order) return usual;
  // An order from before Daily: it goes in straight after the opening cardio.
  if (part === "start" && !order.includes(DAILY_SLOT)) {
    const at = order.indexOf(CARDIO_SLOTS.open) + 1;
    order.splice(at, 0, DAILY_SLOT);
  }
  return [...order, ...usual.filter((id) => !order.includes(id))];
};

/** What is at each id of a block, leaving out the places with nothing in them. */
export const partContents = (state: SessionState, workout: Workout, part: Block): Placed[] =>
  partIds(workout, part).flatMap((id): Placed[] => {
    if (id === CARDIO_SLOTS.open || id === CARDIO_SLOTS.close) {
      const where = id === CARDIO_SLOTS.open ? "open" : "close";
      return cardioPlan(state, workout, where) ? [{ id, cardio: where }] : [];
    }
    if (id === DAILY_SLOT) return dailyPlan(state, workout) ? [{ id, routine: "daily" }] : [];
    if (id === WARMUP_SLOT) return warmupPlan(state, workout) ? [{ id, routine: "warmup" }] : [];
    if (id === MOBILITY_SLOT) return mobilityPlan(state, workout) ? [{ id, routine: "end" }] : [];
    const entry = workout.exercises.find((e) => e.id === id);
    if (entry) return [{ id, entry }];
    const extra = extraOf(workout, id);
    if (extra?.cardio) return cardioPlan(state, workout, id) ? [{ id, cardio: id }] : [];
    if (extra?.routine) return routinePlan(state, workout, id) ? [{ id, routine: id }] : [];
    return [];
  });

/**
 * A block put in a new order, as dragged: `ids` is what it shows, in the
 * order it should run. Its exercises take the same order in the workout's
 * list, so everything that reads them in order agrees.
 */
export const arrangePart = (state: SessionState, workoutId: string, part: Block, ids: string[]): SessionState =>
  patchWorkout(state, workoutId, (w) => {
    const mine = (e: Entry) => (e.part ?? "main") === part;
    const lifts = ids.flatMap((id) => w.exercises.filter((e) => e.id === id && mine(e)));
    let next = 0;
    const exercises = w.exercises.map((e) => (mine(e) ? (lifts[next++] ?? e) : e));
    return { ...w, exercises, order: { ...w.order, [part]: ids } };
  });

/** The cardio machine or mobility routine on screen, if this is one. */
export const currentCardio = (state: SessionState): CardioExercise | undefined => {
  const item = state.active?.items[state.active.cursor];
  return item && isCardio(item) ? cardioById(item.exerciseId) : undefined;
};

export const currentRoutine = (state: SessionState): MobilityRoutine | undefined => {
  const item = state.active?.items[state.active.cursor];
  const routine = item && isMobility(item) ? mobilityById(item.exerciseId) : undefined;
  return routine && withDrills(state, routine);
};

/** A routine with each move that grows at the time it has reached. */
export const withDrills = (state: SessionState, routine: MobilityRoutine): MobilityRoutine =>
  routine.moves.some((m) => state.drills?.[pictureOf(m)] !== undefined)
    ? { ...routine, moves: routine.moves.map((m) => {
        const seconds = state.drills?.[pictureOf(m)];
        const grows = GROWS[pictureOf(m)];
        return seconds !== undefined && grows ? { ...m, seconds: Math.min(seconds, grows.to) } : m;
      }) }
    : routine;

/**
 * The name of what comes after the one on screen — a lift, a machine or a
 * routine — for the button that moves on. Null when this is the last.
 */
export const nextItemName = (state: SessionState): string | null => {
  const item = state.active?.items[state.active.cursor + 1];
  if (!item) return null;
  const name = isCardio(item)
    ? cardioById(item.exerciseId)?.name
    : isMobility(item)
      ? mobilityById(item.exerciseId)?.name
      : byId(item.exerciseId)?.name;
  return name || "Next";
};

/**
 * Enter the block's score — distance covered, or time over the course. Null
 * clears it back to unentered.
 */
export const setScore = (state: SessionState, score: number | null): SessionState =>
  patchItem(state, (it) => {
    if (!isCardio(it)) return it;
    const value = score === null || !Number.isFinite(score) || score <= 0 ? null : score;
    return isTimed(it) ? { ...it, seconds: value } : { ...it, distance: value };
  });

/**
 * Done on a cardio block. Left unentered with a record to go on, it means
 * "same as last time" — the number you were shown is what gets logged.
 */
export const completeCardio = (state: SessionState): SessionState => {
  const item = state.active?.items[state.active.cursor];
  if (!item || !isCardio(item)) return completeExercise(state);
  return cardioDone(item) ? completeExercise(state) : state;
};

/**
 * The clock of a block on the clock alone (see `onTheClock`): start it, or
 * carry on from a pause. It keeps an end time, so a locked phone or a slow
 * frame can't stretch it.
 */
export const startClock = (state: SessionState, now: number): SessionState =>
  patchItem(state, (it) => {
    if (!isCardio(it) || it.ran || it.clock?.endAt) return it;
    const left = it.clock?.left ?? (it.minutes ?? CARDIO_MINUTES) * 60;
    return { ...it, clock: { left, endAt: now + left * 1000 } };
  });

/** Pause the clock: what is left is kept for carrying on. */
export const pauseClock = (state: SessionState, now: number): SessionState =>
  patchItem(state, (it) =>
    isCardio(it) && it.clock?.endAt ? { ...it, clock: { left: Math.max(0, Math.ceil((it.clock.endAt - now) / 1000)), endAt: null } } : it,
  );

/** The clock ran out: the block is done, all its minutes in. */
export const finishClock = (state: SessionState): SessionState =>
  patchItem(state, (it) =>
    isCardio(it) && !it.ran ? { ...it, clock: undefined, ran: (it.minutes ?? CARDIO_MINUTES) * 60 } : it,
  );

/** Save one warm-up/stretch side independently, including a deliberate skip. */
export const resolveRoutineStep = (state: SessionState, step: number, status: "done" | "skipped"): SessionState =>
  patchItem(state, (it) => {
    if (!isMobility(it)) return it;
    const routine = mobilityById(it.exerciseId);
    if (!routine) return it;
    const indices = routine.moves.flatMap((move, index) => move.perSide ? [index, index] : [index]);
    if (!Number.isInteger(step) || step < 0 || step >= indices.length) return it;
    const routineSteps = indices.map((index, i) => i === step ? status : it.routineSteps?.[i] ?? (it.moves?.[index] ? "done" : null));
    const moves = routine.moves.map((_, index) => indices.every((pose, i) => pose !== index || routineSteps[i] === "done"));
    return { ...it, routineSteps, moves };
  });

/**
 * Finish the routine on screen and move on. It counts as done however much
 * of it you held: stretching is not scored, and a move left out is still a
 * routine done. The moves you did stay recorded as they were.
 */
export const finishRoutine = (state: SessionState): SessionState =>
  completeExercise(markRoutineFinished(state));

/**
 * The routine's last move is done: the routine counts as done right there,
 * on its card, whatever was skipped on the way — without moving the workout
 * on. You swipe on when you are ready.
 */
export const markRoutineFinished = (state: SessionState): SessionState => {
  const item = state.active?.items[state.active.cursor];
  if (!item || !isMobility(item) || item.finished) return state;
  return patchItem(state, (it) => ({ ...it, finished: true }));
};

/**
 * Swap the machine or routine on screen for this session only — the
 * treadmills are all taken. Like a lift's swap, the workout is untouched and
 * offers its usual block next time; changing that for good is Plan's job.
 * A machine swapped in runs its own default length.
 */
export const swapConditioning = (state: SessionState, id: string): SessionState =>
  patchItem(state, (it) => {
    if (isCardio(it)) {
      const machine = cardioById(id);
      return machine ? { ...it, exerciseId: id, ...lengthFields(cardioTarget(state, id)) } : it;
    }
    if (isMobility(it)) {
      const routine = mobilityById(id);
      return routine ? { ...it, exerciseId: id, moves: routine.moves.map(() => false), routineSteps: undefined } : it;
    }
    return it;
  });

/**
 * Change the running cardio's target, for this session only: the plan keeps
 * its own. A score already entered was over the old target, so it goes.
 */
export const setCardioLengthToday = (state: SessionState, length: CardioLength): SessionState =>
  patchItem(state, (it) => (isCardio(it) ? { ...it, ...lengthFields(length) } : it));

/**
 * The machines or routines this block could use today. Every machine, as the
 * Library's Cardio tab and Plan's picker show: the old "removed" list no
 * longer keeps a bike or a stair climber out of a swap. Routines still leave
 * out the ones removed.
 */
export const conditioningPool = (
  state: SessionState,
  item: Item,
): { id: string; name: string }[] =>
  isCardio(item)
    ? (hasMachines(state) ? cardioPool() : AWAY_CARDIO.filter((c) => !state.hiddenConditioning.includes(c.id))).map((c) => ({
        id: c.id,
        name: c.name,
      }))
    : mobilityPool(state.hiddenConditioning).map((m) => ({ id: m.id, name: m.name }));

// ---- mobility routines: their holds ----

/** Keep the module-level edit list in step with the state. */
const syncMobilityEdits = (state: SessionState): SessionState => {
  setMobilityEdits(state.mobilityEdits);
  return state;
};

/**
 * Change a routine's name or holds. One of yours is changed in place; a
 * built-in keeps your changes beside it, so it can be put back as it shipped.
 * A routine always keeps at least one hold.
 */
export const editRoutine = (
  state: SessionState,
  routineId: string,
  patch: MobilityEdit,
): SessionState => {
  if (patch.moves && patch.moves.length === 0) return state;
  if (state.customMobility.some((m) => m.id === routineId)) {
    return syncConditioning({
      ...state,
      customMobility: state.customMobility.map((m) => (m.id === routineId ? { ...m, ...patch } : m)),
    });
  }
  if (!MOBILITY.some((m) => m.id === routineId)) return state;
  return syncMobilityEdits({
    ...state,
    mobilityEdits: {
      ...state.mobilityEdits,
      [routineId]: { ...state.mobilityEdits[routineId], ...patch },
    },
  });
};

/** Change a routine's holds with a function of the current ones. */
const editHolds = (
  state: SessionState,
  routineId: string,
  fn: (moves: MobilityMove[]) => MobilityMove[],
): SessionState => {
  const routine = mobilityById(routineId);
  return routine ? editRoutine(state, routineId, { moves: fn(routine.moves) }) : state;
};

/**
 * Add a hold at the end of a routine: a stretch from the library, with its
 * photo, guide and usual time — or, given a name, one of your own.
 */
export const addHold = (
  state: SessionState,
  routineId: string,
  add: { stretch: string } | { name: string },
  holdId: string = newId("h"),
): SessionState => {
  if ("stretch" in add) {
    const stretch = stretchById(add.stretch);
    if (!stretch) return state;
    return editHolds(state, routineId, (moves) => [...moves, holdOf(stretch, holdId)]);
  }
  const name = add.name.trim();
  if (!name) return state;
  return editHolds(state, routineId, (moves) => [...moves, { id: holdId, name, seconds: 45 }]);
};

/** Take a hold out. The last one stays: a routine with nothing in it is not a routine. */
export const removeHold = (state: SessionState, routineId: string, holdId: string): SessionState =>
  editHolds(state, routineId, (moves) => moves.filter((m) => m.id !== holdId));

/**
 * Change how long a move runs, by one `HOLD_STEP`. Every move is on the
 * clock, one done for reps too: its reps are a pace said beside the clock
 * ("about 6 slow reps"), never a count, so they follow the time and are not
 * set on their own. (Until 18 December 2026 such a move stepped a rep at a
 * time, which changed nothing you could see but the clock.)
 */
export const nudgeHold = (
  state: SessionState,
  routineId: string,
  holdId: string,
  direction: 1 | -1,
): SessionState =>
  editHolds(state, routineId, (moves) =>
    moves.map((m) => {
      if (m.id !== holdId) return m;
      const seconds = Math.max(
        HOLD_RANGE.min,
        Math.min(HOLD_RANGE.max, Math.round(m.seconds / HOLD_STEP) * HOLD_STEP + HOLD_STEP * direction),
      );
      return {
        ...m,
        mine: { ...m.mine, time: true as const },
        seconds,
        // The same pace, for the new time.
        ...(m.reps ? { reps: Math.max(1, Math.round((m.reps * seconds) / m.seconds)) } : {}),
      };
    }),
  );

export const setHoldSides = (
  state: SessionState,
  routineId: string,
  holdId: string,
  perSide: boolean,
): SessionState =>
  editHolds(state, routineId, (moves) =>
    moves.map((m) => {
      if (m.id !== holdId) return m;
      const { perSide: _old, ...rest } = m;
      const mine = { ...m.mine, sides: true as const };
      return perSide ? { ...rest, perSide: true, mine } : { ...rest, mine };
    }),
  );

/** Move a hold to a new place in its routine. */
export const moveHold = (
  state: SessionState,
  routineId: string,
  from: number,
  to: number,
): SessionState => editHolds(state, routineId, (moves) => move(moves, from, to));

/** Whether a built-in routine has been changed from how it shipped. */
export const isRoutineEdited = (state: SessionState, routineId: string): boolean =>
  !!state.mobilityEdits[routineId];

/** Put a built-in routine back as it shipped: its name and its holds. */
export const resetRoutine = (state: SessionState, routineId: string): SessionState => {
  const { [routineId]: _gone, ...mobilityEdits } = state.mobilityEdits;
  return syncMobilityEdits({ ...state, mobilityEdits });
};

/** Which routine of a workout: Daily, the day's warm-up after it, or the stretch it ends on. */
type RoutineEnd = "daily" | "warmup" | "end";

/**
 * A new routine starts as a copy of one you have, so it works from the first
 * tap; change it from there. `fromId` says which; without it, the first
 * routine of that `use`.
 */
export const createRoutine = (
  state: SessionState,
  id: string,
  name: string,
  use: RoutineUse = "end",
  fromId?: string,
): SessionState => {
  const from =
    (fromId ? mobilityById(fromId) : undefined) ??
    mobilityPool(state.hiddenConditioning).find((m) => routineUse(m) === use) ??
    mobilityById(DEFAULT_MOBILITY) ??
    mobilityPool(state.hiddenConditioning)[0];
  const trimmed = name.trim();
  if (!from || !trimmed) return state;
  const goes = fromId ? routineUse(from) : use;
  return addMobility(state, {
    id,
    name: trimmed,
    subtitle: "your routine",
    // What you changed on the one copied is how the copy starts: all its own.
    moves: from.moves.map(({ mine: _mine, ...m }) => ({ ...m })),
    ...(goes === "warmup" ? { use: goes } : {}),
  });
};

/**
 * An earlier state put back whole, for Undo after a routine or one of its
 * moves was removed: the routines are mirrored outside the state (see
 * `syncConditioning`), so the mirror is put back with it.
 */
export const putBack = (before: SessionState): SessionState => syncConditioning(syncMobilityEdits(before));

// ---- the conditioning catalogue ----

/**
 * Whether a machine or routine is one of yours rather than built in.
 * A built-in is hidden on removal; one of yours is genuinely deleted.
 */
export const isCustomConditioning = (state: SessionState, id: string): boolean =>
  state.customCardio.some((c) => c.id === id) ||
  state.customMobility.some((m) => m.id === id);

/**
 * Whether a machine or routine can be removed.
 *
 * The last one of its kind stays: a cardio block with an empty pool would
 * have nothing to prescribe. Same rule the lifting catalogue applies to the
 * last exercise of a movement type.
 */
export const canRemoveConditioning = (state: SessionState, id: string): boolean => {
  if (cardioById(id) && !mobilityById(id)) {
    return cardioPool(state.hiddenConditioning).length > 1;
  }
  if (mobilityById(id)) {
    return mobilityPool(state.hiddenConditioning).length > 1;
  }
  return false;
};

/** Keep the module-level lookup lists in step with the state. */
const syncConditioning = (state: SessionState): SessionState => {
  setCustomConditioning(state.customCardio, state.customMobility);
  return state;
};

/** Add a cardio machine to the pool. It is offered by both cardio blocks. */
export const addCardio = (
  state: SessionState,
  cardio: CardioExercise,
): SessionState =>
  syncConditioning({ ...state, customCardio: [...state.customCardio, cardio] });

/** Add a mobility routine to the pool. */
const addMobility = (
  state: SessionState,
  routine: MobilityRoutine,
): SessionState =>
  syncConditioning({
    ...state,
    customMobility: [...state.customMobility, routine],
  });

/**
 * Remove a machine or routine. Any workout using it falls back to the
 * default — see `cardioPlan` and `mobilityPlan` — but keeps pointing at it,
 * so restoring it puts it back where it was. A built-in is hidden rather than
 * deleted, so its distance records survive too. Refused if it would empty a
 * pool.
 */
export const removeConditioning = (state: SessionState, id: string): SessionState => {
  if (!canRemoveConditioning(state, id)) return state;
  const mine = isCustomConditioning(state, id);
  return syncConditioning({
    ...state,
    customCardio: state.customCardio.filter((c) => c.id !== id),
    customMobility: state.customMobility.filter((m) => m.id !== id),
    hiddenConditioning: mine
      ? state.hiddenConditioning
      : [...state.hiddenConditioning, id],
  });
};

/** Put a removed built-in back, records and all. */
export const restoreConditioning = (state: SessionState, id: string): SessionState => ({
  ...state,
  hiddenConditioning: state.hiddenConditioning.filter((h) => h !== id),
});

/** Built-in machines and routines you have removed, so they can be put back. */
export const hiddenConditioningList = (
  state: SessionState,
): { id: string; name: string; kind: "cardio" | "mobility" }[] => [
  ...hiddenCardio(state.hiddenConditioning).map((c) => ({
    id: c.id,
    name: c.name,
    kind: "cardio" as const,
  })),
  ...hiddenMobility(state.hiddenConditioning).map((m) => ({
    id: m.id,
    name: m.name,
    kind: "mobility" as const,
  })),
];

// ---- the intro ----

/**
 * Whether the intro should open by itself: never finished or skipped, and
 * nothing trained yet. A phone with training on it belongs to someone who
 * already knows their way round — from before the intro, or a backup put
 * back — so it waits behind Plan's ? instead.
 */
/**
 * The answers a plan is made from: where you usually train (null for a gym,
 * else what home has), how long a visit is, what to go easy on, and a shape
 * of your own if you would rather not have the one your time gets.
 */
export type Answers = {
  home: Kit | null;
  time: Time;
  easy: Easy[];
  shape?: Shape;
  /** For starting weights only; see `SessionState.lifter`. */
  lifter?: Lifter;
};

/**
 * The shape a set of answers gets: Push, Pull, Legs for everyone, unless a
 * shape is asked for. Klay is opinionated so nobody has to set anything up;
 * another shape is a workout of another kind, added in Plan.
 */
export const shapeFor = (answers: Answers): Shape => answers.shape ?? "ppl";

/**
 * The plan for a set of answers: the shape your time gets, each slot filled
 * from what your usual place has and nothing you ruled out. A slot with
 * nothing to fill it is left out, and a workout left with nothing goes too.
 */
export const makePlan = (state: SessionState, answers: Answers): Workout[] =>
  shapePlan(state, SHAPES[shapeFor(answers)], answers.home ?? GYM, avoidFor(answers.easy));

/** A shape's workouts filled for a kit, minus what is ruled out: see `makePlan`. */
const shapePlan = (state: SessionState, shape: Workout[], kit: Kit, avoid: string[]): Workout[] => {
  const blank: SessionState = { ...state, workouts: shape, choices: {}, avoid };
  return shape.flatMap((w) => {
    // The template's slots, then extras to top it up where the place falls
    // short; only as many extras as the slots left empty.
    const extras = (EXTRAS[w.id] ?? []).map((pattern, i) => ({
      id: `extra_${i}`,
      slot: PATTERN_LABEL[pattern],
      pattern,
      options: [] as string[],
      scheme: defaultScheme(pattern),
    }));
    const all = { ...w, exercises: [...w.exercises, ...extras] };
    const filled = fillWorkout({ ...blank, workouts: [all] }, all, kit, {}, avoid);
    const own = w.exercises.flatMap((e) => (filled[e.id] ? [settle(e, filled[e.id]!)] : []));
    const more = extras
      .flatMap((e) => (filled[e.id] ? [settle(e, filled[e.id]!)] : []))
      .slice(0, w.exercises.length - own.length);
    const exercises = [...own, ...more];
    return exercises.length > 0 ? [{ ...w, exercises }] : [];
  });
};

/**
 * A slot holding the exercise it was filled with. One filled from a nearer
 * kind — a row where the bar to pull down on is missing — becomes a slot of
 * that kind, so Plan, swaps and Today all agree on what it is.
 */
const settle = (entry: Entry, id: string): Entry => {
  const ex = byId(id)!;
  if (isPattern(ex, entry.pattern)) return { ...entry, options: [id] };
  const pattern = ex.patterns[0];
  return { ...entry, slot: PATTERN_LABEL[pattern], pattern, options: [id] };
};

/** Start training on the plan these answers make. */
export const applyPlan = (
  state: SessionState,
  answers: Answers,
  now = Date.now(),
): SessionState => {
  const workouts = makePlan(state, answers).map(startSmall);
  if (workouts.length === 0) return state;
  const used = new Set(workouts.flatMap((w) => w.exercises.flatMap((e) => e.options)));
  return {
    ...state,
    workouts,
    nextWorkout: workouts[0].id,
    workoutQueue: undefined,
    postponed: undefined,
    removedWorkouts: [],
    choices: {},
    // What the plan uses is in your catalogue, so Plan shows it as yours.
    hidden: state.hidden.filter((id) => !used.has(id)),
    loops: setLoopKit(state, loopInUse(state), answers.home ?? undefined).loops,
    avoid: avoidFor(answers.easy),
    lifter: answers.lifter,
    onboarded: now,
    growth: { since: now, steps: { lift: 0, cardio: 0, stretch: 0 }, added: [] },
  };
};

/**
 * A starting workout as a new plan has it: its first three lifts, easy
 * cardio to open and nothing to close on. The rest comes with growth.
 */
const startSmall = (workout: Workout): Workout => {
  const keep = START_SLOTS[workout.id];
  if (!keep) return workout;
  return {
    ...workout,
    exercises: workout.exercises.filter((e) => keep.includes(e.id)),
    cardio: { ...workout.cardio, close: null },
  };
};

// ---- growth ----

const DAY_MS = 24 * 60 * 60 * 1000;

/** What Klay says out loud: see `SessionState.sound`. */
export type Sound = "voice" | "chimes" | "off";

export const soundOf = (state: SessionState): Sound => state.sound ?? "voice";

export const setSound = (state: SessionState, sound: Sound): SessionState =>
  sound === "off" ? { ...state, sound } : { ...state, sound, soundOn: sound };

/** Whether a routine card shows its move's picture. */
export const picturesShown = (state: SessionState): boolean => state.pictures !== "hidden";

export const setPicturesShown = (state: SessionState, shown: boolean): SessionState => {
  const { pictures: _old, ...rest } = state;
  return shown ? rest : { ...rest, pictures: "hidden" };
};

/** Past this, a workout was left open, not trained for: its minutes are not said. */
const LONGEST_MINUTES = 240;

/** Longer than this with nothing touched is time away, not training: longer than any rest or run. */
const AWAY = 30 * 60000;

/**
 * Note that the workout was touched just now, and count a long gap before it
 * as time away. A workout left open over lunch said "65 min" on its Done
 * screen (found 17 December 2026): how long it took is the time at it.
 * Called on every change while a workout is open; within half a minute of
 * the last note it changes nothing.
 */
export const touched = (state: SessionState, now: number): SessionState => {
  const active = state.active;
  if (!active) return state;
  // The clock starts with the first thing logged, and what was away before it is not its business.
  if (active.beganAt === undefined) {
    const first = active.items.find(logged);
    if (first) {
      const ran = isCardio(first) ? (first.seconds ?? (first.ran ? (first.minutes ?? CARDIO_MINUTES) * 60 : 0)) : 0;
      return { ...state, active: { ...active, beganAt: Math.max(active.startedAt, now - ran * 1000), touchedAt: now, idle: 0 } };
    }
  }
  const gap = now - (active.touchedAt ?? active.startedAt);
  if (gap < 30000) return state;
  return { ...state, active: { ...active, touchedAt: now, ...(gap > AWAY ? { idle: (active.idle ?? 0) + gap } : {}) } };
};

/** Whether anything has been logged on a card: a set, a result, a move. */
const logged = (it: Item): boolean =>
  isCardio(it)
    ? cardioDone(it)
    : isMobility(it)
      ? !!it.finished || !!it.moves?.some(Boolean) || !!it.routineSteps?.some((x) => x !== null && x !== undefined)
      : it.logged.some((r) => r !== null);

/**
 * How long the workout under way has taken, in minutes, not rounded: from
 * the first thing logged (`beganAt`; before anything is, from Start), with
 * time away left out. Null for one left open for hours.
 */
export const trainedMinutes = (state: SessionState, now: number = Date.now()): number | null => {
  const active = state.active;
  if (!active) return null;
  const from = active.beganAt ?? active.startedAt;
  const tail = now - (active.touchedAt ?? from);
  const away = (active.idle ?? 0) + (active.touchedAt !== undefined && tail > AWAY ? tail : 0);
  const minutes = (now - from - away) / 60000;
  return minutes > LONGEST_MINUTES ? null : Math.max(0, minutes);
};

/** What the app's own sum counts for what has been done so far, in minutes: the sets in, the cardio and routines done. */
const estimateDone = (state: SessionState): number =>
  (state.active?.items ?? []).reduce((n, it, i) => {
    if (isCardio(it)) return n + (cardioDone(it) ? (it.minutes ?? CARDIO_MINUTES) : 0);
    if (isMobility(it)) {
      const routine = mobilityById(it.exerciseId);
      return n + (routine && cardMark(state, i) === "done" ? routineMinutes(routine) : 0);
    }
    return n + it.logged.filter((r) => r !== null).length * SET_MINUTES;
  }, 0);

/** Under this much counted, a session says too little about your pace to go by. */
const PACE_FROM = 10;
/** A pace is kept within these: one odd day never halves what Today says, nor adds more than half again (23 December 2026; the most was 2.5, and a workout left open made 50 minutes read as 130). */
const PACE = { least: 0.6, most: 1.5 } as const;

/**
 * How you take this workout against the app's sum: the last time you did
 * it, how long it really took over what the sum counted for what you did
 * that day. 1 until you have done it once. Because it is a rate and not a
 * number of minutes, a workout changed since (an exercise taken out,
 * swapped, a set added) is still said right: the sum is made again from
 * what is in it now, and taken at your pace.
 */
export const workoutPace = (state: SessionState, workoutId: string): number => {
  const last = state.log.findLast((l) => l.workoutId === workoutId && l.minutes !== undefined && (l.estimate ?? 0) >= PACE_FROM);
  if (!last) return 1;
  return Math.min(PACE.most, Math.max(PACE.least, last.minutes! / last.estimate!));
};

/** How long this workout took the last time it was finished, in whole minutes; undefined until it has been, or for one too short to go by. Today says it as "Last time 52 min". */
export const lastMinutes = (state: SessionState, workoutId: string): number | undefined => {
  const last = state.log.findLast((l) => l.workoutId === workoutId && l.minutes !== undefined && (l.estimate ?? 0) >= PACE_FROM);
  return last ? Math.max(1, Math.round(last.minutes!)) : undefined;
};

/**
 * The session in three numbers, for the moment after Finish: how long, how
 * many sets went in, and how many lifts go up next time. Read before it is
 * committed; minutes are left out for a workout left open for hours.
 */
export const sessionNumbers = (
  state: SessionState,
  now: number = Date.now(),
): { minutes: number | null; sets: number; up: number } => {
  const active = state.active;
  if (!active) return { minutes: null, sets: 0, up: 0 };
  const took = trainedMinutes(state, now);
  const sets = active.items
    .filter(isLift)
    .reduce(
      (n, it) => n + it.logged.filter((r) => r !== null && r > 0).length,
      0,
    );
  return { minutes: took === null ? null : Math.max(1, Math.round(took)), sets, up: goingUp(state).length };
};

/** Workouts finished since Monday began, this one included once it is in. */
export const workoutsThisWeek = (state: SessionState, now: number = Date.now()): number => {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return state.log.filter((l) => l.finishedAt >= monday.getTime()).length;
};

/**
 * The workout finished today, if one was and none is under way: Today then
 * says so, and the next one reads as next time rather than now.
 */
export const trainedToday = (state: SessionState, now: number = Date.now()): SessionLog | null => {
  if (state.active) return null;
  const last = state.log.at(-1);
  return last && new Date(last.finishedAt).toDateString() === new Date(now).toDateString() ? last : null;
};

/** The workout's mute: off, or back to what it was. */
export const toggleMute = (state: SessionState): SessionState =>
  soundOf(state) === "off" ? setSound(state, state.soundOn ?? "voice") : { ...state, sound: "off", soundOn: soundOf(state) as Exclude<Sound, "off"> };

// ---- easy weeks ----

/**
 * A week to recover, for someone who has earned one: the same workouts at
 * about 60% of the weights and a set fewer, offered on Today and only taken
 * with a yes. Nothing in it moves a record, so the week after, every lift
 * is where you left it.
 *
 * Offered only after twelve weeks of training hard and steadily, both:
 * - twelve weeks since the last one began (or since you started);
 * - and every one of those twelve weeks with real workouts on at least
 *   `EASY_WEEK_DAYS` days, a real one being at least `HARD_LIFTS` lifts
 *   with every set done (see `trainedHard`): not a couple of exercises
 *   logged, not an easy day. Once or twice a week needs no week off.
 *
 * (Until 27 December 2026 it was three dozen workouts in the twelve weeks
 * and two or more in ten of them.)
 *
 * (Until 19 December 2026 it counted any finished workout, however short,
 * and counted them from the start, so three dozen scattered over a year, or
 * done in six weeks and then dropped, were offered a rest they had no need of.)
 */
const EASY_EVERY_DAYS = 84;
const EASY_STEADY_WEEKS = 12;
const EASY_WEEK_DAYS = 4;
const HARD_LIFTS = 3;
const EASY_DAYS = 7;
const EASY_ASK_AGAIN_DAYS = 21;
const EASY_WEIGHT = 0.6;

/** Where the count to the next easy week starts: the end of the last, or your start. */
const easyBase = (state: SessionState): number | undefined => {
  const from = state.recovery?.from;
  return from !== undefined ? from + EASY_DAYS * DAY_MS : (state.onboarded ?? state.log[0]?.startedAt);
};

/** The easy week you are in, as its day — 1 to 7 — or null. */
export const easyWeek = (state: SessionState, now = Date.now()): { day: number } | null => {
  const from = state.recovery?.from;
  if (from === undefined || now < from || now - from >= EASY_DAYS * DAY_MS) return null;
  return { day: Math.floor((now - from) / DAY_MS) + 1 };
};

/**
 * A lift in an easy week: about 60% of the weight and a set fewer. Seconds
 * held and assistance stay as they are; the reps are the same.
 */
const easyLoad = (state: SessionState, ex: Exercise, entry: Entry, weight: number): { weight: number; sets: number } => {
  const sets = Math.max(SETS_RANGE.min, setsFor(entry) - 1);
  const loaded = !ex.holds && !ex.assistable && !entry.derive && weight > 0;
  const step = ex.increment || 2.5;
  return { weight: loaded ? weightHere(state, ex, Math.max(step, roundTo(weight * EASY_WEIGHT, step))) : weight, sets };
};

/** Whether Today should offer an easy week. */
export const easyWeekOffer = (state: SessionState, now = Date.now()): boolean => {
  if (state.active || easyWeek(state, now)) return false;
  const base = easyBase(state);
  if (base === undefined || now - base < EASY_EVERY_DAYS * DAY_MS) return false;
  if (now < (state.recovery?.askAfter ?? 0)) return false;
  // The last twelve weeks, and nothing from before the last easy week.
  const since = Math.max(base, now - EASY_EVERY_DAYS * DAY_MS);
  const hard = state.log.filter((l) => l.finishedAt > since && l.finishedAt <= now && trainedHard(l));
  // Week by week back from today: enough days trained in every one.
  const weeks = new Map<number, Set<number>>();
  for (const l of hard) {
    const week = Math.floor((now - l.finishedAt) / (7 * DAY_MS));
    weeks.set(week, (weeks.get(week) ?? new Set<number>()).add(Math.floor(l.finishedAt / DAY_MS)));
  }
  return [...weeks.values()].filter((days) => days.size >= EASY_WEEK_DAYS).length >= EASY_STEADY_WEEKS;
};

/** A real workout: not an easy one, and at least a few lifts with every set done. */
const trainedHard = (log: SessionLog): boolean =>
  !log.easy &&
  log.entries.filter((e) => e.kind === "lift" && e.outcome !== "skipped" && e.reps.length > 0 && e.reps.every((r) => r !== null)).length >= HARD_LIFTS;

/** Yes: the week starts today. */
export const startEasyWeek = (state: SessionState, now = Date.now()): SessionState =>
  state.active ? state : { ...state, recovery: { from: now } };

/** Not now: ask again in three weeks. */
export const declineEasyWeek = (state: SessionState, now = Date.now()): SessionState => ({
  ...state,
  recovery: { ...state.recovery, askAfter: now + EASY_ASK_AGAIN_DAYS * DAY_MS },
});

/** Back to full weights before the week is out; the count to the next starts now. */
export const endEasyWeek = (state: SessionState, now = Date.now()): SessionState =>
  easyWeek(state, now) && !state.active ? { ...state, recovery: { from: now - EASY_DAYS * DAY_MS } } : state;

/**
 * Forget your weight, sex and push-ups, keeping how much you have lifted: guesses for
 * lifts you have not done fall back to the light, unsaid ones.
 */
export const forgetBody = (state: SessionState): SessionState =>
  state.lifter ? { ...state, lifter: { experience: state.lifter.experience } } : state;

/** The first-launch questions: only on a phone that has never trained. */
export const wantsOnboarding = (state: SessionState): boolean =>
  !state.onboarded && wantsIntro(state);

export const wantsIntro = (state: SessionState): boolean =>
  !state.introSeen &&
  !state.active &&
  state.log.length === 0 &&
  Object.keys(state.history).length === 0;

/** Whether a first-time tip has been shown already. */
export const seenTip = (state: SessionState, id: string): boolean => !!state.tipsSeen?.includes(id);

/** A first-time tip shown: it won't show again. */
export const seeTip = (state: SessionState, id: string): SessionState =>
  seenTip(state, id) ? state : { ...state, tipsSeen: [...(state.tipsSeen ?? []), id] };

/** The intro finished or skipped: it doesn't open by itself again. */
export const seeIntro = (state: SessionState, now = Date.now()): SessionState =>
  state.introSeen ? state : { ...state, introSeen: now };

// ---- context ----

type SessionContextValue = {
  state: SessionState;
  setState: React.Dispatch<React.SetStateAction<SessionState>>;
};

/**
 * Put what the copy changed onto the plan as it is now: only the parts the
 * editor touched, so anything that changed elsewhere meanwhile is kept.
 */
export const mergeDraft = (base: SessionState, current: SessionState, draft: SessionState): SessionState => {
  const changed: Partial<SessionState> = {};
  const keys = new Set([...Object.keys(base), ...Object.keys(draft)]) as Set<keyof SessionState>;
  for (const key of keys) {
    if (draft[key] !== base[key]) (changed as Record<string, unknown>)[key] = draft[key];
  }
  return { ...current, ...changed };
};

export const SessionContext = createContext<SessionContextValue | null>(null);

export const useSession = (): SessionContextValue => {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
};
