/**
 * What the voice says during a routine, so it can be followed with the phone
 * on the floor. Recorded once by `npm run voice-lines` (scripts/voice-lines.mjs)
 * into assets/voice, in the intro film's voice; a line with no recording is a
 * chime instead, as before.
 *
 * Keys: `go`, `paused`, the moments of a hold (`VARIANTS`), `pun:<move>`,
 * `first:<routine>`, `done:<routine>`, `next:<move>` for each move of a
 * spoken routine, `form:<n>`, the reminders said arriving on a lift, and
 * `quip:<say>:<n>`, the line after a lift's last set.
 *
 * The voice's tone is in data/voice.ts: cheeky about the lifting, never
 * about the person.
 */

export type Outcome = "hit" | "miss" | "drop";

/**
 * Which list answers a lift. A hit that starts a reload, or finishes one,
 * gets its own: those are the moments the philosophy is easiest to say.
 */
export type Say = Outcome | "reload" | "owned";

/**
 * After the last circle is filled: how that exercise went. Shown, and said
 * in your ear (see `quipKey`), so each one has to land on
 * first hearing: short, plain, nothing to work out mid-set.
 */
export const OUTCOME_LINES: Record<Say, string[]> = {
  hit: [
    "Owned, not borrowed.",
    "Slow and clean. That's the flex.",
    "No swing, no bounce. Lovely.",
    "Clean reps. The ego is sulking.",
    "Felt every rep? They all counted.",
    "Smooth. Like butter.",
    "That's how it's done.",
    "Control. Nailed it.",
  ],
  miss: [
    "Honest count. Respect.",
    "You stopped when the form did. Smart.",
    "A clean miss beats a dirty rep.",
    "Fewer, but cleaner.",
    "No ego reps. Nice.",
    "The weight won this round. Next time.",
  ],
  drop: [
    "Lighter. Now own it.",
    "Ego check. The muscle doesn't mind.",
    "Lighter is how you get heavier.",
    "Less weight, better reps.",
    "Back off, lock in.",
  ],
  reload: [
    "You climbed. Now own it.",
    "Same weight, slower. That's where it sticks.",
    "Heavy enough. Now make it boring.",
    "Two steps up. Prove it.",
  ],
  owned: [
    "Owned. Next plate.",
    "That weight is yours now.",
    "Earned, not borrowed. Up you go.",
    "Proved it. Add a little.",
  ],
};

/** Which of `count` a seed lands on: the index `pickLine` picks. */
export const pickIndex = (count: number, seed: string): number => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h) % count;
};

/** The routines with a voice. Daily first; the rest keep their chimes. */
export const SPOKEN_ROUTINES = ["daily", "daily_quick"];

/** A move's name as said aloud, where the written one reads badly. */
export const SAID_NAME: Record<string, string> = {
  hip_switch: "ninety-ninety hip switches",
  cat_cow: "cat-cow",
  worlds_greatest: "world's greatest stretch",
  hip_ir: "seated hip internal rotation. Left and right, in turn",
};

/**
 * The moments of a hold, a few ways each, so a routine never sounds like a
 * recording on repeat. The count-in stays one line: you set your timing by it.
 */
export const VARIANTS = {
  switch: ["switch", "switch:1", "switch:2"],
  halfway: ["halfway", "halfway:1", "halfway:2"],
  left15: ["left15", "left15:1", "left15:2"],
} as const;

/**
 * A pun for the last fifteen seconds of a move, by its picture id: said
 * about one time in three in place of the plain line, so it still makes you
 * smile in week three. Never in place of anything you need to hear.
 */
export const PUNS: Record<string, string> = {
  dead_hang: "Hang in there.",
  downward_dog: "Good dog.",
  childs_pose: "Officially, a nap.",
  goblet_hold: "Sit tight.",
};
const PUN_ODDS = 3;

/** Holds this long or longer hear "halfway" and the last fifteen seconds. */
export const TALKED_THROUGH = 45;

/** One of a moment's lines, chosen by a seed (see `pickLine`). */
export const variant = (moment: keyof typeof VARIANTS, seed: string): string =>
  VARIANTS[moment][pickIndex(VARIANTS[moment].length, seed)];

/** What to say with fifteen seconds left: now and then the move's pun, else a plain line. */
export const fifteenLeft = (picture: string, seed: string): string =>
  PUNS[picture] && pickIndex(PUN_ODDS, `pun:${seed}`) === 0 ? `pun:${picture}` : variant("left15", seed);

/** The spoken key of an after-lift line: the one `pickLine` shows, by the same seed. */
export const quipKey = (say: Say, seed: string): string => `quip:${say}:${pickIndex(OUTCOME_LINES[say].length, seed)}`;

export const LINES: Record<string, string> = {
  go: "Three, two, one, go.",
  switch: "Switch sides.",
  "switch:1": "Other side.",
  "switch:2": "And the other side.",
  halfway: "Halfway.",
  "halfway:1": "Halfway there.",
  "halfway:2": "Half done.",
  left15: "Fifteen seconds.",
  "left15:1": "Fifteen to go.",
  "left15:2": "Last fifteen.",
  ...Object.fromEntries(Object.entries(PUNS).map(([id, line]) => [`pun:${id}`, line])),
  ...Object.fromEntries(
    (Object.entries(OUTCOME_LINES) as [Say, string[]][]).flatMap(([say, lines]) =>
      lines.map((line, i) => [`quip:${say}:${i}`, line]),
    ),
  ),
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
