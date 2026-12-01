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
  /** The tempo, short, for the lift card: down, pause, up. */
  tempo: [
    { mark: "↓", say: "2 s down" },
    { mark: "•", say: "1 s pause" },
    { mark: "↑", say: "up with control" },
  ],
  /** The whole rule, in a sentence or two. */
  rule: "Two seconds down, a one-second pause where it's hardest, then up with control. Breathe out as you push.",
  /** Which reps count. */
  clean: "Only count the clean reps: slow, paused and felt in the muscle. Fewer clean reps beat more sloppy ones.",
  /** Why, in one line. */
  ego: "Light and slow beats heavy and sloppy. Leave your ego at the door.",
} as const;
