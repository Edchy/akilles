import { libraryLifts } from "@/data/library-expansion";
/**
 * Saving your training to the device.
 *
 * The whole state is one small JSON object — a year of training is a few
 * kilobytes — so there is nothing to diff and nothing to migrate between
 * screens. We write the lot on every change and read it back once on launch.
 *
 * The workout in progress is saved too, but is only resumed until the end of the
 * day it was started. Reopening the app mid-session should put you back where
 * you were; reopening it on Thursday closes out Tuesday's workout instead.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  CARDIO_DEFAULT,
  DAILY as DAILY_ROUTINE,
  QUICK_DAILY,
  DEFAULT_MOBILITY,
  EVERYDAY_WARMUP,
  WARMUP,
  RETIRED_PPLPPL,
  RETIRED_MOBILITY,
  mobilityById,
  setCustomConditioning,
  setMobilityEdits,
  type CardioBlock,
  type CardioEnd,
} from "@/data/conditioning";
import { setCustomChains } from "@/data/chains";
import {
  LEAN,
  MOVEMENT_EXPANSION_IDS,
  PULLUP_STEP_IDS,
  HANDSTAND_IDS,
  PPLPPL_IDS,
  KB_FLOW_IDS,
  GLUTE_IDS,
  PISTOL_IDS,
  SKILL_IDS,
  FLOOR_BACK_IDS,
  FIRST_COMBO_IDS,
  COMBO_MOVE_IDS,
  PREACHER_IDS,
  byId,
  leanHiddenExercises,
  setCustomExercises,
  setExerciseEdits,
  type Exercise,
  type Pattern,
} from "@/data/exercises";
import {
  DEFAULT_SCHEME,
  DEFAULT_WORKOUTS,
  ladderFor,
  type Entry,
  type Scheme,
  type Workout,
} from "@/data/split";
import { OLD_PPL_NAMES, OLD_PPLPPL_DAYS, OLD_PPLPPL_NAME, PLAN_NAME, PLANS, SIDE_OF_HIP } from "@/data/plans";
import { HOLD_MAX, schemeOf, type ExerciseState } from "@/lib/progression";
import {
  CARDIO_SLOTS,
  correctTreadmillTarget,
  foldLoops,
  intoLoops,
  inLoop,
  loopInUse,
  cardioKey,
  courseKey,
  CONDITIONING_ID,
  MOBILITY_SLOT,
  finishWorkout,
  initialState,
  isLift,
  key,
  resetToDefault,
  shelfToPlans,
  advancedIsMyPlan,
  toGymPlanOne,
  gymPlanOneAgain,
  type Item,
  type SessionState,
} from "@/store/session";

/**
 * Whose training is on screen: yours, or test mode's. Test mode is a second,
 * separate save — the real one is neither read nor written while it is on —
 * so you can try things on your own phone without changing what you train.
 */
export type Profile = "real" | "test";

// The real key is the app's old working name. Never rename it: a new key
// reads as an empty store, and every saved workout would appear to be gone.
const KEYS: Record<Profile, string> = { real: "achilles/state", test: "achilles/test" };
/** Present, as "test", only while test mode is on — so it survives a restart. */
const MODE_KEY = "achilles/mode";
/**
 * Where a save that could not be read is kept, untouched, before the app
 * starts afresh and writes over it: `achilles/kept/<profile>/<when>`. Nothing
 * reads these back by itself; they are there so training is never lost to a
 * save the app could not understand.
 */
const KEPT = "achilles/kept";

/**
 * Running from the Mac (a development bundle served by Metro), rather than
 * the version published to the phone. Expo Go keeps one store per project,
 * so both see the same saves: from the Mac the app is always in test mode,
 * and the real training is read — for "A copy of my training" — but never
 * written. Your gym training can only ever be changed by the published app.
 */
export const FROM_MAC = typeof __DEV__ !== "undefined" && !!__DEV__;

/**
 * Saves this version found written by a newer one. Nothing is written to
 * them, ever: an older version that started afresh over a newer save is how
 * training was lost once (16 November 2026).
 */
const locked = new Set<Profile>();
/** Whether a save is from a newer version, and so left alone. */
export const isLocked = (profile: Profile): boolean => locked.has(profile);
/** Test mode started afresh on purpose: its old save may now be written over. */
export const unlock = (profile: Profile): void => {
  locked.delete(profile);
};

/**
 * One copy of the real training a day, as it was before that day's first
 * change: `achilles/daily/<yyyy-mm-dd>`, the last two weeks of them. Settings
 * › Backup lists them, to put one back.
 */
const DAILY = "achilles/daily";
const KEEP_DAYS = 14;
const dayOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** The day a copy was last made, so the check costs nothing after the first save. */
let copiedOn: string | null = null;

const copyToday = async (): Promise<void> => {
  const today = dayOf(new Date());
  if (copiedOn === today) return;
  copiedOn = today;
  const key = `${DAILY}/${today}`;
  if ((await AsyncStorage.getItem(key)) !== null) return;
  const raw = await AsyncStorage.getItem(KEYS.real);
  if (!raw) return;
  await AsyncStorage.setItem(key, raw);
  const days = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(`${DAILY}/`)).sort();
  const old = days.slice(0, Math.max(0, days.length - KEEP_DAYS));
  if (old.length) await AsyncStorage.multiRemove(old);
};

export type DailyCopy = { day: string; state: SessionState; workouts: number };

/** The daily copies that can still be read, newest first. */
export const dailyCopies = async (): Promise<DailyCopy[]> => {
  try {
    const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(`${DAILY}/`)).sort().reverse();
    const copies: DailyCopy[] = [];
    for (const key of keys) {
      const raw = await AsyncStorage.getItem(key);
      const state = raw ? fromSaved(raw) : "invalid";
      if (typeof state === "string") continue;
      copies.push({ day: key.slice(DAILY.length + 1), state, workouts: state.log?.length ?? 0 });
    }
    return copies;
  } catch {
    return [];
  }
};

/** What is there now, set aside before a copy is put back over it. */
export const keepAside = async (state: SessionState): Promise<void> => {
  try {
    await AsyncStorage.setItem(`${KEPT}/real/${Date.now()}`, toSaved(state));
  } catch {
    // Worst case, today's daily copy still holds the morning's training.
  }
};

