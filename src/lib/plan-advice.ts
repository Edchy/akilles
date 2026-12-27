/**
 * Ask Klay: a placeholder (17 December 2026), to settle where it sits and
 * how it is used before anything is built behind it.
 *
 * Where: a button under Add a workout on Plan, with a spark on it (27
 * December 2026). The small round "?" beside the plan's name, where it
 * was, is how Plan works now (`PlanHelpSheet`).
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
 * Nothing here talks to a model yet. `REQUESTS` is what the sheet offers to
 * start from, the types are what it would send and get, and `askKlay` says
 * it is not built. (It replaces "A plan made for you", a button on Plan
 * that would have made a whole plan from four questions: tried the same
 * day and dropped. One plan, changed by asking, is simpler.)
 */

/**
 * Quick requests, on the sheet as buttons: pressed, one is in the field to
 * send as it is or to change first. Two kinds, as the two things Klay is
 * asked for: a workout made, and the plan changed for a goal or a need.
 */
export const REQUESTS: { title: string; asks: string[] }[] = [
  {
    title: "Make a workout",
    asks: ["A 30-minute workout for the whole body.", "A day of only mobility.", "A core workout I can do at home."],
  },
  {
    title: "Change my plan",
    asks: ["Make every workout shorter.", "I want stronger legs.", "My shoulder hurts on overhead presses.", "I only have kettlebells this month."],
  },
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
