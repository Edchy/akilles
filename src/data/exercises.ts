import { libraryLifts } from "@/data/library-expansion";
import { fullName } from "@/lib/exercise-name";
import type { Gear } from "@/data/kit";
import { discoveryCategories, type Movement, type Muscle } from "@/data/exercise-tags";
import type { RepBounds } from "@/data/split";
import { baseId, isPlain, ladderIds, plainId } from "@/data/chains";

/**
 * The exercise pool.
 *
 * To add an exercise: copy an entry, change the fields, give it a guide in
 * `guides.ts`. If it should not land in everyone's catalogue, it needs a
 * migration too — see version 11 in `store/storage.ts`.
 * To remove one: delete the entry. Slots fall back to whatever is left.
 * To stop an exercise appearing without deleting history: set `enabled: false`.
 *
 * `increment` is the smallest weight jump you can actually make on that
 * equipment: 2.5 for a barbell (2 x 1.25 plates), 2.5 between dumbbells,
 * 4 for kettlebells, 5 for most machine stacks.
 */

export type Pattern =
  | "horizontal_push"
  | "vertical_push"
  | "horizontal_pull"
  | "vertical_pull"
  | "squat"
  | "hinge"
  | "lunge"
  | "biceps"
  | "triceps"
  | "shoulders"
  | "quads"
  | "hamstrings"
  | "calves"
  | "chest_iso"
  | "abs"
  | "carry"
  | "jump";

/**
 * Broad movement family. Used to decide what needs warming up: the first
 * exercise of each group gets a ramp, the rest are already warm.
 */
export type Group =
  | "chest"
  | "back"
  | "shoulders"
  | "arms"
  | "quads"
  | "hamstrings"
  | "calves"
  | "core"
  | "explosive";

/**
 * One move of a combo — see `Exercise.combo`. A move is an exercise of its
 * own (22 Dec 2026): it can be added to any workout alone, and a combo only
 * puts existing ones in a row. So its name, its guide, its picture and its
 * video are that exercise's; what is here is only what the combo adds.
 */
export type ComboMove = {
  /** The exercise it is (`byId`). */
  id: string;
  /** The word for it on the card: "Side". */
  short: string;
  /** What it is called in the combo's list on the card, when the one word is too bare: "Side raise". */
  title?: string;
  /** What it needs, in a few words that fit beside its name on the card: "No handle, cable up". */
  setup: string;
  /** What changes for this move, in a line: the handle, the cable's height, which way to face. */
  line: string;
};

export type Exercise = {
  id: string;
  name: string;
  /**
   * Other names people type for it — "pec deck", "RDL", "skull crusher" —
   * so search finds it whatever the gym calls it. Lower case.
   */
  aliases?: string[];
  /**
   * Every movement type this exercise counts as. Most have one; some
   * fit more than one workout slot. Library groups come from separate
   * movement tags, so slot compatibility never pretends to be anatomy.
   */
  patterns: Pattern[];
  /** Display categories when workout-slot patterns describe a different role. */
  categories?: Category[];
  /** Equipment chosen for a custom exercise; built-ins use the kit table. */
  equipment?: Gear[];
  /** Discovery tags, independent of the patterns used by workout slots. */
  movements?: Movement[];
  muscles?: Muscle[];
  /** False keeps a new library option out of automatic substitutions until chosen. */
  autoSelect?: boolean;
  /** Defaults to the group implied by `pattern` — see `groupOf`. */
  group?: Group;
  /** Smallest practical weight jump, in kg. */
  increment: number;
  /** Bodyweight movements track reps only until you add load. */
  bodyweight?: boolean;
  /**
   * A bodyweight movement using pause progression in this app. Some can also
   * be externally loaded; this mode deliberately progresses by holding instead.
   * The `weight` number is the seconds held at
   * the hardest point of every rep, stepping up a second at a time to
   * `HOLD_MAX`. Its `increment` is that second.
   */
  holds?: boolean;
  /**
   * A timed hold rather than a rep count — the ladder numbers are seconds.
   * Only affects how the target is labelled on screen.
   */
  timed?: boolean;
  /**
   * A timed hold's own ladder, in seconds, in place of the slot's range:
   * a dead hang starts at 10 and climbs 5 seconds at a time. The slot's range
   * is ignored for it.
   */
  seconds?: { from: number; to: number; step: number };
  /**
   * Can be done on an assist machine that takes weight off you. The weight
   * may then go negative — −30 means bodyweight minus 30 of assistance — and
   * progress is that number climbing back toward zero, then past it.
   */
  assistable?: boolean;
  /**
   * Held in each hand. The weight stored and shown is the weight of ONE
   * dumbbell — "20 kg per hand" — because that is the number written on the
   * dumbbell you pick up, not the total you are moving.
   */
  perHand?: boolean;
  /** Counted in the machine's numbered steps, not a weight: your choice, from `ExerciseEdit`. */
  steps?: boolean;
  /**
   * Done one side at a time — a pistol squat, a DB row, a side plank. The
   * reps (or seconds) are for each side, and a set is both sides: 3 × 5 is
   * five on each leg, three times.
   */
  sides?: boolean;
  /**
   * Only offered by a slot that names it explicitly. Speed work belongs to
   * the power day, not to every slot sharing its movement type.
   */
  restricted?: boolean;
  /**
   * Explosive work with no load to track: jumps and throws. Shows reps only,
   * no weight control, and never progresses on the ladder — you progress it
   * by jumping higher or further, which the app does not try to measure.
   */
  unloaded?: boolean;
  /** Set false to bench an exercise without losing its history. */
  enabled?: boolean;
  /**
   * The weight it opens at before there is any history, in the same units as
   * `weight` — one dumbbell for a per-hand lift. Absent means a guess by
   * movement type; see `freshState`.
   */
  startWeight?: number;
  /** Shown once, on the first screen of the exercise. Keep it short. */
  cue?: string;
  /**
   * A combo: several moves done one after the other, without resting, as
   * ONE set — a shoulder triple is side, front, rear. It is one exercise in
   * every other way: one weight, one circle a set, one count logged (the
   * lowest of its moves), one line of history. Its card lists the moves in
   * order, and each opens how it is done (see `ComboSteps` in the workout).
   */
  combo?: { moves: ComboMove[] };
  /**
   * The reps this lift does its best work in, when that isn't the usual
   * 6–10: more for isolation work and swings, fewer for a heavy pull from the
   * floor. It climbs this range in any slot whose range doesn't fit — see
   * `ownRange` and `schemeOf`.
   */
  range?: RepBounds;
};

/** Isolation work and swings: 10 → 12 → 14, like the small muscles. */
const HIGH: RepBounds = { min: 10, max: 14 };
/**
 * A combo of three: 8 → 10, and no further (22 Dec 2026). Every rep is done
 * of each move, so 12 would be 36 in a row before a rest.
 */
const COMBO: RepBounds = { min: 8, max: 10 };
/** A heavy pull from the floor: 4 → 6 → 8. Its form goes before its lungs do. */
const LOW: RepBounds = { min: 4, max: 8 };

