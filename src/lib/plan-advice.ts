/**
 * Ask Klay: a placeholder (17 December 2026), to settle where it sits and
 * how it is used before anything is built behind it.
 *
 * Where: a small round "?" beside the plan's name at the top of Plan,
 * like a help button: there on every plan, out of the list's way. (First
 * a wide button under the list: too much room for what it is.)
 *
 * How: it opens a sheet with one field. You type, or hold the microphone
 * and talk. An assistant answers in a line or two and shows the change it
 * would make as a short list ("Add a workout, Mobility, between Push day
 * and Pull day: hips, shoulders, spine"). Nothing changes until you press
 * Do it; Not that lets you say it another way. After Do it the sheet
 * closes, the plan shows the change, and Undo is under the list as for any
 * other edit.
 *
 * What it may do is what Edit can do, and nothing else: add, remove, move
 * and rename workouts; add, remove and swap exercises, from Klay's own
 * list. It never touches weights or history.
 *
 * Nothing here talks to a model yet. `EXAMPLES` is what the sheet offers to
 * start from, the types are what it would send and get, and `askKlay` says
 * it is not built. (It replaces "A plan made for you", a button on Plan
 * that would have made a whole plan from four questions: tried the same
 * day and dropped. One plan, changed by asking, is simpler.)
 */

/** Things to ask, shown on the sheet to start from. */
export const EXAMPLES: string[] = [
  "Add a day of only mobility between Push and Pull.",
  "I only have 30 minutes on Fridays.",
  "My shoulder hurts on overhead presses. What can I do instead?",
  "I have two kettlebells at home. Use them.",
];

/** One change the assistant proposes, in words, as the sheet lists it. */
export type Proposal = { summary: string; steps: string[] };

/** What was asked, typed or spoken: speech arrives as text. */
export type Asked = { text: string; spoken: boolean };

/** The assistant's answer: a line or two, and a change to say yes to, when there is one. */
export type Answer = { reply: string; proposal?: Proposal };

/** Not built yet. */
export const askKlay = async (_asked: Asked): Promise<Answer> => {
  throw new Error("Ask Klay is not built yet.");
};