/**
 * Bumped whenever the saved shape changes in a way older blobs cannot satisfy.
 * A blob from a newer version than we understand is not read, and is kept
 * aside before anything is written over it (see `KEPT`), so downgrading the
 * app does not destroy training history.
 *
 * 2 — added cardio records and the conditioning catalogue. A version-1 blob
 *     is migrated rather than dropped: everything it holds is still valid, it
 *     simply has no conditioning yet.
 * 3 — exercise records carry timestamps, so weights can be eased back after a
 *     layoff. A record without them is simply never decayed, so older blobs
 *     migrate cleanly and start their clocks at the next session.
 * 4 — workouts moved into the saved state so they can be added, removed and
 *     reordered, and "next" became a workout id instead of a position. An
 *     older blob gets the built-in five, with next taken from its old
 *     position — the built-ins keep their ids, so choices still line up.
 * 5 — the starting program changed to push/pull/legs/push/pull, and existing
 *     workouts are replaced by it: a deliberate one-time wipe. Exercise
 *     choices for the old workouts go with them; the new program's exercises
 *     are put back in the catalogue if they had been removed. Training history
 *     is untouched — it is kept per exercise, not per workout.
 * 6 — removed built-in workouts are kept on a Removed list so they can be put
 *     back. Any built-in already missing — deleted before the list existed —
 *     is placed on it at its default position.
 * 7 — the exercise catalogue starts from a new default pool, and the rest is
 *     a library to add from rather than a "Removed" list. The catalogue is
 *     reset to that pool — plus anything a workout uses — since nothing had
 *     been curated by hand yet. Exercise edits (name, weight step) are new.
 * 8 — the default pool gained an alternative for every slot that had none
 *     (squat, hinge, single leg, chest fly); those are added to the
 *     catalogue. Nothing is removed.
 * 9 — every slot climbs 6 → 8 → 10 → 12, and abs are two sets. A lift's
 *     records on its old ranges are folded into one on the new range — see
 *     `toEvenRanges` — so no weight goes back to a guess.
 * 10 — cardio and mobility belong to each workout, instead of one choice
 *     shared by all, and the five built-in routines are replaced by one,
 *     the everyday stretch, whose routines can be edited. The shared
 *     machines and distances are written into every workout — see
 *     `toWorkoutConditioning`.
 * 11 — 59 more built-in exercises, so the lifts found in any gym are there.
 *     The most common join the catalogue; the rest go to the library, as on
 *     a fresh install — see `ADDED_IN_11`. Nothing already there moves.
 * 12 — bodyweight movements you cannot load progress by holding instead:
 *     their number is seconds held at the hardest point of a rep, not kg.
 *     Kilograms already earned on them become seconds — see `toHolds`.
 * 13 — triceps, biceps, shoulders, calves and core climb 10 → 12 → 14 in any
 *     slot. Their weights are kept and their ladders start again at 10 —
 *     see `toHighReps`.
 * 14 — the bodyweight squat and split squat, for training away from a gym,
 *     start in the library — see `ADDED_IN_14`.
 * 15 — the pike push-up and the kettlebell and floor lifts for training at
 *     home start in the library too — see `ADDED_IN_15`.
 */
// 16: explicit cardio record modes, shared targets and shared cardio notes.
// 17: correct treadmill time-trial targets to 1 km, including resumed sessions.
// 18: add hollow hold to the optional exercise library.
// 19: restore warm-up and cool-down defaults omitted by the first Bodyweight template.
// 22: every 6–12 slot climbs 6–10; lifts with a range of their own keep to it; the PPLPPL
//     plan's lifts start in the library — see `toShorterRange` and `PPLPPL_IDS`.
// 23: plans: Push, pull, legs, PPLPPL and any you add, each with its own workouts —
//     see `intoLoops`. Saves from 23 on keep their plans as they are.
// 24: the handstand and its steps start in the library — see `HANDSTAND_IDS`.
// 25: the first lift of each PPLPPL day is three sets, like the rest, not four —
//     see `toThreeSets`.
// 26: PPLPPL becomes Push, pull, legs, advanced: three days, not six — see `toAdvanced`.
// 27: Kettlebell Flow joins the plans, waiting — see `withPlan` — and its
//     one-bell lifts start in the library; on the advanced Legs day they take over from
//     the dumbbell ones — see `toOneBell`.
// 28: every workout opens with Daily after its cardio; the general warm-up is retired
//     for it, and Kettlebell Flow opens on Daily alone — see `toDaily`.
// 29: the easy plan opens on Quick daily, not the whole of Daily — see `toQuickDaily`.
// 30: strength notes are shared everywhere; retain notes from an open session.
// 31: Glutes at home joins the plans, waiting — see `withPlan`.
// 32: four glute lifts for home start in the library, and Glutes at home,
//     still waiting, gains the side-lying leg raise — see `withSideOfHip`.
// 33: the pistol squat and its steps start in the library, and the advanced
//     plan's Legs gains the pistol and its Push opens on lateral raises — see
//     `toPistolAndRaises`.
// 34: the push-pull-legs plans are called PPL and PPL advanced, unless you
//     named them yourself.
// 35: the L-sit, the bridge and their levels start in the library — see `SKILL_IDS`.
// 36: the superman, the back from the floor, starts in the library — see `FLOOR_BACK_IDS`.
// 37: a step the plan took by itself is kept, and no longer said: `growth.grew` is gone.
// 38: gym lists put away on the shelf become plans of their own (see `shelfToPlans`).
// 39: the first combo, the shoulder triple, starts in the library — see `FIRST_COMBO_IDS`.
// 40: the one-arm dumbbell preacher curl starts in the library — see `PREACHER_IDS`.
// 41: the shoulder triple's front raise and reverse fly are lifts of their own, in the library — see `COMBO_MOVE_IDS`.
// 42: keep the biceps triple in the library until explicitly added.
// 44: a phone training on PPL advanced has it as Gym Plan One — see `advancedIsMyPlan`.
const VERSION = 44;

/**
 * Version 14: lifts for training away from a gym. They start in the library
 * on every phone, as on a fresh install; Klay reaches for them away from the
 * gym whether or not they are in your catalogue.
 */
const ADDED_IN_14: string[] = ["bw_squat", "bw_split_squat"];

/** Version 15: more of the same, as version 14. */
const ADDED_IN_15: string[] = [
  "pike_push_up",
  "kb_row",
  "kb_rdl",
  "kb_curl",
  "db_floor_press",
  "kb_floor_press",
  "db_pullover",
];

/**
 * Version 11: the built-ins added in this version.
 *
 * `hidden` lists what was hidden when the save was written, so a lift that did
 * not exist then is in nobody's `hidden` — without this, every one of them
 * would land in every existing catalogue. Those in `LEAN` are meant to; the
 * rest are hidden, so they start in the library just as they would on a fresh
 * install. Frozen: a built-in added later needs a version of its own.
 */
const ADDED_IN_11: string[] = [
  // Push
  "push_up", "decline_bench", "close_grip_bench", "smith_bench", "smith_incline_press",
  "incline_machine_press", "pec_deck", "db_fly", "incline_db_fly", "arnold_press",
  "smith_shoulder_press", "cable_lateral_raise", "machine_lateral_raise", "front_raise",
  "upright_row", "cable_rear_delt_fly", "db_shrug", "bb_shrug",
  "rope_pushdown", "cable_overhead_ext", "seated_dip", "bench_dip",
  // Pull
  "close_grip_pulldown", "machine_pulldown", "straight_arm_pulldown", "tbar_row",
  "inverted_row", "preacher_curl", "ez_bar_curl", "incline_db_curl", "concentration_curl",
  "machine_curl", "cable_hammer_curl", "reverse_curl",
  // Legs
  "smith_squat", "sumo_deadlift", "trap_bar_deadlift", "glute_bridge", "cable_pull_through",
  "single_leg_rdl", "reverse_lunge", "split_squat", "seated_leg_curl", "hip_abduction",
  "hip_adduction", "cable_kickback", "single_leg_calf_raise", "med_ball_slam",
  // Core
  "crunch", "machine_crunch", "decline_situp", "ab_wheel", "lying_leg_raise",
  "captains_chair", "russian_twist", "side_plank", "pallof_press", "woodchop",
];