export const EXERCISES: Exercise[] = [
  // ---------- horizontal push ----------
  { id: "bench", name: "BB bench press", patterns: ["horizontal_push"], increment: 2.5, cue: "Elbows ~45°, touch low chest.",
    aliases: ["barbell bench press", "bench press", "flat bench", "flat bench press", "bb bench"] },
  { id: "db_bench", name: "DB bench press", patterns: ["horizontal_push"], increment: 2.5, perHand: true, cue: "Lower until you feel a stretch.",
    aliases: ["dumbbell bench press", "db bench", "dumbbell press", "flat dumbbell press", "dumbbell chest press"] },
  { id: "db_floor_press", name: "DB floor press", patterns: ["horizontal_push"], increment: 2.5, perHand: true,
    cue: "Lying on the floor. Down until your upper arms touch it.",
    aliases: ["dumbbell floor press", "floor press"] },
  { id: "kb_floor_press", name: "KB floor press", patterns: ["horizontal_push"], increment: 4, perHand: true,
    cue: "Lying on the floor, bells on the backs of your wrists.",
    aliases: ["kettlebell floor press", "floor press with kettlebells"] },
  { id: "incline_bench", name: "Incline BB bench press", patterns: ["horizontal_push"], increment: 2.5,
    aliases: ["incline bb press", "incline barbell press", "incline bench press", "incline bench", "incline barbell bench"] },
  { id: "machine_chest", name: "Machine chest press", patterns: ["horizontal_push"], increment: 5,
    aliases: ["chest press", "chest press machine", "seated chest press"] },
  { id: "incline_db_press", name: "Incline DB bench press", patterns: ["horizontal_push"], increment: 2.5, perHand: true, cue: "Bench at about 30°. Press over the collarbones.",
    aliases: ["incline db press", "incline dumbbell press", "incline dumbbell bench press"] },
  { id: "dips", name: "Dips", patterns: ["horizontal_push", "triceps"], increment: 2.5, bodyweight: true, assistable: true,
    aliases: ["dip", "parallel bar dips", "chest dips", "assisted dips", "weighted dips"] },
  { id: "push_up", name: "Push-up", patterns: ["horizontal_push"], increment: 1, bodyweight: true, holds: true,
    aliases: ["push up", "push ups", "push-ups", "pushups", "press up", "press-ups"] },
  { id: "decline_bench", name: "Decline BB bench press", patterns: ["horizontal_push"], increment: 2.5,
    aliases: ["decline bench press", "decline press", "decline barbell press", "decline bench"] },
  // A press, and the heavy triceps lift — it fills a Triceps slot as dips do.
  { id: "close_grip_bench", name: "Close-grip BB bench press", patterns: ["horizontal_push", "triceps"], increment: 2.5,
    cue: "Hands shoulder width, elbows tucked.",
    aliases: ["close-grip bench press", "close grip bench press", "close grip bench", "narrow grip bench press", "cgbp"] },
  { id: "smith_bench", name: "Smith machine bench press", patterns: ["horizontal_push"], increment: 2.5,
    aliases: ["smith bench", "smith bench press", "smith machine bench"] },
  { id: "smith_incline_press", name: "Incline Smith machine bench press", patterns: ["horizontal_push"], increment: 2.5,
    aliases: ["smith machine incline press", "smith incline", "smith incline bench", "incline smith press"] },
  { id: "incline_machine_press", name: "Incline machine chest press", patterns: ["horizontal_push"], increment: 5,
    aliases: ["incline machine press", "incline chest press", "incline chest press machine", "incline press machine"] },

  // ---------- chest isolation ----------
  // Flyes open the chest rather than pressing. Kept as their own type so they
  // never turn up as a substitute for the day's press.
  { id: "cable_fly", name: "Cable incline fly", patterns: ["chest_iso"], increment: 2.5, cue: "Low pulleys, slight bend in the elbows. Squeeze at the top.",
    aliases: ["low to high cable fly", "incline cable fly", "low cable fly"] },
  { id: "cable_crossover", name: "Cable crossover", patterns: ["chest_iso"], increment: 2.5, cue: "High pulleys, hands meet low in front of the hips.",
    aliases: ["cable fly", "high to low cable fly", "cable crossovers", "standing cable fly"] },
  { id: "pec_deck", name: "Pec deck fly", patterns: ["chest_iso"], increment: 5,
    aliases: ["pec deck", "machine fly", "pec fly", "chest fly machine", "butterfly", "pec dec", "fly machine"] },
  { id: "db_fly", name: "DB chest fly", patterns: ["chest_iso"], increment: 2.5, perHand: true,
    aliases: ["db fly", "dumbbell flye", "flat dumbbell fly", "chest fly", "dumbbell fly"] },
  { id: "incline_db_fly", name: "Incline DB chest fly", patterns: ["chest_iso"], increment: 2.5, perHand: true,
    aliases: ["incline db fly", "incline dumbbell flye", "incline fly", "incline dumbbell fly"] },

  // ---------- vertical push ----------
  { id: "ohp", name: "BB overhead press", patterns: ["vertical_push"], increment: 2.5, cue: "Squeeze glutes, ribs down.",
    aliases: ["overhead press", "ohp", "military press", "standing press", "barbell shoulder press", "strict press"] },
  { id: "db_shoulder", name: "DB shoulder press", patterns: ["vertical_push"], increment: 2.5, perHand: true,
    aliases: ["seated dumbbell press", "dumbbell overhead press", "dumbbell shoulder press"] },
  { id: "machine_shoulder", name: "Machine shoulder press", patterns: ["vertical_push"], increment: 5,
    aliases: ["shoulder press machine", "seated shoulder press", "machine overhead press"] },
  { id: "kb_press", name: "Single-arm KB overhead press", patterns: ["vertical_push"], increment: 4, cue: "One bell, each arm in turn. Ribs down, press straight up.",
    aliases: ["kb overhead press", "kb press", "kettlebell press", "kettlebell overhead press", "single arm kettlebell press"] },
  { id: "arnold_press", name: "DB Arnold press", patterns: ["vertical_push"], increment: 2.5, perHand: true,
    aliases: ["arnold press", "arnold dumbbell press", "arnolds"] },
  { id: "smith_shoulder_press", name: "Smith machine shoulder press", patterns: ["vertical_push"], increment: 2.5,
    aliases: ["smith shoulder press", "smith overhead press", "smith military press"] },

  { id: "pike_push_up", name: "Pike push-up", patterns: ["vertical_push"], increment: 1, bodyweight: true, holds: true,
    cue: "Hips high. Lower the top of your head toward the floor.",
    aliases: ["pike push up", "pike press", "bodyweight shoulder press"] },
  // Steps on the way to a handstand (see `chains.ts`): offered by the chain,
  // never picked on their own for a slot. The pike push-up above is one too.
  { id: "tripod_knees_elbows", name: "Tucked tripod headstand", patterns: ["vertical_push"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 10, to: 30, step: 5 }, cue: "Head and hands in a triangle. Rest the knees on the elbows.",
    aliases: ["tripod knees to elbows", "tripod", "tripod balance", "frog stand on head", "tripod knee to elbow"] },
  { id: "tripod_headstand", name: "Tripod headstand", patterns: ["vertical_push"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 10, to: 30, step: 5 }, cue: "From knees on elbows, lift the legs slowly straight up.",
    aliases: ["headstand", "tripod head stand", "head stand"] },
  { id: "wall_walk", name: "Wall walk", patterns: ["vertical_push"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Feet on the wall, walk the hands in. Only as close as you control.",
    aliases: ["wall walks", "wall climb", "wall walk up"] },
  { id: "wall_handstand", name: "Wall handstand", patterns: ["vertical_push"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 15, to: 60, step: 5 }, cue: "Chest to the wall, arms straight, push the floor away.",
    aliases: ["handstand against the wall", "chest to wall handstand", "handstand hold"] },
  { id: "handstand", name: "Handstand", patterns: ["vertical_push"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 5, to: 30, step: 5 }, cue: "Kick up, find the balance through your fingers. Come down any time.",
    aliases: ["freestanding handstand", "free handstand", "handstands"] },
  // The L-sit and the bridge, each with its levels (see `chains.ts`): skills
  // to learn rather than lifts to load (December 2026). All held for time.
  { id: "support_hold", name: "Seated support hold", patterns: ["abs"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 10, to: 30, step: 5 }, cue: "Arms straight, shoulders pushed down away from your ears.",
    aliases: ["support hold", "l-sit support hold", "parallette support", "dip support hold", "straight arm support"] },
  { id: "tuck_lsit", name: "Tuck L-sit", patterns: ["abs"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 5, to: 30, step: 5 }, cue: "Push the floor away and pull your knees to your chest.",
    aliases: ["tuck l sit", "tucked l-sit", "l-sit tuck hold", "tuck sit"] },
  { id: "one_leg_lsit", name: "One-leg L-sit", sides: true, patterns: ["abs"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 5, to: 20, step: 5 }, cue: "One leg straight out, the other foot resting on the floor; switch each set.",
    aliases: ["single leg l-sit", "one leg l sit", "l-sit with single-leg extension", "half l-sit"] },
  { id: "lsit", name: "L-sit", patterns: ["abs"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 5, to: 30, step: 5 }, cue: "Both legs straight out, level with the floor. Shoulders down.",
    aliases: ["l sit", "l-sits", "lsit", "l-sit hold"] },
  { id: "crow_prep", name: "Crow pose preparation", patterns: ["abs"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 10, to: 30, step: 5 }, cue: "Knees high on the backs of your arms, lean forward, toes stay down.",
    aliases: ["crow prep", "crow pose prep", "frog stand prep", "bakasana prep", "crow lean"] },
  { id: "one_foot_crow", name: "Single-foot crow pose", sides: true, patterns: ["abs"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 3, to: 15, step: 1 }, cue: "Lean until one foot floats, then the other; switch each time.",
    aliases: ["one-foot crow", "one leg crow", "single foot crow", "crow pose one foot", "half crow"] },
  { id: "crow", name: "Crow pose", patterns: ["abs"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 3, to: 30, step: 1 }, cue: "Both feet up, knees squeezing your arms, eyes just ahead.",
    aliases: ["crow", "bakasana", "kakasana", "crane", "frog stand"] },
  { id: "reverse_tabletop", name: "Reverse tabletop", patterns: ["hinge"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 15, to: 45, step: 5 }, cue: "Hands behind you, hips up until you are flat as a table.",
    aliases: ["reverse table top", "table bridge", "tabletop bridge", "reverse tabletop pose"] },
  { id: "block_bridge", name: "Hands-elevated bridge", patterns: ["hinge"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 5, to: 20, step: 5 }, cue: "Hands on blocks against the wall, push up through hands and feet.",
    aliases: ["bridge on blocks", "wheel with blocks", "supported wheel", "bridge with hands on blocks", "wall bridge"] },
  { id: "full_bridge", name: "Full bridge", patterns: ["hinge"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 5, to: 30, step: 5 }, cue: "Hands by your ears, push up until your arms are straight.",
    aliases: ["bridge", "back bridge", "wheel", "wheel pose", "urdhva dhanurasana", "chakrasana", "backbend"] },
  // ---------- vertical pull ----------
  { id: "pullup", name: "Pull-up", patterns: ["vertical_pull"], increment: 2.5, bodyweight: true, assistable: true, cue: "Chest to bar, full hang each rep.",
    aliases: ["pull up", "pull ups", "pull-ups", "pullups", "assisted pull-up", "assisted pull up"] },
  // Steps on the way to a pull-up (see `chains.ts`): offered by the chain,
  // never picked on their own for a slot.
  { id: "scap_pullup", name: "Scapular pull-up", patterns: ["vertical_pull"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Arms stay straight. Pull your shoulders down, away from your ears.",
    aliases: ["scap pull up", "scap pull-ups", "scapular pull ups", "shoulder blade pull up"] },
  { id: "pullup_negative", name: "Negative pull-up", patterns: ["vertical_pull"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Start with your chin over the bar. Take five seconds to lower.",
    aliases: ["slow-lowering pull-up", "negative pull up", "pull up negatives", "eccentric pull up", "pull-up negative"] },
  // Two skills on the bar (see `chains.ts`): the front lever, held, and the
  // muscle-up, by reps. Never picked on their own for a slot.
  { id: "tuck_front_lever", name: "Tuck front lever", patterns: ["vertical_pull"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 5, to: 20, step: 5 }, cue: "Arms straight, knees to your chest, back level with the floor.",
    aliases: ["tuck lever", "tucked front lever", "front lever tuck"] },
  { id: "adv_tuck_front_lever", name: "Advanced tuck front lever", patterns: ["vertical_pull"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 5, to: 20, step: 5 }, cue: "Flat back, thighs at a right angle to it, arms straight.",
    aliases: ["advanced tuck lever", "adv tuck front lever", "flat back tuck lever"] },
  { id: "one_leg_front_lever", name: "One-leg front lever", sides: true, patterns: ["vertical_pull"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 3, to: 15, step: 1 }, cue: "One leg straight in line with your back, the other tucked; switch each set.",
    aliases: ["single leg front lever", "one legged front lever", "half lever"] },
  { id: "front_lever", name: "Front lever", patterns: ["vertical_pull"], autoSelect: false, increment: 0, bodyweight: true, timed: true,
    seconds: { from: 3, to: 15, step: 1 }, cue: "Straight from shoulders to feet, level with the floor; pull the bar down.",
    aliases: ["full front lever", "front lever hold", "lever"] },
  { id: "chest_to_bar", name: "Chest-to-bar pull-up", patterns: ["vertical_pull"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Shoulders down first, then pull until your chest touches the bar.",
    aliases: ["chest to bar", "c2b", "chest to bar pull up", "high pull-up"] },
  { id: "straight_bar_dip", name: "Straight-bar dip", patterns: ["vertical_pull", "triceps"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "On top of the bar, lean a little forward and dip only as low as you control.",
    aliases: ["straight bar dips", "bar dip", "dip on the bar"] },
  { id: "negative_muscle_up", name: "Negative muscle-up", patterns: ["vertical_pull"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Start on top of the bar. Take three to five seconds to lower to a hang.",
    aliases: ["slow-lowering muscle-up", "negative muscle up", "muscle up negatives", "eccentric muscle up"] },
  { id: "muscle_up", name: "Muscle-up", patterns: ["vertical_pull"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Pull towards your hips and around the bar, not straight up; lock out on top.",
    aliases: ["muscle up", "muscle ups", "bar muscle up", "bar muscle-up", "strict muscle up"] },
  { id: "lat_pulldown", name: "Lat pulldown", patterns: ["vertical_pull"], increment: 5,
    aliases: ["lat pull down", "lat pull-down", "pulldown", "wide grip pulldown", "lat machine"] },
  { id: "chinup", name: "Chin-up", patterns: ["vertical_pull", "biceps"], increment: 2.5, bodyweight: true, assistable: true,
    aliases: ["chin up", "chin ups", "chin-ups", "chinups", "assisted chin-up", "underhand pull-up"] },
  { id: "close_grip_pulldown", name: "Close-grip lat pulldown", patterns: ["vertical_pull"], increment: 5,
    aliases: ["close-grip pulldown", "close grip pulldown", "v-bar pulldown", "v bar pulldown", "neutral grip pulldown"] },
  { id: "machine_pulldown", name: "Machine lat pulldown", patterns: ["vertical_pull"], increment: 5,
    aliases: ["machine pulldown", "pulldown machine", "iso-lateral pulldown", "plate loaded pulldown"] },
  { id: "straight_arm_pulldown", name: "Straight-arm pulldown", patterns: ["vertical_pull"], range: HIGH, increment: 2.5,
    cue: "Arms stay straight. Lats, not triceps.",
    aliases: ["straight arm pulldown", "lat pushdown", "cable pullover", "straight arm lat pulldown"] },
  { id: "db_pullover", name: "DB pullover", patterns: ["vertical_pull"], increment: 2.5,
    cue: "Arms long. Lower behind your head until you feel your back stretch.",
    aliases: ["dumbbell pullover", "pullover", "lying pullover"] },

  // ---------- horizontal pull ----------
  { id: "bb_row", name: "BB bent-over row", patterns: ["horizontal_pull"], increment: 2.5, cue: "Torso still, pull to navel.",
    aliases: ["bb row", "bent-over row", "bent over row", "barbell bent-over row", "barbell row"] },
  { id: "cable_row", name: "Seated cable row", patterns: ["horizontal_pull"], increment: 5,
    aliases: ["seated row", "low row", "cable rows", "seated cable rows"] },
  { id: "chest_supported_row", name: "Chest-supported row", patterns: ["horizontal_pull"], increment: 2.5,
    aliases: ["chest supported row", "incline dumbbell row", "lying t-bar row", "seal row"] },
  { id: "machine_row", name: "Seated machine row", patterns: ["horizontal_pull"], increment: 5,
    aliases: ["row machine", "machine row", "seated row machine", "iso-lateral row", "plate loaded row"] },
  { id: "db_row", name: "Single-arm DB row", sides: true, patterns: ["horizontal_pull"], increment: 2.5, perHand: true, cue: "One arm at a time. Pull to the hip, not the chest.",
    aliases: ["db row", "one arm dumbbell row", "single arm dumbbell row", "one arm row", "dumbbell row"] },
  { id: "kb_row", name: "Single-arm KB row", sides: true, patterns: ["horizontal_pull"], increment: 4, cue: "One arm at a time. Pull to the hip, not the chest.",
    aliases: ["kb row", "kettlebell row", "one arm kettlebell row"] },
  { id: "tbar_row", name: "T-bar row", patterns: ["horizontal_pull"], increment: 2.5,
    aliases: ["t bar row", "t-bar", "t bar", "landmine row"] },
  { id: "inverted_row", name: "Inverted row", patterns: ["horizontal_pull"], increment: 1, bodyweight: true, holds: true,
    aliases: ["bodyweight row", "australian pull-up", "australian pull up"] },

  // ---------- squat ----------
  { id: "back_squat", name: "BB back squat", patterns: ["squat"], increment: 2.5, cue: "Knees track over toes.",
    aliases: ["back squat", "squat", "barbell squat", "high bar squat", "low bar squat"] },
  { id: "front_squat", name: "BB front squat", patterns: ["squat"], increment: 2.5,
    aliases: ["front squat", "barbell front squat"] },
  { id: "goblet_squat", name: "DB goblet squat", patterns: ["squat"], increment: 2.5,
    aliases: ["goblet squat", "dumbbell goblet squat"] },
  { id: "kb_goblet_squat", name: "KB goblet squat", patterns: ["squat"], increment: 4, cue: "Bell held by the horns at the chest. Elbows inside the knees.",
    aliases: ["kettlebell goblet squat"] },
  { id: "bw_squat", name: "Bodyweight squat", patterns: ["squat"], increment: 1, bodyweight: true, holds: true,
    cue: "Arms forward, sit down between your heels.",
    aliases: ["air squat", "body weight squat", "squat with no weight"] },
  // Squat-pattern machines: they fill a Squat slot as well as quad work.
  { id: "hack_squat", name: "Hack squat", patterns: ["squat", "quads"], increment: 5,
    aliases: ["hack squat machine", "machine hack squat"] },
  { id: "leg_press", name: "Leg press", patterns: ["squat", "quads"], increment: 5,
    aliases: ["leg press machine", "seated leg press", "45 degree leg press", "sled leg press"] },
  { id: "smith_squat", name: "Smith machine squat", patterns: ["squat", "quads"], increment: 2.5, cue: "Feet a little in front of the bar.",
    aliases: ["smith squat", "smith machine squats"] },

  // ---------- hinge ----------
  { id: "deadlift", name: "BB deadlift", patterns: ["hinge"], range: LOW, increment: 2.5, cue: "Bar close, push the floor away.",
    aliases: ["deadlift", "conventional deadlift", "barbell deadlift", "deadlifts", "dl"] },
  { id: "rdl", name: "BB Romanian deadlift", patterns: ["hinge"], increment: 2.5, cue: "Hips back, slight knee bend.",
    aliases: ["romanian deadlift", "rdl", "romanian dl", "barbell rdl", "stiff leg deadlift", "stiff-legged deadlift", "sldl"] },
  { id: "good_morning", name: "BB good morning", patterns: ["hinge"], increment: 2.5,
    aliases: ["good morning", "good mornings", "barbell good morning"] },
  { id: "hip_thrust", name: "BB hip thrust", patterns: ["hinge", "hamstrings"], increment: 2.5,
    aliases: ["hip thrust", "barbell hip thrust", "glute thrust", "hip thrusts"] },
  { id: "back_ext", name: "Back extension", patterns: ["hinge", "hamstrings"], increment: 2.5, bodyweight: true,
    aliases: ["hyperextension", "hyperextensions", "back hyper", "45 degree back extension", "roman chair"] },
  { id: "db_rdl", name: "DB Romanian deadlift", patterns: ["hinge", "hamstrings"], increment: 2.5, perHand: true, cue: "Hips back, dumbbells close to the legs.",
    aliases: ["dumbbell romanian deadlift", "db rdl", "dumbbell rdl", "dumbbell stiff leg deadlift"] },
  { id: "kb_rdl", name: "KB Romanian deadlift", patterns: ["hinge", "hamstrings"], increment: 4, cue: "Hips back, the bell close to your legs.",
    aliases: ["kettlebell romanian deadlift", "kb rdl", "kettlebell rdl"] },
  { id: "nordic_curl", name: "Nordic hamstring curl", patterns: ["hamstrings"], increment: 1, bodyweight: true, holds: true,
    aliases: ["nordic curl", "nordics", "nordic"] },
  { id: "kb_swing", name: "KB swing", patterns: ["hinge"], range: HIGH, autoSelect: false, increment: 4, cue: "Snap the hips, arms just guide the bell.",
    aliases: ["kettlebell swing", "russian swing", "kettlebell swings"] },
  { id: "sumo_deadlift", name: "BB sumo deadlift", patterns: ["hinge"], range: LOW, increment: 2.5,
    aliases: ["sumo deadlift", "sumo", "sumo dl", "sumo deadlifts"] },
  { id: "trap_bar_deadlift", name: "Trap bar deadlift", patterns: ["hinge"], increment: 2.5,
    aliases: ["hex bar deadlift", "trap bar", "hex bar", "trap bar dl"] },
  { id: "glute_bridge", name: "Glute bridge", patterns: ["hinge", "hamstrings"], increment: 2.5, bodyweight: true,
    aliases: ["hip bridge", "barbell glute bridge", "glute bridges", "bridge"] },
  // For the glutes at home, with Glutes at home (December 2026). The one-leg
  // bridge grows by the hold, the hip thrust by the bell.
  { id: "single_leg_glute_bridge", name: "Single-leg glute bridge", sides: true, patterns: ["hinge", "hamstrings"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "One knee held to the chest, the other foot pressing down.",
    aliases: ["single leg bridge", "single leg glute bridge", "one leg glute bridge", "one-leg bridge", "single-leg hip bridge"] },
  { id: "kb_hip_thrust", name: "KB hip thrust", patterns: ["hinge", "hamstrings"], autoSelect: false, increment: 4, startWeight: 12,
    cue: "Shoulder blades on the bench, the bell on the crease of the hips.",
    aliases: ["kettlebell hip thrust", "kb hip thrusts", "hip thrust with a kettlebell"] },
  { id: "cable_pull_through", name: "Cable pull-through", patterns: ["hinge"], increment: 5,
    aliases: ["cable pull through", "pull through", "pull-through", "rope pull-through"] },
  { id: "single_leg_rdl", name: "Single-leg DB Romanian deadlift", sides: true, patterns: ["hinge", "hamstrings"], increment: 2.5, perHand: true,
    cue: "Hips square, free leg reaches back.",
    aliases: ["single-leg romanian deadlift", "single leg rdl", "single-leg rdl", "single leg deadlift", "one leg rdl", "sl rdl"] },

  // ---------- lunge / single leg ----------
  { id: "bulgarian", name: "DB Bulgarian split squat", sides: true, patterns: ["lunge", "quads"], increment: 2.5, perHand: true,
    aliases: ["bulgarian split squat", "bss", "rear foot elevated split squat", "rfess", "bulgarians"] },
  { id: "walking_lunge", name: "DB walking lunge", sides: true, patterns: ["lunge", "quads"], increment: 2.5, perHand: true,
    aliases: ["walking lunge", "lunges", "dumbbell lunge", "walking lunges"] },
  { id: "step_up", name: "DB step-up", sides: true, patterns: ["lunge", "quads"], increment: 2.5, perHand: true,
    aliases: ["step-up", "step up", "step ups", "step-ups", "box step-up"] },
  { id: "reverse_lunge", name: "DB reverse lunge", sides: true, patterns: ["lunge", "quads"], increment: 2.5, perHand: true,
    aliases: ["reverse lunge", "reverse lunges", "dumbbell reverse lunge", "step back lunge", "rear lunge"] },
  { id: "split_squat", name: "DB split squat", sides: true, patterns: ["lunge", "quads"], increment: 2.5, perHand: true,
    aliases: ["split squat", "split squats", "static lunge", "stationary lunge", "dumbbell split squat"] },
  // The steps to a pistol squat: see the "pistol_squat" chain in chains.ts.
  { id: "assisted_pistol", name: "Assisted pistol squat", sides: true, patterns: ["lunge", "quads"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Hold on to something steady. Only as deep as feels good, never into pain.",
    aliases: ["supported pistol squat", "pistol squat holding on", "assisted single leg squat", "trx pistol squat"] },
  { id: "rolling_pistol", name: "Rolling pistol squat", sides: true, patterns: ["lunge", "quads"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Roll back, legs up, then roll forward onto one foot and stand.",
    aliases: ["rolling pistol", "pistol roll", "rocking pistol squat", "rolling single leg squat"] },
  { id: "balance_pistol", name: "Pistol squat on a half ball", sides: true, patterns: ["lunge", "quads"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "One foot on the half ball. Down only as far as you stay steady.",
    aliases: ["bosu pistol squat", "bosu single leg squat", "single leg squat on bosu", "balance ball pistol squat"] },
  { id: "pistol_squat", name: "Pistol squat", sides: true, patterns: ["lunge", "quads"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "One leg out in front. Sit all the way down and stand back up.",
    aliases: ["pistol", "pistols", "pistol squats", "single leg squat", "one leg squat"] },
  { id: "bw_bulgarian", name: "Bodyweight Bulgarian split squat", sides: true, patterns: ["lunge", "quads"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Back toes on a knee-high bench. Drop the back knee straight down.",
    aliases: ["bulgarian split squat no weight", "bodyweight rear foot elevated split squat", "bw bulgarian"] },
  { id: "bw_split_squat", name: "Bodyweight split squat", sides: true, patterns: ["lunge", "quads"], increment: 1, bodyweight: true, holds: true,
    cue: "Arms at your sides. Drop the back knee straight down.",
    aliases: ["body weight split squat", "split squat with no weight", "bodyweight static lunge"] },

  // ---------- quads / hams isolation ----------
  { id: "leg_ext", name: "Leg extension", patterns: ["quads"], increment: 5,
    aliases: ["leg extension machine", "leg extensions", "quad extension"] },
  { id: "leg_curl", name: "Lying leg curl", patterns: ["hamstrings"], range: HIGH, increment: 5,
    aliases: ["leg curl", "leg curl machine", "hamstring curl", "prone leg curl"] },
  { id: "seated_leg_curl", name: "Seated leg curl", patterns: ["hamstrings"], range: HIGH, increment: 5,
    aliases: ["seated hamstring curl", "leg curl machine", "seated leg curls"] },
  // The hip machines and the glute kickback. There is no glute or adductor
  // type, so they sit with the other hip work under Hamstrings, beside the hip
  // thrust and the leg curl, rather than turning up as a swap for a squat.
  { id: "hip_abduction", name: "Seated hip abduction", patterns: ["hamstrings"], range: HIGH, increment: 5,
    aliases: ["hip abduction", "abductor machine", "abduction machine", "hip abductor", "outer thigh machine", "abductors"] },
  // The side of the hip with nothing but the floor. Grows by the hold at the top.
  { id: "side_lying_leg_raise", name: "Side-lying leg raise", sides: true, patterns: ["hamstrings"], range: HIGH, autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Hips stacked, top leg straight, toes forward.",
    aliases: ["side lying hip abduction", "side-lying hip abduction", "side leg raise", "side leg lift", "lying hip abduction"] },
  { id: "hip_adduction", name: "Seated hip adduction", patterns: ["hamstrings"], range: HIGH, increment: 5,
    aliases: ["hip adduction", "adductor machine", "adduction machine", "hip adductor", "inner thigh machine", "adductors"] },
  { id: "cable_kickback", name: "Cable glute kickback", sides: true, patterns: ["hamstrings"], range: HIGH, increment: 2.5,
    cue: "Ankle strap, low pulley. One leg at a time.",
    aliases: ["glute kickback", "cable kickback", "glute kickback machine"] },

  // ---------- shoulders ----------
  { id: "lateral_raise", name: "DB lateral raise", patterns: ["shoulders"], increment: 2.5, perHand: true,
    aliases: ["lateral raise", "side raise", "side lateral raise", "lat raise", "dumbbell lateral raise", "lateral raises"] },
  { id: "rear_delt_fly", categories: ["pull"], name: "DB rear delt fly", patterns: ["shoulders"], increment: 2.5, perHand: true,
    aliases: ["rear delt fly", "reverse fly", "rear delt raise", "bent-over reverse fly", "dumbbell reverse fly"] },
  { id: "face_pull", categories: ["pull"], name: "Cable face pull", patterns: ["shoulders", "horizontal_pull"], increment: 5,
    aliases: ["face pull", "face pulls", "rope face pull"] },
  { id: "cable_lateral_raise", name: "Single-arm cable lateral raise", sides: true, patterns: ["shoulders"], increment: 2.5, cue: "One arm at a time, cable across the body.",
    aliases: ["cable lateral raise", "cable side raise", "cable lat raise", "single arm cable lateral raise", "one arm cable lateral raise"] },
  // The other two moves of the shoulder triple, each a lift of its own.
  { id: "cable_front_raise", name: "Single-arm cable front raise", sides: true, patterns: ["shoulders"], increment: 2.5, autoSelect: false,
    cue: "Back to the machine, cable low.",
    aliases: ["cable front raise", "single arm cable front raise", "one arm cable front raise", "facing away cable front raise"] },
  { id: "cable_reverse_fly", categories: ["pull"], name: "One-arm cable reverse fly", sides: true, patterns: ["shoulders"], increment: 2.5, autoSelect: false,
    cue: "No handle, cable at shoulder height.",
    aliases: ["one arm cable reverse fly", "single arm cable reverse fly", "single arm cable rear delt fly", "one arm cable rear delt fly"] },
  // A combo (see `Exercise.combo`): the three heads of the shoulder on one
  // cable, back to back. Both arms do each move before the next, so the
  // handle and the cable's height change once, before the last.
  { id: "shoulder_triple", name: "Three-way cable shoulder raise", sides: true, patterns: ["shoulders"], range: COMBO, autoSelect: false, increment: 2.5,
    cue: "All three, back to back. Then tap the number and rest.",
    aliases: ["shoulder triple", "cable shoulder triple", "shoulder combo", "delt triple", "side front rear", "3 way shoulder raise", "three way shoulder raise"],
    combo: { moves: [
      { id: "cable_lateral_raise", short: "Side", title: "Side raise", setup: "D-handle, cable low", line: "D-handle, cable low. Lift out to the side." },
      { id: "cable_front_raise", short: "Front", title: "Front raise", setup: "Same, back to machine", line: "Same handle and height. Back to the machine, lift forward." },
      { id: "cable_reverse_fly", short: "Rear", title: "Rear fly", setup: "No handle, cable up", line: "No handle, cable at shoulder height. Sweep out to the side." },
    ] } },
  { id: "machine_lateral_raise", name: "Machine lateral raise", patterns: ["shoulders"], increment: 5,
    aliases: ["lateral raise machine", "side raise machine", "lateral delt machine"] },
  { id: "front_raise", name: "DB front raise", patterns: ["shoulders"], increment: 2.5, perHand: true,
    aliases: ["front raise", "dumbbell front raise", "front raises", "front delt raise", "plate front raise"] },
  { id: "upright_row", categories: ["pull"], name: "BB upright row", patterns: ["shoulders"], increment: 2.5, cue: "Stop at chest height.",
    aliases: ["upright row", "upright rows", "barbell upright row", "ez bar upright row"] },
  { id: "cable_rear_delt_fly", categories: ["pull"], name: "Cable rear delt fly", patterns: ["shoulders"], increment: 2.5,
    aliases: ["cable reverse fly", "cable rear delt", "reverse cable crossover"] },
  // Shrugs work the traps: shoulder-girdle work with no row in it, so they sit
  // with the raises rather than turning up as a swap for the day's row.
  { id: "db_shrug", categories: ["pull"], name: "DB shrug", patterns: ["shoulders"], increment: 2.5, perHand: true,
    aliases: ["dumbbell shrug", "shrug", "shrugs", "dumbbell shrugs", "trap shrug"] },
  { id: "bb_shrug", categories: ["pull"], name: "BB shrug", patterns: ["shoulders"], increment: 2.5,
    aliases: ["barbell shrug", "shrug", "shrugs", "barbell shrugs"] },

  // ---------- biceps ----------
  { id: "db_curl", name: "DB biceps curl", patterns: ["biceps"], increment: 2.5, perHand: true,
    aliases: ["db curl", "bicep curl", "biceps curl", "dumbbell curl", "alternating curl"] },
  { id: "kb_curl", name: "Two-hand KB biceps curl", patterns: ["biceps"], increment: 4, cue: "Both hands on the handle. Elbows still.",
    aliases: ["kb curl", "kettlebell curl", "kettlebell bicep curl"] },
  { id: "bb_curl", name: "BB biceps curl", patterns: ["biceps"], increment: 2.5, cue: "Elbows pinned, no swing.",
    aliases: ["bb curl", "bicep curl", "biceps curl", "standing barbell curl", "barbell curl"] },
  { id: "biceps_triple", name: "DB biceps triple", patterns: ["biceps"], muscles: ["biceps", "forearms"],
    range: COMBO, perHand: true, increment: 2.5, autoSelect: false,
    cue: "Use the same weight for all three curls. Count reps per arm.",
    aliases: ["triple bicep", "triple biceps", "bicep triple", "biceps combo", "curl triple", "triple curl"],
    combo: { moves: [
      { id: "db_preacher_curl", short: "Preacher", title: "Preacher", setup: "Upper arm on a pad or bench", line: "Rest your upper arm on a preacher pad, or over the top of an upright bench. One arm or both. Lower all the way, then curl." },
      { id: "incline_db_curl", short: "Incline", title: "Incline", setup: "Bench at 45–60°", line: "Sit back on a bench set at 45 to 60 degrees. Let both arms hang and curl with your elbows still." },
      { id: "hammer_curl", short: "Hammer", title: "Hammer", setup: "Palms in, thumbs up", line: "Palms facing in, thumbs up. Curl, then lower slowly." },
    ] } },
  { id: "hammer_curl", name: "DB hammer curl", patterns: ["biceps"], increment: 2.5, perHand: true,
    aliases: ["hammer curl", "hammer curls", "dumbbell hammer curl", "neutral grip curl"] },
  { id: "cable_curl", name: "Cable biceps curl", patterns: ["biceps"], increment: 2.5,
    aliases: ["cable curl", "cable bicep curl", "straight bar cable curl"] },
  { id: "spider_curl", name: "DB spider curl", patterns: ["biceps"], increment: 2.5, perHand: true, cue: "Chest on the incline, arms straight down. No swing.",
    aliases: ["spider curl", "incline prone curl", "chest supported curl"] },
  { id: "preacher_curl", name: "Preacher curl", patterns: ["biceps"], increment: 2.5,
    aliases: ["ez bar preacher curl", "scott curl", "preacher curls", "preacher bench curl"] },
  { id: "ez_bar_curl", name: "EZ-bar curl", patterns: ["biceps"], increment: 2.5,
    aliases: ["ez bar curl", "ez curl", "ez bar bicep curl", "cambered bar curl"] },
  { id: "incline_db_curl", name: "Incline DB biceps curl", patterns: ["biceps"], increment: 2.5, perHand: true,
    aliases: ["incline db curl", "incline curl", "incline bicep curl", "incline dumbbell curl", "seated incline curl"] },
  { id: "concentration_curl", name: "DB concentration curl", sides: true, patterns: ["biceps"], increment: 2.5, perHand: true,
    cue: "One arm at a time, elbow braced on the thigh.",
    aliases: ["concentration curl", "concentration curls", "seated concentration curl"] },
  { id: "db_preacher_curl", name: "One-arm DB preacher curl", sides: true, patterns: ["biceps"], increment: 2.5, perHand: true, autoSelect: false,
    cue: "One arm at a time, the back of the arm flat on the pad.",
    aliases: ["single arm preacher curl", "one arm preacher curl", "dumbbell preacher curl", "single arm dumbbell preacher curl", "db preacher curl"] },
  { id: "machine_curl", name: "Machine biceps curl", patterns: ["biceps"], increment: 5,
    aliases: ["machine curl", "bicep curl machine", "biceps curl machine", "curl machine", "machine preacher curl"] },
  { id: "cable_hammer_curl", name: "Cable hammer curl", patterns: ["biceps"], increment: 2.5,
    aliases: ["rope hammer curl", "rope curl", "cable rope curl"] },
  { id: "reverse_curl", name: "Reverse BB curl", patterns: ["biceps"], increment: 2.5,
    aliases: ["reverse curl", "reverse grip curl", "overhand curl", "reverse barbell curl", "reverse ez bar curl"] },

  // ---------- triceps ----------
  { id: "pushdown", name: "Cable triceps pushdown", patterns: ["triceps"], increment: 2.5,
    aliases: ["triceps pushdown", "tricep pushdown", "triceps pressdown", "tricep pressdown", "cable pushdown", "bar pushdown"] },
  { id: "overhead_ext", name: "DB overhead triceps extension", patterns: ["triceps"], increment: 2.5, perHand: true,
    aliases: ["overhead triceps extension", "overhead tricep extension", "overhead extension", "dumbbell overhead extension", "seated triceps extension"] },
  { id: "skullcrusher", name: "BB skull crusher", patterns: ["triceps"], increment: 2.5,
    aliases: ["skullcrusher", "skull crusher", "skull crushers", "lying triceps extension", "ez bar skullcrusher", "french press"] },
  { id: "kickback", name: "DB triceps kickback", patterns: ["triceps"], increment: 2.5, perHand: true, cue: "Upper arm pinned to your side, straighten from the elbow.",
    aliases: ["triceps kickback", "tricep kickback", "dumbbell kickback"] },
  { id: "rope_pushdown", name: "Rope triceps pushdown", patterns: ["triceps"], increment: 2.5,
    aliases: ["rope pushdown", "rope pressdown", "tricep rope pushdown", "triceps rope pushdown", "rope triceps extension"] },
  { id: "cable_overhead_ext", name: "Overhead cable triceps extension", patterns: ["triceps"], increment: 2.5,
    aliases: ["cable overhead extension", "overhead cable extension", "cable overhead triceps extension", "overhead rope extension"] },
  { id: "seated_dip", name: "Seated machine dip", patterns: ["triceps"], increment: 5,
    aliases: ["seated dip machine", "dip machine", "seated dip", "tricep dip machine", "triceps press machine"] },
  { id: "bench_dip", name: "Bench dip", patterns: ["triceps"], increment: 1, bodyweight: true, holds: true,
    aliases: ["bench dips", "tricep dips", "triceps dips", "chair dip"] },

  // ---------- calves ----------
  { id: "calf_raise", name: "Standing calf raise", patterns: ["calves"], increment: 5,
    aliases: ["calf raises", "calf raise machine", "standing calf machine"] },
  { id: "seated_calf", name: "Seated calf raise", patterns: ["calves"], increment: 5,
    aliases: ["seated calf machine", "seated calf raises"] },
  { id: "leg_press_calf", name: "Leg press calf raise", patterns: ["calves"], increment: 5,
    aliases: ["calf press", "leg press calf press"] },
  { id: "single_leg_calf_raise", name: "Single-leg calf raise", sides: true, patterns: ["calves"], increment: 2.5, bodyweight: true,
    aliases: ["single leg calf raise", "one leg calf raise", "dumbbell calf raise", "step calf raise"] },

  // ---------- jumps ----------
  // Explosive, unloaded. Progress these by height or distance, not by weight.
  { id: "box_jump", name: "Box jump", patterns: ["jump"], increment: 0, unloaded: true, cue: "Land soft, step back down.",
    aliases: ["box jumps"] },
  { id: "broad_jump", name: "Broad jump", patterns: ["jump"], increment: 0, unloaded: true, cue: "Reach with the hips, stick the landing.",
    aliases: ["standing long jump", "broad jumps"] },
  { id: "jump_squat", name: "Jump squat", patterns: ["jump"], increment: 0, unloaded: true, cue: "Every rep as high as the first.",
    aliases: ["squat jump", "squat jumps"] },
  // A throw rather than a jump, but the same job: explosive, nothing to track.
  { id: "med_ball_slam", name: "Medicine ball slam", patterns: ["jump"], increment: 0, unloaded: true, cue: "Every slam as hard as the first.",
    aliases: ["med ball slam", "ball slam", "ball slams", "slam ball"] },

  // ---------- abs ----------
  // Grip and shoulders as much as abs; 10 seconds is a fair start, and five
  // more each time you own it, up to a full minute.
  { id: "dead_hang", name: "Dead hang", patterns: ["abs"], increment: 0, bodyweight: true, timed: true,
    seconds: { from: 10, to: 60, step: 5 }, cue: "Arms straight, shoulders gently down. Breathe.",
    aliases: ["hang", "bar hang", "passive hang", "dead hangs"] },
  { id: "hanging_leg_raise", name: "Hanging leg raise", patterns: ["abs"], increment: 1, bodyweight: true, holds: true,
    aliases: ["hanging knee raise", "hanging leg raises", "hanging leg lift"] },
  // Retired: the same machine as ab_machine below. Kept, disabled, so any
  // record that points at it still resolves.
  { id: "rotation_machine", name: "Rotation machine", patterns: ["abs"], increment: 5, enabled: false, cue: "Turn from the ribs, hips still. Both directions." },
  { id: "cable_crunch", name: "Cable crunch", patterns: ["abs"], increment: 5,
    aliases: ["kneeling cable crunch", "rope crunch", "cable crunches"] },
  // Seated twist against a stack — rotation rather than flexion, so it earns
  // its place next to the crunches rather than duplicating one.
  { id: "ab_machine", name: "Rotary torso machine", patterns: ["abs"], increment: 5, cue: "Turn smoothly through a comfortable range. Both directions.",
    aliases: ["torso rotation machine", "rotation machine", "oblique machine", "torso twist"] },
  { id: "hollow_hold", name: "Hollow body hold", patterns: ["abs"], range: { min: 4, max: 8 }, increment: 0, bodyweight: true, timed: true, cue: "Lower back stays against the floor.",
    aliases: ["hollow hold", "hollow body", "hollow holds"] },
  { id: "plank", name: "Plank", patterns: ["abs"], increment: 0, bodyweight: true, timed: true,
    aliases: ["front plank", "forearm plank", "planks"] },
  { id: "crunch", name: "Crunch", patterns: ["abs"], increment: 2.5, bodyweight: true,
    aliases: ["crunches", "ab crunch", "floor crunch"] },
  { id: "machine_crunch", name: "Machine abdominal crunch", patterns: ["abs"], increment: 5,
    aliases: ["ab crunch machine", "crunch machine", "machine crunch", "abdominal machine", "seated crunch machine"] },
  { id: "decline_situp", name: "Decline sit-up", patterns: ["abs"], increment: 2.5, bodyweight: true,
    aliases: ["decline sit up", "decline situp", "sit-up", "sit up", "sit ups", "decline crunch"] },
  { id: "ab_wheel", name: "Ab wheel rollout", patterns: ["abs"], increment: 1, bodyweight: true, holds: true, cue: "Only roll out as far as your back stays flat.",
    aliases: ["ab wheel", "ab rollout", "ab roller", "rollout", "wheel rollout"] },
  { id: "lying_leg_raise", name: "Lying leg raise", patterns: ["abs"], increment: 1, bodyweight: true, holds: true,
    aliases: ["leg raises", "lying leg raises", "floor leg raise", "bench leg raise"] },
  { id: "captains_chair", name: "Captain's chair knee raise", patterns: ["abs"], increment: 1, bodyweight: true, holds: true,
    aliases: ["captains chair", "captain's chair", "knee raise", "vertical knee raise", "roman chair leg raise"] },
  { id: "russian_twist", name: "Russian twist", patterns: ["abs"], increment: 2.5, bodyweight: true,
    aliases: ["russian twists", "seated twist", "plate twist"] },
  { id: "side_plank", name: "Side plank", sides: true, patterns: ["abs"], increment: 0, bodyweight: true, timed: true, cue: "Hold each side.",
    aliases: ["side planks", "lateral plank"] },
  // Cable core work that resists or makes a turn, like the rotary machine.
  { id: "pallof_press", name: "Cable Pallof press", sides: true, patterns: ["abs"], increment: 2.5, cue: "Don't let it turn you. Both sides.",
    aliases: ["pallof press", "pallof", "anti-rotation press"] },
  { id: "woodchop", name: "High-to-low cable woodchop", sides: true, patterns: ["abs"], increment: 2.5, cue: "Turn from the ribs, arms long. Both sides.",
    aliases: ["cable woodchop", "wood chop", "woodchopper", "wood chopper", "cable chop"] },

  // Movement-first expansion: every entry has a source-checked guide in reviewed-guides.ts.
  { id: "wall_push_up", name: "Wall push-up", patterns: ["horizontal_push"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    aliases: ["wall press up", "wall pushup"] },
  { id: "incline_push_up", name: "Incline push-up", patterns: ["horizontal_push"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    aliases: ["elevated push up", "hands elevated push up", "bench push up"] },
  { id: "knee_push_up", name: "Knee push-up", patterns: ["horizontal_push"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    aliases: ["bent knee push up", "modified push up", "kneeling push up"] },
  { id: "decline_push_up", name: "Decline push-up", patterns: ["horizontal_push"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    aliases: ["feet elevated push up", "decline pushup"] },
  { id: "sit_to_stand", name: "Sit-to-stand", patterns: ["squat"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    aliases: ["chair stand", "chair squat", "stand from chair"] },
  { id: "supported_squat", name: "Supported mini-squat", patterns: ["squat"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    aliases: ["chair supported squat", "mini squat"] },
  { id: "dead_bug", name: "Dead bug", sides: true, patterns: ["abs"], movements: ["anti_extension"], muscles: ["abs", "obliques"],
    autoSelect: false, increment: 1, bodyweight: true, holds: true, aliases: ["deadbug", "alternating dead bug"] },
  // The back with nothing to pull on (17 December 2026): at home with no bar
  // there is no honest pull, so the back is trained from the floor. Named by
  // Home's workouts, and the last thing a row gives way to: only where no
  // row can be done at all.
  { id: "superman", name: "Superman", patterns: ["horizontal_pull"], movements: ["trunk_extension"], muscles: ["lower_back", "glutes"],
    increment: 1, bodyweight: true, holds: true,
    cue: "Face down, arms long. Lift chest, arms and legs a little, hold a moment, lower slowly.",
    aliases: ["superman hold", "back raise on the floor", "prone back extension", "floor back extension"] },
  { id: "bird_dog", name: "Bird dog", sides: true, patterns: ["abs"], movements: ["anti_rotation"], muscles: ["abs", "obliques", "glutes", "lower_back"],
    autoSelect: false, increment: 1, bodyweight: true, holds: true, aliases: ["birddog", "quadruped opposite arm leg raise"] },
  { id: "db_front_squat", name: "DB front squat", patterns: ["squat"], autoSelect: false, increment: 2.5, perHand: true, startWeight: 2.5,
    aliases: ["dumbbell front squat", "double dumbbell squat"] },
  { id: "kb_deadlift", name: "KB deadlift", patterns: ["hinge"], autoSelect: false, increment: 4, startWeight: 4,
    aliases: ["kettlebell deadlift", "kettlebell floor deadlift"] },
  { id: "ball_hamstring_curl", name: "Stability ball hamstring curl", patterns: ["hamstrings"], movements: ["knee_flexion"],
    muscles: ["hamstrings", "glutes"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    aliases: ["swiss ball leg curl", "exercise ball leg curl", "stability ball leg curl"] },
  { id: "suspension_row", name: "Suspension row", patterns: ["horizontal_pull"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    aliases: ["trx row", "suspension trainer row", "trx back row"] },
  // Carries are a minute, every set: the time stays and only the weight goes up (27 December 2026;
  // the dumbbell ones climbed 30 to 50 seconds before each step until then).
  { id: "farmer_carry", name: "DB farmer’s carry", patterns: ["carry", "abs"], movements: ["carry"], muscles: ["forearms", "abs", "upper_back"],
    autoSelect: false, increment: 2.5, perHand: true, timed: true, seconds: { from: 60, to: 60, step: 5 }, startWeight: 7.5,
    aliases: ["farmers walk", "farmer carry", "dumbbell loaded carry", "farmer's carry"] },
  { id: "suitcase_carry", name: "DB suitcase carry", sides: true, patterns: ["carry", "abs"], movements: ["carry", "lateral_stability"], muscles: ["forearms", "obliques"],
    autoSelect: false, increment: 2.5, timed: true, seconds: { from: 60, to: 60, step: 5 }, startWeight: 7.5, aliases: ["suitcase walk", "single arm loaded carry", "dumbbell suitcase carry"] },
  // The PPLPPL plan's kettlebell and dumbbell lifts — see `data/plans.ts`.
  { id: "double_kb_press", name: "Double KB overhead press", patterns: ["vertical_push"], autoSelect: false, increment: 4, perHand: true, startWeight: 8,
    cue: "Both bells in the rack. Ribs down, press straight up.", aliases: ["double kb press", "double kettlebell press", "double kettlebell overhead press", "double kettlebell military press"] },
  { id: "deficit_push_up", name: "Deficit push-up", patterns: ["horizontal_push"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Hands on two dumbbells. Chest sinks below your hands.", aliases: ["deficit pushup", "push-up on dumbbells", "dumbbell push up"] },
  { id: "turkish_get_up", name: "KB Turkish get-up", sides: true, patterns: ["vertical_push"], range: { min: 1, max: 2 }, autoSelect: false, increment: 4, startWeight: 8,
    cue: "Eyes on the bell, arm straight, all the way up and back down.", aliases: ["turkish get-up", "tgu", "get up", "get-up", "kettlebell get up"] },
  { id: "db_bent_over_row", name: "DB bent-over row", patterns: ["horizontal_pull"], autoSelect: false, increment: 2.5, perHand: true,
    cue: "Both arms at once. Flat back, pull to the hips.", aliases: ["two arm dumbbell row", "dumbbell bent over row", "bent over dumbbell row"] },
  { id: "kb_high_pull", name: "KB high pull", patterns: ["horizontal_pull"], autoSelect: false, increment: 4, startWeight: 12,
    cue: "Hips drive the bell; the elbow pulls it back, high and close.", aliases: ["kettlebell high pull", "kettlebell sumo high pull"] },
  { id: "twisting_knee_raise", name: "Hanging knee raise with a twist", patterns: ["abs"], autoSelect: false, increment: 1, bodyweight: true, holds: true,
    cue: "Knees up toward one side, then the other.", aliases: ["twisting hanging knee raise", "oblique hanging knee raise", "hanging oblique raise"] },
  { id: "single_leg_ext", name: "Single-leg knee extension", sides: true, patterns: ["quads"], autoSelect: false, increment: 5,
    cue: "One leg at a time, same weight both sides.", aliases: ["single-leg extension", "single leg extension", "one leg extension", "single leg knee extension"] },
  { id: "double_kb_front_squat", name: "Double KB front squat", patterns: ["squat"], autoSelect: false, increment: 4, perHand: true, startWeight: 12,
    cue: "Both bells in the rack, elbows under them. Hips drop straight down.", aliases: ["double kettlebell front squat", "kettlebell front squat"] },
  // Kettlebell Flow's one-bell lifts — see `data/plans.ts`.
  { id: "kb_single_leg_rdl", name: "Single-leg KB Romanian deadlift", sides: true, patterns: ["hinge", "hamstrings"], autoSelect: false, increment: 4, startWeight: 8,
    cue: "One bell, in the hand opposite the standing leg. Hips square.",
    aliases: ["one-leg kb deadlift", "single leg kettlebell deadlift", "single arm single leg deadlift", "one-arm, one-leg kb deadlift", "kettlebell single leg rdl", "kb single leg rdl"] },
  // Marched with high knees, forward and back. A minute each side, every set:
  // the bell gets heavier, the minute stays.
  { id: "kb_suitcase_carry", name: "KB suitcase carry", sides: true, patterns: ["carry", "abs"], movements: ["carry", "lateral_stability"], muscles: ["forearms", "obliques"],
    autoSelect: false, increment: 4, timed: true, seconds: { from: 60, to: 60, step: 5 }, startWeight: 12,
    aliases: ["kettlebell suitcase carry", "one arm kettlebell carry", "suitcase walk", "suitcase march", "high knee carry"] },
  ...libraryLifts,
  { id: "db_squat_press_combo", name: "DB front squat and press combo", autoSelect: false,
    patterns: ["squat"], movements: ["squat", "vertical_press"], muscles: ["quads", "glutes", "shoulders", "triceps"],
    range: COMBO, perHand: true, increment: 2.5, startWeight: 2.5, aliases: ["dumbbell squat press combo", "squat and shoulder press combo"],
    cue: "Use your press weight. Finish all squats before the presses.",
    combo: { moves: [
      { id: "db_front_squat", short: "Squat", setup: "Weights at shoulders", line: "Keep your heels down and stand fully between reps." },
      { id: "db_shoulder", short: "Press", setup: "Stand tall", line: "Press from your shoulders without dipping your knees or arching your back." },
    ] } },
];

/** Frozen batch: Kettlebell Flow's one-bell lifts, new in save version 27. */
export const KB_FLOW_IDS = ["kb_single_leg_rdl", "kb_suitcase_carry"];

/** Frozen batch: glute work for home, new in save version 32. They start in the library. */
export const GLUTE_IDS = ["single_leg_glute_bridge", "kb_hip_thrust", "side_lying_leg_raise", "bw_bulgarian"];

/** Frozen batch: the PPLPPL plan's lifts, new in save version 22. */
export const PPLPPL_IDS = [
  "double_kb_press", "deficit_push_up", "turkish_get_up", "db_bent_over_row", "kb_high_pull",
  "twisting_knee_raise", "single_leg_ext", "double_kb_front_squat",
];

/** Frozen batch: the handstand and its steps, new in save version 24. */
export const HANDSTAND_IDS = ["tripod_knees_elbows", "tripod_headstand", "wall_walk", "wall_handstand", "handstand"];

/** Frozen batch: the L-sit, the bridge and their levels, new in save version 35. */
export const SKILL_IDS = ["support_hold", "tuck_lsit", "one_leg_lsit", "lsit", "reverse_tabletop", "block_bridge", "full_bridge", "crow_prep", "one_foot_crow", "crow",
  "tuck_front_lever", "adv_tuck_front_lever", "one_leg_front_lever", "front_lever",
  "chest_to_bar", "straight_bar_dip", "negative_muscle_up", "muscle_up"];

/** Frozen batch: the pistol squat and its steps, new in save version 33. */
export const PISTOL_IDS = ["assisted_pistol", "rolling_pistol", "balance_pistol", "pistol_squat"];

/** Frozen batch: the back from the floor, new in save version 36. */
export const FLOOR_BACK_IDS = ["superman"];

/** What a list says under a combo's name, wherever it is offered. */
export const comboNote = (exercise: Exercise | undefined): string | undefined =>
  exercise?.combo ? `Combo: ${exercise.combo.moves.length} moves, one set` : undefined;

/** A combo's moves, each with the name of the exercise it is. */
export const comboMoves = (exercise: Exercise | undefined): (ComboMove & { name: string })[] =>
  (exercise?.combo?.moves ?? []).map((move) => ({ ...move, name: byId(move.id)?.name ?? move.short }));

/** Frozen batch: the shoulder triple's other two moves as lifts of their own, new in save version 41. */
export const COMBO_MOVE_IDS = ["cable_front_raise", "cable_reverse_fly"];

export function comboMembership(id: string): string | undefined {
  const parent = EXERCISES.find(e => e.combo?.moves.some(move => move.id === id));
  return parent ? `Part of ${fullName(byId(parent.id)?.name ?? parent.name)}` : undefined;
}

/** Only the original combo participates in the version 39 migration. */
export const FIRST_COMBO_IDS = ["shoulder_triple"];
export const COMBO_IDS = EXERCISES.filter(e => e.combo).map(e => e.id);

/** Frozen batch: the one-arm dumbbell preacher curl, new in save version 40. */
export const PREACHER_IDS = ["db_preacher_curl"];

/** Frozen batch: the steps to a pull-up, new in save version 21. */
export const PULLUP_STEP_IDS = ["scap_pullup", "pullup_negative"];

/** Frozen batch for save migration: new library entries must not clutter old catalogues. */
export const MOVEMENT_EXPANSION_IDS = [
  "wall_push_up", "incline_push_up", "knee_push_up", "decline_push_up", "sit_to_stand", "supported_squat",
  "dead_bug", "bird_dog", "db_front_squat", "kb_deadlift", "ball_hamstring_curl", "suspension_row", "farmer_carry", "suitcase_carry",
];

/**
 * The starting catalogue: what the starting program names, plus a common
 * alternative or two for each job, so every slot has something to swap to.
 * "Each job" means each slot's movement type: a slot only offers exercises of
 * its own type, so a leg curl is no alternative for a Hinge slot. Beyond
 * that, the machines and moves found in any gym — a pec deck, a push-up, a
 * crunch — so the lifts most people already do are there from the start.
 *
 * Everything else in `EXERCISES` above is the *library* — not in your
 * catalogue, but one tap away from the + on each group. The app opens with
 * a short list rather than every variation it knows, and grows only where
 * you decide it should.
 *
 * This is a starting point, not a rule. It seeds `hidden` on first launch —
 * and, for a lift added in an update, once on that update — and is never
 * consulted again, so anything you add stays added.
 */
export const LEAN: string[] = [
  // Push — the program's presses, plus one or two to swap to for each
  "db_bench",
  "bench",
  "incline_db_press",
  "db_shoulder",
  "machine_shoulder",
  "cable_crossover",
  "cable_fly",
  "lateral_raise",
  "dips",
  "pushdown",
  "overhead_ext",
  "push_up",
  "incline_push_up",
  "pec_deck",
  "cable_lateral_raise",
  "db_shrug",
  "rope_pushdown",
  // Pull
  "pullup",
  "lat_pulldown",
  "bb_row",
  "machine_row",
  "db_row",
  "cable_row",
  "face_pull",
  "bb_curl",
  "db_curl",
  "hammer_curl",
  "tbar_row",
  "preacher_curl",
  // Legs
  "back_squat",
  "goblet_squat",
  "leg_press",
  "rdl",
  "db_rdl",
  "bulgarian",
  "walking_lunge",
  "split_squat",
  "leg_ext",
  "leg_curl",
  "calf_raise",
  "smith_squat",
  "glute_bridge",
  "seated_leg_curl",
  "hip_abduction",
  // Core
  "dead_hang",
  "hanging_leg_raise",
  "ab_machine",
  "machine_crunch",
  "cable_crunch",
  "plank",
  "dead_bug",
  "farmer_carry",
  "crunch",
  "ab_wheel",
];

/** Built-in lifts that start in the library — everything not in `LEAN`. */
export const leanHiddenExercises = (): string[] =>
  EXERCISES.filter((e) => !LEAN.includes(e.id)).map((e) => e.id);

/**
 * Which muscle group a pattern belongs to. The library browses by muscle —
 * you look under Shoulders for an overhead press — while slots still match on
 * the finer pattern underneath.
 */
const GROUP_BY_PATTERN: Record<Pattern, Group> = {
  horizontal_push: "chest",
  chest_iso: "chest",
  vertical_push: "shoulders",
  horizontal_pull: "back",
  vertical_pull: "back",
  squat: "quads",
  hinge: "hamstrings",
  lunge: "quads",
  quads: "quads",
  hamstrings: "hamstrings",
  calves: "calves",
  shoulders: "shoulders",
  biceps: "arms",
  triceps: "arms",
  abs: "core",
  carry: "core",
  jump: "explosive",
};

export const GROUP_LABEL: Record<Group, string> = {
  chest: "Chest",
  back: "Back",
  shoulders: "Shoulders",
  arms: "Arms",
  quads: "Quads & squats",
  hamstrings: "Hamstrings & hinge",
  calves: "Calves",
  core: "Core",
  explosive: "Explosive",
};

/** The order groups appear in the library. */
export const GROUP_ORDER: Group[] = [
  "chest",
  "back",
  "shoulders",
  "arms",
  "quads",
  "hamstrings",
  "calves",
  "core",
  "explosive",
];

/** The group an exercise belongs to, taken from its first pattern. */
export const groupOf = (ex: Exercise): Group =>
  ex.group ?? GROUP_BY_PATTERN[ex.patterns[0]];

/**
 * How the exercise list is browsed: the split you train in. Worked out from
 * movement types, with display overrides where slot compatibility is misleading.
 * Shoulder accessories such as face pulls belong to Pull.
 */
export type Category = "push" | "pull" | "legs" | "hinge" | "carry" | "core";

export const CATEGORY_LABEL: Record<Category, string> = {
  push: "Push", pull: "Pull", legs: "Legs", hinge: "Hinge", carry: "Carry", core: "Core",
};

/** Display groups come from movement tags, never from convenient workout slots. */
export const categoriesOf = (ex: Exercise): Category[] =>
  [...new Set(ex.categories ?? discoveryCategories(ex))];

/** Whether an exercise counts as a given movement type. */
export const isPattern = (ex: Exercise, pattern: Pattern): boolean =>
  ex.patterns.includes(pattern);

/** Human-readable heading for each pattern, used by the exercise library. */
export const PATTERN_LABEL: Record<Pattern, string> = {
  horizontal_push: "Horizontal press",
  chest_iso: "Chest isolation",
  vertical_push: "Vertical press",
  horizontal_pull: "Horizontal pull",
  vertical_pull: "Vertical pull",
  squat: "Squat",
  hinge: "Hinge",
  lunge: "Lunge",
  quads: "Quads",
  hamstrings: "Hamstrings",
  calves: "Calves",
  shoulders: "Shoulders",
  biceps: "Biceps",
  triceps: "Triceps",
  abs: "Abs",
  carry: "Carry",
  jump: "Explosive",
};

export const PATTERN_ORDER: Pattern[] = [
  "horizontal_push",
  "chest_iso",
  "vertical_push",
  "horizontal_pull",
  "vertical_pull",
  "squat",
  "hinge",
  "lunge",
  "quads",
  "hamstrings",
  "calves",
  "shoulders",
  "biceps",
  "triceps",
  "abs",
  "carry",
  "jump",
];

/**
 * Small muscles do their best work on ten reps or more: six heavy reps on a
 * pushdown or a crunch is all strain and little growth. An exercise counts by
 * its main movement type, so dips and close-grip bench — presses first,
 * triceps second — can still go down to six, and so can chin-ups. Chest
 * flies and leg extensions are the same kind of work for bigger muscles, so
 * they count too. Planks and other timed holds keep their seconds. A lift
 * with a `range` of its own uses that instead.
 */
const HIGH_REP_PATTERNS: Pattern[] = ["triceps", "biceps", "shoulders", "calves", "abs", "chest_iso", "quads"];

export const highReps = (ex: Exercise): boolean =>
  !ex.timed && !ex.unloaded && HIGH_REP_PATTERNS.includes(ex.patterns[0]);

/**
 * Exercises you have added, kept here so `byId` resolves them everywhere
 * without threading session state through every call site. The store keeps
 * this in sync; nothing else should write to it.
 */
let customExercises: Exercise[] = [];

export const setCustomExercises = (list: Exercise[]) => {
  customExercises = list;
};

/**
 * Your changes to an exercise — its name, its weight step, where it starts — kept apart from
 * the definition, so a built-in keeps its id and history and its original
 * values stay underneath. Kept in sync by the store, like the custom list.
 */
/**
 * `steps`: counted in the machine's own numbered steps (1, 2, 3 on the
 * stack), not in a weight; it then moves one step at a time.
 */
export type ExerciseEdit = { name?: string; increment?: number; startWeight?: number; steps?: boolean };

let exerciseEdits: Record<string, ExerciseEdit> = {};

export const setExerciseEdits = (edits: Record<string, ExerciseEdit>) => {
  exerciseEdits = edits;
};

/** An exercise as you have it: its definition with your edits on top. */
export const withEdits = (ex: Exercise): Exercise => {
  const edit = exerciseEdits[ex.id];
  return edit ? { ...ex, ...edit } : ex;
};

export const byId = (id: string): Exercise | undefined => {
  // A ladder's goal on its own (see `plainId`): the goal exercise, under its second id.
  if (isPlain(id)) {
    const goal = byId(baseId(id));
    return goal && { ...goal, id };
  }
  const ex = EXERCISES.find((e) => e.id === id) ?? customExercises.find((e) => e.id === id);
  return ex && withEdits(ex);
};

/** Every ladder's goal as a plain exercise of its own: "Pull-up" beside "Pull-up ladder". */
export const plainExercises = (): Exercise[] =>
  ladderIds().flatMap((id) => {
    const plain = byId(plainId(id));
    return plain && plain.enabled !== false && !plain.restricted ? [plain] : [];
  });

/**
 * A name as it reads mid-sentence: "First go at the DB bench press." Lower
 * case, but the gym's shorthand keeps its capitals — DB, BB, KB.
 */
export const inSentence = (name: string) =>
  name.replace(/\S+/g, (word) => (/^[A-Z]{2,}$/.test(word) ? word : word.toLowerCase()));
