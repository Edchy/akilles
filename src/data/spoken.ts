/**
 * What the voice says during a routine, so it can be followed with the phone
 * on the floor. Recorded once by `npm run voice-lines` (scripts/voice-lines.mjs)
 * into assets/voice, in the intro film's voice; a line with no recording is a
 * chime instead, as before.
 *
 * Keys: `go`, `switch`, `halfway`, `paused`, `first:<routine>`,
 * `done:<routine>`, and `next:<move>` for each move of a spoken routine.
 */

/** The routines with a voice. Daily first; the rest keep their chimes. */
export const SPOKEN_ROUTINES = ["daily", "daily_quick"];

/** A move's name as said aloud, where the written one reads badly. */
export const SAID_NAME: Record<string, string> = {
  hip_switch: "ninety-ninety hip switches",
  cat_cow: "cat-cow",
  worlds_greatest: "world's greatest stretch",
};

export const LINES: Record<string, string> = {
  go: "Three, two, one, go.",
  switch: "Switch sides.",
  halfway: "Halfway.",
  paused: "Paused.",
  "first:daily": "Daily. First: cat-cow.",
  "done:daily": "That's Daily done. Nice work.",
  "first:daily_quick": "Quick daily. First: cat-cow.",
  "done:daily_quick": "That's Quick daily done. Nice work.",
};

/** "Next: wide stance." — and, for a move done on each side, which goes first. */
export const nextLine = (name: string, perSide?: boolean): string =>
  `Next: ${name}.${perSide ? " Left side first." : ""}`;