/** What actually goes to disk. Older blobs carry a cycle position, not an id. */
type Saved = {
  version: number;
  state: SessionState & { cycleIndex?: number; courses?: Record<string, number>; goals?: unknown };
};

/**
 * Whether a session started at `startedAt` is still today's.
 *
 * Calendar day in the phone's own timezone, not twenty-four hours: a workout
 * begun at 9pm is stale by the next morning, not by the next evening. A clock
 * that has moved backwards — a timezone change, a manual correction — reads as
 * a different day and closes the session out, which is the safe direction to err.
 */
const isToday = (startedAt: number | undefined): boolean => {
  // A session saved before sessions carried a timestamp has no day to compare
  // against, so it is treated as stale.
  if (typeof startedAt !== "number") return false;
  const then = new Date(startedAt);
  const now = new Date();
  return (
    then.getFullYear() === now.getFullYear() &&
    then.getMonth() === now.getMonth() &&
    then.getDate() === now.getDate()
  );
};

const DAY = 24 * 60 * 60 * 1000;

/**
 * Version 9: every slot onto 6–12, and each lift's records onto that range.
 *
 * A lift trained on two ranges — heavy bench on Push A, lighter on Push B —
 * becomes one record. It takes the heavier weight, at the rung nearest the
 * reps it was on: 6 → 8 → 10 → 12 starts at 6, so the heavy day's weight is
 * the one to keep. A range left idle for three weeks or more is passed over,
 * since its weight is no longer the one you lift. Speed work has no range
 * and is left alone.
 */
const toEvenRanges = (state: SessionState): SessionState => {
  const retune = <T extends Entry>(e: T): T => ({
    ...e,
    ...(e.scheme === "speed" || e.derive ? {} : { scheme: DEFAULT_SCHEME }),
    ...(e.pattern === "abs" ? { sets: 2 } : {}),
  });
  const retuneItem = (it: Item): Item =>
    !isLift(it) || it.derive || it.scheme === "speed"
      ? it
      : { ...it, scheme: DEFAULT_SCHEME };

  type Held = { k: string; scheme: Scheme; record: ExerciseState };
  const byExercise = new Map<string, Held[]>();
  for (const [k, record] of Object.entries(state.history)) {
    const scheme = k.slice(k.indexOf(":") + 1) as Scheme;
    if (scheme === "speed") continue;
    byExercise.set(record.exerciseId, [...(byExercise.get(record.exerciseId) ?? []), { k, scheme, record }]);
  }

  const ladder = ladderFor(DEFAULT_SCHEME);
  const target = ({ scheme, record }: Held) => {
    const own = ladderFor(scheme);
    return own[Math.min(record.rung, own.length - 1)];
  };
  const history = { ...state.history };
  for (const [id, held] of byExercise) {
    const times = held.flatMap((h) => (typeof h.record.lastTrainedAt === "number" ? [h.record.lastTrainedAt] : []));
    const newest = times.length > 0 ? Math.max(...times) : undefined;
    const current = held.filter(
      (h) => newest === undefined || (h.record.lastTrainedAt ?? newest) >= newest - 21 * DAY,
    );
    const source = current.reduce((a, b) =>
      b.record.weight > a.record.weight ||
      (b.record.weight === a.record.weight && target(b) > target(a))
        ? b
        : a,
    );
    const rung = Math.max(0, ladder.filter((reps) => reps <= target(source)).length - 1);
    const moved: ExerciseState = { ...source.record, rung };
    const merged: ExerciseState = { ...moved, lastTrainedAt: newest };
    for (const h of held) delete history[h.k];
    history[key(id, DEFAULT_SCHEME)] = merged;
  }

  return {
    ...state,
    workouts: state.workouts.map((w) => ({ ...w, exercises: w.exercises.map(retune) })),
    removedWorkouts: state.removedWorkouts.map((r) => ({
      ...r,
      workout: { ...r.workout, exercises: r.workout.exercises.map(retune) },
    })),
    history,
    active: state.active && {
      ...state.active,
      items: state.active.items.map(retuneItem),
    },
  };
};

/**
 * Version 10: cardio and mobility move into each workout.
 *
 * Before, one machine opened every session, one finished it, and each timed
 * machine ran one distance everywhere. Those carry into every workout, so
 * nothing about the cardio changes. The old built-in routines are retired
 * for the everyday stretch; a routine of your own that you had picked is
 * kept, on every workout. A session in progress on a retired routine is
 * dealt the everyday stretch instead.
 */
const toWorkoutConditioning = (
  state: SessionState & { courses?: Record<string, number> },
): SessionState => {
  const { courses = {}, ...rest } = state;
  const legacy = (slot: string): string | undefined => rest.choices[`${CONDITIONING_ID}/${slot}`];

  const block = (where: CardioEnd): CardioBlock | undefined => {
    const picked = legacy(CARDIO_SLOTS[where]);
    const machine = picked ?? CARDIO_DEFAULT[where];
    const course = courses[machine];
    // Nothing chosen and nothing changed: the default still says it.
    if (picked === undefined && course === undefined) return undefined;
    return course === undefined ? { machine } : { machine, course };
  };
  const open = block("open");
  const close = block("close");
  const routine = legacy(MOBILITY_SLOT);
  const mine = routine && rest.customMobility.some((m) => m.id === routine) ? routine : undefined;

  const move = (w: Workout): Workout => ({
    ...w,
    ...(open || close ? { cardio: { ...(open && { open }), ...(close && { close }) } } : {}),
    ...(mine ? { mobility: mine } : {}),
  });

  const everyday = mobilityById(DEFAULT_MOBILITY)!;
  return {
    ...rest,
    workouts: rest.workouts.map(move),
    removedWorkouts: rest.removedWorkouts.map((r) => ({ ...r, workout: move(r.workout) })),
    choices: Object.fromEntries(
      Object.entries(rest.choices).filter(([k]) => !k.startsWith(`${CONDITIONING_ID}/`)),
    ),
    hiddenConditioning: rest.hiddenConditioning.filter((id) => !RETIRED_MOBILITY.includes(id)),
    active: rest.active && {
      ...rest.active,
      items: rest.active.items.map((it) =>
        it.kind === "mobility" && !mobilityById(it.exerciseId)
          ? { ...it, exerciseId: everyday.id, moves: everyday.moves.map(() => false) }
          : it,
      ),
    },
  };
};

/**
 * Version 12: the built-ins that became holds lifts. Frozen, like
 * `ADDED_IN_11`: a lift moved to holds later needs a version of its own.
 */
const HOLDS_IN_12: string[] = [
  "push_up", "inverted_row", "nordic_curl", "bench_dip", "hanging_leg_raise",
  "ab_wheel", "lying_leg_raise", "captains_chair",
];

