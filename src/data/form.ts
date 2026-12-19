/**
 * How every rep is done in Klay: the house rule, said the same way wherever
 * it is said — the onboarding, the lift card, the guides, the voice.
 *
 * Quality over quantity is the point of the app (December 2026). The weight
 * is whatever lets every rep be slow, paused and felt; a rep swung or
 * bounced doesn't count, and a lighter weight done this way is the one that
 * grows the muscle. Forget the ego: if you want to look strong in the gym,
 * Klay is not for you.
 */
export const FORM = {
  /**
   * The tempo, short, for the lift card — "up" and "down" are the weight's
   * (your body's, lifting yourself): a pushdown's weight goes up as your
   * hands go down. In the order the lift starts: see `tempoFor`.
   */
  tempo: {
    down: { mark: "↓", say: "2 s down" },
    pause: { mark: "•", say: "1 s pause" },
    up: { mark: "↑", say: "up with control" },
  },
  /** The whole rule, in a sentence or two. */
  rule: "Up with control, a one-second pause where it's hardest, and two seconds down. A squat starts with the way down, a pull-up with the way up. Breathe out a little as you push, never all your air: stomach and glutes stay tight the whole rep.",
  /** Which reps count. */
  clean: "Only count the clean reps: slow, paused and felt in the muscle. Fewer clean reps beat more sloppy ones.",
  /** Why, in one line. */
  ego: "Light and slow beats heavy and sloppy. Leave your ego at the door.",
} as const;

/**
 * Lifts that start at the top, with the weight held up — a bench press
 * unracked, a squat standing, a push-up at arm's length — and so go down
 * first. Everything else starts at the bottom and goes up first: a pull-up
 * from the hang, a curl, a row, a pushdown.
 */
const DOWN_FIRST_PATTERNS = ["horizontal_push", "squat", "lunge"];
const DOWN_FIRST = new Set([
  // Hinges from standing, not from the floor.
  "rdl", "db_rdl", "kb_rdl", "good_morning", "single_leg_rdl", "kb_single_leg_rdl",
  // Arms straight to start.
  "skullcrusher", "overhead_ext", "bench_dip", "db_fly", "incline_db_fly", "db_pullover",
  // Lowering is the whole point, or the first half.
  "nordic_curl", "pullup_negative", "ab_wheel", "decline_situp",
]);
/** In a down-first pattern, but starting at the bottom. */
const UP_FIRST = new Set(["sit_to_stand", "step_up"]);

export const downFirst = (exercise: { id: string; patterns: readonly string[] }): boolean =>
  DOWN_FIRST.has(exercise.id) || (DOWN_FIRST_PATTERNS.includes(exercise.patterns[0]) && !UP_FIRST.has(exercise.id));

/** A lift's tempo, in the order its reps go. */
export const tempoFor = (exercise: { id: string; patterns: readonly string[] }) => {
  const { down, pause, up } = FORM.tempo;
  return downFirst(exercise) ? [down, pause, up] : [up, pause, down];
};
