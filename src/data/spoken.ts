/**
 * What the voice says during a routine, so it can be followed with the phone
 * on the floor. Recorded once by `npm run voice-lines` (scripts/voice-lines.mjs)
 * into assets/voice, in the intro film's voice; a line with no recording is a
 * chime instead, as before.
 *
 * Keys: `go`, `switch`, `halfway`, `paused`, `first:<routine>`,
 * `done:<routine>`, `next:<move>` for each move of a spoken routine, and
 * `form:<n>`, the reminders said arriving on a lift.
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
  // Arriving on a lift, before its first set: the house rule (data/form.ts),
  // one reminder a card, taking turns, so it never becomes a recording.
  "form:0": "Two seconds down. One second pause. Then up, with control.",
  "form:1": "Slow on the way down. Pause where it's hardest.",
  "form:2": "Breathe out as you push.",
  "form:3": "Feel the muscle, not the weight.",
  "form:4": "Clean reps only. Leave the ego at the door.",
};

/** The form reminders, in the order they take turns. */
export const FORM_LINES = ["form:0", "form:1", "form:2", "form:3", "form:4"] as const;

/** "Next: wide stance." — and, for a move done on each side, which goes first. */
export const nextLine = (name: string, perSide?: boolean): string =>
  `Next: ${name}.${perSide ? " Left side first." : ""}`;