/**
 * Version 12: kilograms to seconds on every lift that now progresses by
 * holding — those above, and every bodyweight exercise of your own that a
 * machine cannot assist, which is what the Bodyweight choice now makes.
 *
 * A step earned is a step kept: each 2.5 kg became one second, and anything
 * above nothing is at least one, up to `HOLD_MAX`. The log is converted too,
 * so History never reads "2.5 s hold". A weight step set on one of them is
 * dropped — a hold steps a second at a time.
 */
const toHolds = (state: SessionState): SessionState => {
  const mine = (ex: Exercise) =>
    ex.bodyweight && !ex.assistable && !ex.timed && !ex.unloaded && !ex.holds;
  const custom = state.custom.map((ex) =>
    mine(ex)
      ? {
          ...ex,
          holds: true,
          increment: 1,
          ...(ex.startWeight !== undefined ? { startWeight: seconds(ex.startWeight) } : {}),
        }
      : ex,
  );
  const ids = new Set([...HOLDS_IN_12, ...state.custom.filter(mine).map((ex) => ex.id)]);

  const exerciseEdits = Object.fromEntries(
    Object.entries(state.exerciseEdits).map(([id, edit]) => {
      if (!ids.has(id)) return [id, edit];
      const { increment: _step, startWeight, ...rest } = edit;
      return [id, startWeight === undefined ? rest : { ...rest, startWeight: seconds(startWeight) }];
    }),
  );
  const history = Object.fromEntries(
    Object.entries(state.history).map(([k, r]) => [
      k,
      ids.has(r.exerciseId) ? { ...r, weight: seconds(r.weight) } : r,
    ]),
  );
  const item = (it: Item): Item => ({
    ...it,
    ...(ids.has(it.exerciseId) ? { weight: seconds(it.weight) } : {}),
  });

  return {
    ...state,
    custom,
    exerciseEdits,
    history,
    log: state.log.map((s) => ({
      ...s,
      entries: s.entries.map((e) =>
        e.kind === "lift" && ids.has(e.exerciseId) ? { ...e, weight: seconds(e.weight) } : e,
      ),
    })),
    active: state.active && { ...state.active, items: state.active.items.map(item) },
  };
};

/** 2.5 kg a second, at least one if anything was added, never past the longest hold. */
const seconds = (kg: number): number =>
  kg > 0 ? Math.min(HOLD_MAX, Math.max(1, Math.round(kg / 2.5))) : 0;

/**
 * Version 13: a small-muscle lift now climbing 10–14 where it climbed 6–12
 * starts that ladder at its bottom, 10 reps, at the weight it had. Keeping
 * the rung instead would turn a lift on its 10-rep rung into a 14-rep one.
 * Must run after the custom list is registered, so your own lifts count.
 */
const toHighReps = (state: SessionState): SessionState => ({
  ...state,
  history: Object.fromEntries(
    Object.entries(state.history).map(([k, r]) => {
      const scheme = k.split(":")[1] as Scheme;
      const ex = byId(r.exerciseId);
      if (!ex || schemeOf(ex, scheme) === scheme) return [k, r];
      return [k, { ...r, rung: 0, reloading: false }];
    }),
  ),
});

/** Version 22: the range slots climbed before, and what they climb now. */
const OLD_DEFAULT: Scheme = "6-12";
/** Before version 22, only these kept to 10–14 in any slot. Frozen. */
const OLD_HIGH_REPS: Pattern[] = ["triceps", "biceps", "shoulders", "calves", "abs"];

/** The ladder a lift climbed in a slot before version 22. */
const oldLadder = (ex: Exercise, scheme: Scheme): number[] => {
  const ladder = ladderFor(scheme);
  const high = !ex.timed && !ex.unloaded && OLD_HIGH_REPS.includes(ex.patterns[0]);
  return high && !(ladder[0] >= 10 && ladder[ladder.length - 1] <= 14) ? ladderFor("10-14") : ladder;
};

/**
 * Version 22: every slot on 6–12 moves to 6–10, and every lift's records go
 * with it. Lifts given a range of their own — isolation work and swings on
 * 10–14, a deadlift on 4–8 — move onto it in every slot.
 *
 * A record keeps its weight and keeps aiming at the reps it was on, as near
 * as the new ladder has: 8 stays 8, and 12 on 6–12 becomes the new top, 10,
 * so the next clean session adds weight. A leg curl on 10 reps of 6–12 starts
 * 10–14 at 10. Where the old and the new key meet, the more recent record
 * wins. Must run after the custom list is registered, so your own lifts count.
 */
const toShorterRange = (state: SessionState): SessionState => {
  const moved = (scheme: Scheme): Scheme => (scheme === OLD_DEFAULT ? DEFAULT_SCHEME : scheme);
  const retune = <T extends Entry>(e: T): T => (e.scheme === OLD_DEFAULT ? { ...e, scheme: DEFAULT_SCHEME } : e);
  const retuneItem = (it: Item): Item => retune(it);
  const retuneWorkout = (w: Workout): Workout => ({ ...w, exercises: w.exercises.map(retune) });

  const history: SessionState["history"] = {};
  for (const [k, record] of Object.entries(state.history)) {
    const at = k.lastIndexOf(":");
    const scheme = k.slice(at + 1) as Scheme;
    const ex = byId(record.exerciseId);
    if (at < 0 || !ex || ex.seconds || scheme === "speed") {
      history[k] = record;
      continue;
    }
    const next = moved(scheme);
    const before = oldLadder(ex, scheme);
    const after = ladderFor(schemeOf(ex, next));
    const target = before[Math.min(record.rung, before.length - 1)];
    const rung = Math.max(0, after.filter((reps) => reps <= target).length - 1);
    const nextKey = `${k.slice(0, at)}:${next}`;
    const there = history[nextKey];
    if (there && (there.lastTrainedAt ?? 0) >= (record.lastTrainedAt ?? 0)) continue;
    history[nextKey] = { ...record, rung };
  }

  return {
    ...state,
    workouts: state.workouts.map(retuneWorkout),
    removedWorkouts: state.removedWorkouts.map((r) => ({ ...r, workout: retuneWorkout(r.workout) })),
    history,
    active: state.active && { ...state.active, items: state.active.items.map(retuneItem) },
  };
};

/**
 * Why a saved blob could not be read: not ours at all, or written by a newer
 * version of the app than this one understands.
 */
export type Unreadable = "invalid" | "newer";

/**
 * Turn saved text back into state, migrating it from whatever version wrote
 * it. Shared by launch and by restoring a backup file, so both go through
 * exactly the same migrations.
 *
 * Throws nothing: anything that is not a saved blob comes back as the reason.
 */
