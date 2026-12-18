/**
 * The first run's films, second making (17 December 2026; four, then a
 * fifth on the plan the same day): about
 * twelve seconds each, played in the app as one run, one after the other.
 *
 * The words are the picture: each sentence stands big on the page and its
 * words come up as they are said. Over them the app's own shapes, in its
 * own colours with its line of ink, moving on the voice's beats
 * (`art`, drawn in FirstRun.tsx). No clay figure, no props.
 *
 * (A first try on 17 December was black and white with the clay figure in
 * grey for two of them; the user didn't like the pictures, and asked for
 * colour back and for more art.)
 *
 * The first making (src/chapters.ts) ran 35 to 48 seconds a film, in
 * colour, a clay picture with its props for every sentence and a caption
 * under it: too long, and it stopped and started.
 *
 * One take a film: `npm run voice -- --run=<id> --voice=<id>`, its
 * timings in public/voice/first-run.json.
 */

/** `say`: the line as the voice gets it, when that differs from what is shown (a [pause] tag). */
export type RunScene = { id: string; line: string; say?: string };
/**
 * What moves over the words: a week of circles filling; the three days'
 * shapes, each taking the page in its colour; a weight on a track, heaved,
 * swung, then moved with control; the plan as a stack of cards, moved,
 * paused, changed and added to, then a second plan beside it (the fifth
 * film, 17 December 2026, when plans could be made and switched between);
 * a line that learns to flow, a workout
 * with mobility at both ends, and someone getting up from a couch.
 */
export type Art = "week" | "days" | "plan" | "weight" | "move";
export type RunFilm = { scenes: RunScene[]; art: Art; /** Seconds after the last word, for what happens then. */ after?: number };

export const FILMS = {
  every: {
    art: "week",
    // The week slides on into the next.
    after: 0.5,
    scenes: [
      { id: "aim", line: "Aim to make the gym a daily habit." },
      { id: "lot", line: "Some days you'll do a lot." },
      { id: "nothing", line: "Some days, almost nothing." },
      { id: "both", line: "Both count." },
      { id: "went", line: "What matters is that you went." },
    ],
  },
  split: {
    art: "days",
    scenes: [
      { id: "works", line: "Every day works because each day is different." },
      { id: "push", line: "Day one, you push." },
      { id: "pull", line: "Day two, you pull." },
      { id: "legs", line: "Day three, legs." },
      { id: "rest", line: "While one muscle group works, the others get some rest." },
      { id: "over", line: "Then it starts over." },
    ],
  },
  plan: {
    art: "plan",
    scenes: [
      { id: "yours", line: "This plan is yours." },
      { id: "move", line: "Move a day. Pause one. Change what's in it." },
      { id: "add", line: "Add your own workouts to the turn." },
      { id: "another", line: "Or make another plan, and switch whenever you like." },
    ],
  },
  control: {
    art: "weight",
    scenes: [
      { id: "much", line: "It's not about how much you lift." },
      { id: "control", line: "It's about control." },
      { id: "swing", line: "No swinging. No momentum." },
      { id: "lighter", line: "Lift lighter. Focus on form." },
      { id: "stronger", line: "Get stronger. Stay injury-free." },
    ],
  },
  well: {
    art: "move",
    // After the last word, the soundtrack itself: a groan, the knees, and one more.
    after: 4.3,
    scenes: [
      { id: "only", line: "Getting in shape isn't only lifting." },
      { id: "also", line: "It's also moving well." },
      { id: "opens", line: "So every workout opens with mobility, and ends with a stretch." },
      { id: "couch", line: "And one day, you'll get up from the couch without the soundtrack." },
    ],
  },
} satisfies Record<string, RunFilm>;

export type RunId = keyof typeof FILMS;