export const fromSaved = (raw: string): SessionState | Unreadable => {
  let saved: Saved;
  try {
    saved = JSON.parse(raw) as Saved;
  } catch {
    return "invalid";
  }
  if (
    !saved ||
    typeof saved.version !== "number" ||
    !saved.state ||
    typeof saved.state !== "object" ||
    typeof saved.state.history !== "object"
  ) {
    return "invalid";
  }
  // Older versions are read and filled in from `initialState`; a newer one
  // we cannot understand is refused rather than half-interpreted.
  if (saved.version > VERSION) return "newer";

  try {

    // Pre-4 blobs carry a cycle position; the new program starts at the top.
    // Goals left the app on 2026-11-25: their list is dropped, and a workout
    // left open with a goal's step in it carries on without it. The log's
    // goal entries stay, so History still shows them.
    const { cycleIndex: _position, goals: _goals, ...stored } = saved.state;
    const restored: SessionState = { ...initialState, ...stored };
    if (restored.active?.items.some((it) => (it.kind as string) === "goal")) {
      const cursorItem = restored.active.items[restored.active.cursor];
      const items = restored.active.items.filter((it) => (it.kind as string) !== "goal");
      const at = items.indexOf(cursorItem);
      restored.active = { ...restored.active, items, cursor: at >= 0 ? at : Math.min(restored.active.cursor, Math.max(0, items.length - 1)) };
    }
    // Plans are made from what an older save has (`intoLoops`), never filled in.
    if (saved.version < 23) restored.loops = stored.loops;
    if (saved.version < 5) {
      restored.workouts = DEFAULT_WORKOUTS;
      restored.nextWorkout = DEFAULT_WORKOUTS[0].id;
      restored.choices = Object.fromEntries(
        Object.entries(restored.choices).filter(([k]) =>
          k.startsWith(`${CONDITIONING_ID}/`),
        ),
      );
      const used = new Set(
        DEFAULT_WORKOUTS.flatMap((w) => w.exercises.flatMap((e) => e.options)),
      );
      restored.hidden = restored.hidden.filter((id) => !used.has(id));
    }
    if (saved.version < 6) {
      restored.removedWorkouts = DEFAULT_WORKOUTS.flatMap((workout, at) =>
        restored.workouts.some((w) => w.id === workout.id) ? [] : [{ workout, at }],
      );
    }
    if (saved.version < 7) {
      const used = new Set(
        restored.workouts.flatMap((w) =>
          w.exercises.flatMap((e) => [
            ...e.options,
            ...(restored.choices[`${w.id}/${e.id}`] ? [restored.choices[`${w.id}/${e.id}`]] : []),
          ]),
        ),
      );
      restored.hidden = leanHiddenExercises().filter((id) => !used.has(id));
    }
    if (saved.version < 8) {
      const added = ["goblet_squat", "db_rdl", "walking_lunge", "cable_fly"];
      restored.hidden = restored.hidden.filter((id) => !added.includes(id));
    }
    if (saved.version < 11) {
      // Already hidden if version 7 just rebuilt the list from today's lean pool.
      const library = ADDED_IN_11.filter(
        (id) => !LEAN.includes(id) && !restored.hidden.includes(id),
      );
      restored.hidden = [...restored.hidden, ...library];
    }
    // New optional library entries do not silently join an existing catalogue.
    if (saved.version < 18 && !restored.hidden.includes("hollow_hold")) {
      restored.hidden = [...restored.hidden, "hollow_hold"];
    }
    if (saved.version < 20) {
      const added = MOVEMENT_EXPANSION_IDS.filter((id) => !LEAN.includes(id) && !restored.hidden.includes(id));
      restored.hidden = [...restored.hidden, ...added];
    }
    if (saved.version < 21) {
      const added = PULLUP_STEP_IDS.filter((id) => !LEAN.includes(id) && !restored.hidden.includes(id));
      restored.hidden = [...restored.hidden, ...added];
    }
    // Before the custom list is registered below, so its holds lifts resolve as such.
    const held = saved.version < 12 ? toHolds(restored) : restored;
    // `byId`, `cardioById` and `mobilityById` resolve custom entries through
    // module-level lists, so those have to be repopulated before anything
    // looks one up — including the migration and the commit below.
    setCustomExercises(held.custom);
    setCustomChains(held.ladders ?? []);
    setExerciseEdits(held.exerciseEdits);
    setCustomConditioning(held.customCardio, held.customMobility);
    setMobilityEdits(held.mobilityEdits);

    const ranged = saved.version < 9 ? toEvenRanges(held) : held;
    const conditioned = saved.version < 10 ? toWorkoutConditioning(ranged) : ranged;
    let migrated = saved.version < 13 ? toHighReps(conditioned) : conditioned;
    if (saved.version < 14) {
      migrated.hidden = [
        ...migrated.hidden,
        ...ADDED_IN_14.filter((id) => !migrated.hidden.includes(id)),
      ];
    }
    if (saved.version < 15) {
      migrated.hidden = [
        ...migrated.hidden,
        ...ADDED_IN_15.filter((id) => !migrated.hidden.includes(id)),
      ];
    }
    if (saved.version < 16) {
      // Keep every existing record, with an explicit mode so metres cannot
      // collide with minutes. Custom exercise units have been registered above.
      migrated.conditioning = Object.fromEntries(Object.entries(migrated.conditioning).map(([key, record]) => [
        typeof record.cardioId === "string"
          ? record.course !== undefined ? courseKey(record.cardioId, record.course) : cardioKey(record.cardioId, record.minutes ?? 5)
          : key,
        record,
      ]));
      // The latest session note becomes the shared exercise note. An empty
      // session note was a deliberate deletion and should remain one.
      const sessionNotes = { ...migrated.active?.notes };
      migrated.notes = { ...migrated.notes };
      for (const [key, note] of Object.entries(sessionNotes)) {
        if (!key.startsWith("cardio/")) continue;
        if (note.trim()) migrated.notes[key] = note;
        else delete migrated.notes[key];
        delete sessionNotes[key];
      }
      if (migrated.active) migrated.active = { ...migrated.active, notes: sessionNotes };
    }

    if (saved.version < 19) {
      const restoreBodyweightRoutines = (workout: Workout): Workout => {
        if (workout.kind !== "bodyweight" || workout.warmup !== null || workout.mobility !== null) return workout;
        const { warmup, mobility, ...rest } = workout;
        return rest;
      };
      migrated = {
        ...migrated,
        workouts: migrated.workouts.map(restoreBodyweightRoutines),
        removedWorkouts: migrated.removedWorkouts.map((entry) => ({ ...entry, workout: restoreBodyweightRoutines(entry.workout) })),
      };
    }

    // Yesterday's abandoned workout is not resumed. It is closed out exactly
    // as if you had pressed Leave: whatever you trained counts, the rest is
    // skipped, and the cycle moves on — a dead phone should not cost you a
    // session's progress. If nothing was trained, `finishWorkout` just drops
    // it and the same workout comes up again.
    if (migrated.active && !isToday(migrated.active.startedAt)) {
      const startedAt = migrated.active.startedAt;
      migrated = finishWorkout(migrated, typeof startedAt === "number" ? startedAt : Date.now());
    }
    // Close older sessions at the target actually trained, then correct the
    // saved plan and any current card that will genuinely be resumed.
    // Loops from before they were folded away, sorted into plans below.
    if (saved.version < 23) migrated = foldLoops(migrated);
    if (saved.version < 22) {
      migrated = toShorterRange(migrated);
      migrated.hidden = [
        ...migrated.hidden,
        ...PPLPPL_IDS.filter((id) => !LEAN.includes(id) && !migrated.hidden.includes(id)),
      ];
      const routines = [EVERYDAY_WARMUP];
      migrated.hiddenConditioning = [
        ...migrated.hiddenConditioning,
        ...routines.filter((id) => !migrated.hiddenConditioning.includes(id)),
      ];
    }
    if (saved.version < 23) migrated = intoLoops(retirePplpplRoutines(migrated));
    if (saved.version < 24) {
      migrated.hidden = [...migrated.hidden, ...HANDSTAND_IDS.filter((id) => !LEAN.includes(id) && !migrated.hidden.includes(id))];
    }
    if (saved.version < 25) migrated = toThreeSets(migrated);
    if (saved.version < 26) migrated = toAdvanced(migrated);
    if (saved.version < 27) {
      migrated.hidden = [...migrated.hidden, ...KB_FLOW_IDS.filter((id) => !migrated.hidden.includes(id))];
      migrated = toOneBell(withPlan(migrated, "kettlebell_flow"));
    }
    if (saved.version < 28) migrated = toDaily(migrated);
    if (saved.version < 29) migrated = toQuickDaily(migrated);
    if (saved.version < 30 && migrated.active?.notes) {
      const notes = { ...migrated.notes };
      for (const [key, value] of Object.entries(migrated.active.notes)) {
        if (value.trim()) notes[key] = value;
        else delete notes[key];
      }
      migrated = { ...migrated, notes, active: { ...migrated.active, notes: {} } };
    }
    if (saved.version < 31) migrated = withPlan(migrated, "glutes_home");
    if (saved.version < 32) {
      migrated.hidden = [...migrated.hidden, ...GLUTE_IDS.filter((id) => !migrated.hidden.includes(id))];
      migrated = withSideOfHip(migrated);
    }
    if (saved.version < 33) {
      migrated.hidden = [...migrated.hidden, ...PISTOL_IDS.filter((id) => !migrated.hidden.includes(id))];
      migrated = toPistolAndRaises(migrated);
    }
    if (saved.version < 35) {
      migrated.hidden = [...migrated.hidden, ...SKILL_IDS.filter((id) => !migrated.hidden.includes(id))];
    }
    if (saved.version < 36) {
      migrated.hidden = [...migrated.hidden, ...FLOOR_BACK_IDS.filter((id) => !migrated.hidden.includes(id))];
    }
    if (saved.version < 39) {
      migrated.hidden = [...migrated.hidden, ...FIRST_COMBO_IDS.filter((id) => !migrated.hidden.includes(id))];
    }
    if (saved.version < 40) {
      migrated.hidden = [...migrated.hidden, ...PREACHER_IDS.filter((id) => !migrated.hidden.includes(id))];
    }
    if (saved.version < 41) {
      migrated.hidden = [...migrated.hidden, ...COMBO_MOVE_IDS.filter((id) => !migrated.hidden.includes(id))];
    }
    if (saved.version < 42 && !migrated.hidden.includes("biceps_triple")) {
      migrated.hidden = [...migrated.hidden, "biceps_triple"];
    }
    if (saved.version < 43) {
      // New optional lifts start on the library shelf for existing profiles too.
      migrated.hidden = [...new Set([...migrated.hidden, ...libraryLifts.map(e => e.id), "db_squat_press_combo"])];
    }
    if (saved.version < 37 && migrated.growth && "grew" in migrated.growth) {
      const { grew: _said, ...growth } = migrated.growth as typeof migrated.growth & { grew?: unknown };
      migrated = { ...migrated, growth };
    }
    if (saved.version < 38) migrated = shelfToPlans(migrated);
    if (saved.version < 34 && migrated.loops) {
      migrated = {
        ...migrated,
        loops: migrated.loops.map((l) => {
          const id = l.id as keyof typeof OLD_PPL_NAMES;
          return OLD_PPL_NAMES[id] && l.name === OLD_PPL_NAMES[id] ? { ...l, name: PLAN_NAME[id as "ppl" | "pplppl"] } : l;
        }),
      };
    }
    // After the plans have their present names, which it reads.
    if (saved.version < 44) migrated = advancedIsMyPlan(migrated);
    // Whatever the version: once, and after a workout under way has ended.
    migrated = gymPlanOneAgain(toGymPlanOne(migrated));
    return correctTreadmillTarget(saved.version < 17 ? { ...migrated, treadmillTargetRevision: undefined } : migrated);
  } catch {
    return "invalid";
  }
};

/**
 * Version 28: Daily opens every workout by itself — nothing to write for
 * that, as a workout without a choice of its own gets it. The general
 * warm-up is retired for it: a workout that opened on it takes its day's
 * own, and one that had it added drops it, Daily doing all it did. Kettlebell
 * Flow opened on the kung fu mobility; it opens on Daily alone now, unless
 * you chose something else. In every plan, in use or not. The reworked
 * built-ins — Daily's neighbours, the day warm-ups and the everyday stretch
 * — take their new moves: moves you had changed in them go, a name you gave
 * stays. A workout in progress keeps what it started with.
 */
export const toDaily = (state: SessionState): SessionState => {
  const fix = (w: Workout): Workout => {
    const { warmup, ...rest } = w;
    const out: Workout = warmup === EVERYDAY_WARMUP ? rest : w;
    const extras = out.extras?.filter((x) => x.routine !== EVERYDAY_WARMUP);
    const kb = out.id === "kb_flow" && out.warmup === "kung_fu" ? { warmup: null } : {};
    return { ...out, ...(out.extras ? { extras } : {}), ...kb };
  };
  const plan = (s: SessionState): SessionState => ({
    ...s,
    workouts: s.workouts.map(fix),
    removedWorkouts: s.removedWorkouts.map((r) => ({ ...r, workout: fix(r.workout) })),
  });
  const ids = [...new Set([loopInUse(state), ...(state.loops ?? []).map((l) => l.id)])];
  const fixed = ids.reduce((s, id) => inLoop(s, id, plan), state);
  const reworked = new Set<string>([DEFAULT_MOBILITY, WARMUP.push, WARMUP.pull, WARMUP.legs]);
  const mobilityEdits = Object.fromEntries(
    Object.entries(fixed.mobilityEdits).flatMap(([id, edit]) => {
      if (id === EVERYDAY_WARMUP) return [];
      if (!reworked.has(id)) return [[id, edit]];
      return edit.name ? [[id, { name: edit.name }]] : [];
    }),
  );
  return {
    ...fixed,
    mobilityEdits,
    hiddenConditioning: fixed.hiddenConditioning.filter((id) => id !== DAILY_ROUTINE && id !== EVERYDAY_WARMUP),
  };
};

/**
 * Version 29: the easy plan's three days open on Quick daily, four of
 * Daily's moves in about three minutes; the whole of Daily was too long to
 * start on. Only a day still on Daily by default: one where you chose a
 * routine, or none, keeps it. In the easy plan, in use or not. A workout in
 * progress keeps what it started with.
 */
export const toQuickDaily = (state: SessionState): SessionState => {
  const days = new Set(PLANS.ppl.map((w) => w.id));
  const fix = (w: Workout): Workout => (days.has(w.id) && w.daily === undefined ? { ...w, daily: QUICK_DAILY } : w);
  return inLoop(state, "ppl", (s) => ({
    ...s,
    workouts: s.workouts.map(fix),
    removedWorkouts: s.removedWorkouts.map((r) => ({ ...r, workout: fix(r.workout) })),
  }));
};

/**
 * Version 25: the first lift of each PPLPPL day shipped with four sets; it
 * is three now, like every other lift. A day's first slot still at four goes
 * back to the default; any other count was chosen, and stays. In whichever
 * plan the days are, the one in use or not. A workout in progress keeps
 * what it started with.
 */
export const toThreeSets = (state: SessionState): SessionState => {
  const fix = (workouts: Workout[]): Workout[] =>
    workouts.map((w) => {
      const first = w.exercises[0];
      if (!OLD_PPLPPL_DAYS.includes(w.id) || first?.sets !== 4) return w;
      const { sets: _four, ...rest } = first;
      return { ...w, exercises: [rest, ...w.exercises.slice(1)] };
    });
  return {
    ...state,
    workouts: fix(state.workouts),
    ...(state.loops
      ? { loops: state.loops.map((l) => (l.body ? { ...l, body: { ...l.body, workouts: fix(l.body.workouts) } } : l)) }
      : {}),
  };
};

/**
 * Version 32: Glutes at home, a day old and still waiting, gains its last
 * slot, the side-lying leg raise. In use, or with the slot there, it is
 * yours and stays as it is.
 */
const withSideOfHip = (state: SessionState): SessionState => {
  const loop = state.loops?.find((l) => l.id === "glutes_home");
  if (!loop?.body) return state;
  const slot = PLANS.glutes_home[0].exercises.find((e) => e.id === SIDE_OF_HIP)!;
  const workouts = loop.body.workouts.map((w) =>
    w.id === "glutes_home" && !w.exercises.some((e) => e.id === SIDE_OF_HIP) ? { ...w, exercises: [...w.exercises, slot] } : w,
  );
  return { ...state, loops: state.loops!.map((l) => (l === loop ? { ...l, body: { ...loop.body!, workouts } } : l)) };
};

/**
 * Version 33, the advanced plan, in use or waiting: its Legs gains the
 * pistol squat after the single-leg hinge, and its Push opens on lateral
 * raises, light enough to warm the shoulders for the presses. A Legs that
 * already has the slot, or a Push without the raises, is left as it is.
 */
const PISTOL_SLOT = "Pistol squat";
const RAISES_SLOT = "Shoulders";
const toPistolAndRaises = (state: SessionState): SessionState => {
  const pistol = PLANS.pplppl.find((w) => w.id === "legs_a")!.exercises.find((e) => e.id === PISTOL_SLOT)!;
  const fix = (workouts: Workout[]): Workout[] =>
    workouts.map((w) => {
      if (w.id === "legs_a" && !w.exercises.some((e) => e.id === PISTOL_SLOT)) {
        const after = w.exercises.findIndex((e) => e.id === "Single-leg hinge");
        const exercises = [...w.exercises];
        exercises.splice(after >= 0 ? after + 1 : exercises.length, 0, pistol);
        const main = w.order?.main;
        const order = main && !main.includes(PISTOL_SLOT)
          ? { ...w.order, main: [...main.slice(0, main.indexOf("Single-leg hinge") + 1), PISTOL_SLOT, ...main.slice(main.indexOf("Single-leg hinge") + 1)] }
          : w.order;
        return { ...w, exercises, ...(order ? { order } : {}) };
      }
      if (w.id === "push_a" && w.exercises.some((e) => e.id === RAISES_SLOT)) {
        const exercises = [...w.exercises.filter((e) => e.id === RAISES_SLOT), ...w.exercises.filter((e) => e.id !== RAISES_SLOT)];
        const main = w.order?.main;
        const order = main ? { ...w.order, main: [...main.filter((id) => id === RAISES_SLOT), ...main.filter((id) => id !== RAISES_SLOT)] } : w.order;
        return { ...w, exercises, ...(order ? { order } : {}) };
      }
      return w;
    });
  const advanced = state.loops?.find((l) => l.id === "pplppl");
  if (!advanced) return state;
  if (!advanced.body) return { ...state, workouts: fix(state.workouts) };
  return {
    ...state,
    loops: state.loops!.map((l) => (l === advanced ? { ...l, body: { ...advanced.body!, workouts: fix(advanced.body!.workouts) } } : l)),
  };
};

/**
 * A built-in plan joins your plans, waiting until you use it — unless it is
 * there already. Kettlebell Flow in version 27, Glutes at home in 31.
 */
const withPlan = (state: SessionState, id: "kettlebell_flow" | "glutes_home"): SessionState => {
  if (!state.loops || state.loops.some((l) => l.id === id)) return state;
  const workouts = PLANS[id];
  return {
    ...state,
    loops: [
      ...state.loops,
      {
        id,
        name: PLAN_NAME[id],
        body: { workouts, nextWorkout: workouts[0].id, removedWorkouts: [] },
      },
    ],
  };
};

/**
 * Version 27: on the advanced plan's Legs day, the kettlebell single-leg
 * deadlift and suitcase carry take over from the dumbbell ones, the carry at
 * two sets of a minute each side. A slot you changed stays as you made it;
 * so does a swap. In use, they leave the library for your list.
 */
const toOneBell = (state: SessionState): SessionState => {
  const swaps: Record<string, { from: string; to: string; sets?: [number, number] }> = {
    "Single-leg hinge": { from: "single_leg_rdl", to: "kb_single_leg_rdl" },
    Carry: { from: "suitcase_carry", to: "kb_suitcase_carry", sets: [3, 2] },
  };
  const swapped = inLoop(state, "pplppl", (s) => ({
    ...s,
    workouts: s.workouts.map((w) =>
      w.id !== "legs_a"
        ? w
        : {
            ...w,
            exercises: w.exercises.map((e) => {
              const swap = swaps[e.id];
              if (!swap || e.options[0] !== swap.from) return e;
              const sets = swap.sets && e.sets === swap.sets[0] ? swap.sets[1] : e.sets;
              return { ...e, options: [swap.to, ...e.options.slice(1)], ...(sets ? { sets } : {}) };
            }),
          },
    ),
  }));
  if (loopInUse(swapped) !== "pplppl") return swapped;
  const used = new Set(swapped.workouts.flatMap((w) => w.exercises.map((e) => e.options[0])));
  return { ...swapped, hidden: swapped.hidden.filter((id) => !(KB_FLOW_IDS.includes(id) && used.has(id))) };
};

/**
 * Version 26: the six PPLPPL days become the three of Push, pull, legs,
 * advanced. What comes next is the same kind of day — after a Pull, Legs —
 * and workouts of your own in the plan stay where they are. Swaps made on
 * the second-version days go with them; the first-version days keep their
 * ids, so swaps made there stay. Weights carry over: they belong to the
 * lift, not the plan. The old name becomes the new one; a name of your own
 * stays. A workout in progress keeps what it started with.
 */
export const toAdvanced = (state: SessionState): SessionState => {
  if (!state.loops?.some((l) => l.id === "pplppl")) return state;
  const old = new Set(OLD_PPLPPL_DAYS);
  const fresh = PLANS.pplppl;
  const sameDay = (id: string) => fresh.find((w) => w.id.split("_")[0] === id.split("_")[0])?.id;
  const rebuilt = inLoop(state, "pplppl", (s) => ({
    ...s,
    workouts: [...fresh, ...s.workouts.filter((w) => !old.has(w.id))],
    nextWorkout: old.has(s.nextWorkout) ? (sameDay(s.nextWorkout) ?? fresh[0].id) : s.nextWorkout,
    workoutQueue: undefined,
    postponed: undefined,
    removedWorkouts: s.removedWorkouts.filter((r) => !old.has(r.workout.id)),
    planOrder: undefined,
  }));
  const gone = new Set(OLD_PPLPPL_DAYS.filter((id) => !fresh.some((w) => w.id === id)));
  const inUse = loopInUse(state) === "pplppl";
  const lifts = new Set(fresh.flatMap((w) => w.exercises.flatMap((e) => e.options)));
  const routines = new Set(fresh.flatMap((w) => (w.extras ?? []).map((x) => x.routine)));
  return {
    ...rebuilt,
    loops: rebuilt.loops!.map((l) =>
      l.id === "pplppl" && l.name === OLD_PPLPPL_NAME ? { ...l, name: PLAN_NAME.pplppl } : l,
    ),
    choices: Object.fromEntries(Object.entries(rebuilt.choices).filter(([k]) => !gone.has(k.split("/")[0]))),
    ...(inUse
      ? {
          hidden: rebuilt.hidden.filter((id) => !lifts.has(id)),
          hiddenConditioning: rebuilt.hiddenConditioning.filter((id) => !routines.has(id)),
        }
      : {}),
  };
};

/**
 * Version 23: the PPLPPL plan's own routines are gone, folded into the day
 * warm-ups and the everyday stretch. A workout that named one names what
 * took its place; edits to them go, and they leave the library. And Push,
 * Pull and Legs open on their own day's warm-up again.
 */
const retirePplpplRoutines = (state: SessionState): SessionState => {
  const to = (id: string | null | undefined) => (id && RETIRED_PPLPPL[id]) || id;
  const fix = (w: Workout): Workout => ({
    ...w,
    ...(w.warmup ? { warmup: to(w.warmup) } : {}),
    ...(w.mobility ? { mobility: to(w.mobility) } : {}),
    ...(w.extras ? { extras: w.extras.map((x) => (x.routine ? { ...x, routine: to(x.routine)! } : x)) } : {}),
  });
  const gone = (id: string) => id in RETIRED_PPLPPL;
  // Push, Pull and Legs opened on the general warm-up for a day; they open on their own day's now.
  const own = (w: Workout): Workout =>
    w.id in WARMUP && w.warmup === EVERYDAY_WARMUP ? { ...w, warmup: WARMUP[w.id as keyof typeof WARMUP] } : fix(w);
  return {
    ...state,
    workouts: state.workouts.map(own),
    removedWorkouts: state.removedWorkouts.map((r) => ({ ...r, workout: own(r.workout) })),
    hiddenConditioning: state.hiddenConditioning.filter((id) => !gone(id)),
    mobilityEdits: Object.fromEntries(Object.entries(state.mobilityEdits).filter(([id]) => !gone(id))),
  };
};

/** State as the text that goes to disk — or into a backup file. */
export const toSaved = (state: SessionState): string => {
  const saved: Saved = { version: VERSION, state };
  return JSON.stringify(saved);
};

/**
 * On the web, ask the browser to keep Klay's storage. Safari can wipe a site's
 * storage after weeks unused, which would hit exactly the person who comes
 * back after a break. Asking does not guarantee it, and the phone app has no
 * `navigator.storage`, so this does nothing there. Never awaited: launch must
 * not wait on it.
 */
const keepStorage = (): void => {
  const storage = typeof navigator !== "undefined" ? navigator.storage : undefined;
  storage?.persist?.().catch(() => {});
};

/**
 * Read the saved training back.
 *
 * Anything unreadable — absent, corrupt, or written by a future version —
 * yields a fresh state rather than throwing, since failing to start is a
 * worse outcome than starting empty. The next change is saved over what was
 * there, so a save that is there but unreadable is first kept aside, as it
 * is (see `KEPT`): a fresh start must never cost the training behind it.
 */
export const load = async (profile: Profile = "real"): Promise<SessionState> => {
  keepStorage();
  try {
    const raw = await AsyncStorage.getItem(KEYS[profile]);
    // Fresh through `resetToDefault`, which also empties the custom lists, so
    // nothing of the other profile's lingers after a switch.
    if (!raw) return resetToDefault();
    const state = fromSaved(raw);
    if (typeof state !== "string") return state;
    // From a newer version: left exactly as it is, and never written to.
    if (state === "newer") {
      locked.add(profile);
      return resetToDefault();
    }
    await AsyncStorage.setItem(`${KEPT}/${profile}/${Date.now()}`, raw);
    return resetToDefault();
  } catch {
    return resetToDefault();
  }
};

/** Write the training to disk. Errors are swallowed — see `useSaved`. */
export const save = async (state: SessionState, profile: Profile = "real"): Promise<void> => {
  // The two rules that keep the gym training safe, here at the bottom so no
  // screen can get round them.
  if (locked.has(profile)) return;
  if (profile === "real" && FROM_MAC) return;
  try {
    if (profile === "real") await copyToday();
    await AsyncStorage.setItem(KEYS[profile], toSaved(state));
  } catch {
    // A failed write is not worth interrupting a set for. The next change
    // writes the whole state again, so one lost write costs nothing.
  }
};

/** Whether there is anything saved under a profile — test mode to carry on with. */
export const hasSaved = async (profile: Profile): Promise<boolean> => {
  try {
    return (await AsyncStorage.getItem(KEYS[profile])) !== null;
  } catch {
    return false;
  }
};

/** Which profile was on when the app last ran. Anything unreadable is the real one. */
export const loadProfile = async (): Promise<Profile> => {
  if (FROM_MAC) return "test";
  try {
    return (await AsyncStorage.getItem(MODE_KEY)) === "test" ? "test" : "real";
  } catch {
    return "real";
  }
};

export const saveProfile = async (profile: Profile): Promise<void> => {
  // From the Mac the mode is always test, and is never written: written, it
  // would open the gym app in test mode too.
  if (FROM_MAC) return;
  try {
    if (profile === "test") await AsyncStorage.setItem(MODE_KEY, "test");
    else await AsyncStorage.removeItem(MODE_KEY);
  } catch {
    // Worst case the app reopens on the other profile, with both saves intact.
  }
};

/**
 * Your training as test mode starts it: a copy, read back through the same
 * path as a save, so the custom exercises it refers to are registered.
 */
export const copyForTest = (real: SessionState): SessionState => {
  const copy = fromSaved(toSaved(real));
  return typeof copy === "string" ? resetToDefault() : copy;
};
