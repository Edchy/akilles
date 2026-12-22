/**
 * The first run's five ideas, said before the first workout: why every day,
 * why push, pull and legs, why light and slow, that it is more than lifting,
 * and how a card works.
 *
 * Each is meant as a short film with the voice in it (`clip`): `voice` is
 * what the voice says, written to be heard, and is the script to record
 * from. Until a film exists its page shows a still, and `words` — a few
 * lines that carry the idea with the sound off, which stay under the film
 * once there is one.
 *
 * The four films were made a second time on 17 December 2026: about twelve
 * seconds each, the words big on the page and the app's shapes moving over them (video/src/first-run.ts).
 *
 * Klay is a push, pull, legs app, on purpose: the goal is to come every day
 * (decided 15 December 2026; before, the split was one choice of several).
 */
export type Idea = {
  id: "every" | "split" | "plan" | "less" | "well" | "cards";
  title: string;
  /** On the page, short: the idea with the sound off. */
  words: string;
  /** The script for the voice. */
  voice: string;
  /** What the film shows, for whoever makes it. */
  shows: string;
};

export const FIRST_RUN: Idea[] = [
  {
    id: "every",
    title: "Every day.",
    words: "Klay asks you to go to the gym every day. It doesn't have to be a full workout. Twenty minutes counts. So does only the treadmill, or only the stretch.",
    voice:
      "Aim to make the gym a daily habit. Some days you'll do a lot. Some days, almost nothing. Both count. What matters is that you went.",
    shows: "A week of seven circles, each filled in a day's colour as the voice goes; then the week slides on into the next.",
  },
  {
    id: "split",
    title: "Push. Pull. Legs.",
    words: "Each day trains different muscles, so the others get to rest. Push is chest, shoulders and triceps. Pull is back and biceps. Legs is squats and hip hinges. Then it starts over.",
    voice:
      "Every day works because each day is different. Day one, you push. Day two, you pull. Day three, legs. While one muscle group works, the others get some rest. Then it starts over.",
    shows: "The three shapes: each day takes the whole page in its colour and does its move, then they take turns.",
  },
  {
    // The fifth film, made 17 December 2026, when a plan could be paused in
    // and added to and more plans made: push, pull, legs is where you start,
    // and this says the plan is yours from there.
    id: "plan",
    title: "The plan is yours.",
    words: "Move a workout, pause one, change what's in it, or add your own. You can make another plan too, and switch between them whenever you like.",
    voice:
      "This plan is yours. Move a day. Pause one. Change what's in it. Add your own workouts to the turn. Or make another plan, and switch whenever you like.",
    shows: "The three days stack up as cards: one moved, one paused and grey, one changed, a new one added, the turn running down them; then a second plan beside the first.",
  },
  {
    id: "less",
    title: "Stronger, with less weight.",
    words: "Use a weight you can control completely: two seconds down, a one-second pause, and up without swinging. When you control every rep, the weight goes up.",
    voice:
      "It's not about how much you lift. It's about control. No swinging. No momentum. Lift lighter. Focus on form. Get stronger. Stay injury-free.",
    shows: "A weight on a track: too big and heaved, then swung, then small and gliding between two guides, and growing.",
  },
  {
    id: "well",
    title: "Move well.",
    words: "Klay is also about moving well. Every workout starts with easy cardio and mobility, and ends with a stretch.",
    voice:
      "Getting in shape isn't only lifting. It's also moving well. So every workout opens with mobility, and ends with a stretch. And one day, you'll get up from the couch without the soundtrack.",
    shows: "A stiff line that learns to flow; a workout with mobility at both ends; someone getting up from a couch, with the groan, the knees and the rest.",
  },
  {
    id: "cards",
    // Not shown since 17 December 2026: the tour on the first workout says
    // this on the real card (`components/tour.tsx`). Its film is
    // archive/experiments/app-trials/assets/video/first-run-cards.mp4 (kept on
    // disk, out of git), should it be wanted again.
    title: "One card at a time.",
    words: "Each exercise is a card, and you see one card at a time. One thing on the screen, so all your focus goes to doing it well. Tap a circle after each set. Did fewer reps than the number? Tap again until it shows what you did. Then swipe to the next card.",
    voice:
      "In Klay, every exercise is a card, and you only ever see one. That's on purpose. One thing on the screen means one thing on your mind: this exercise, done as well as you can do it. Not the next one, not the whole list. After every set, tap a circle. If you did fewer reps than the number says, tap it again until it shows what you actually did. That isn't failing. It means you counted honestly, and Klay uses it to set next time. Done with a card? Swipe to the next one. And if there's a card you're not doing today, swipe past it. It just isn't counted.",
    shows: "A real screen recording of one lift card: a circle tapped, tapped again to lower the number, the card swiped away.",
  },
];

/**
 * The first five ideas as one film, a little over a minute: each hands its
 * last shape on to the next and one beat runs under them all
 * (video/src/FirstRun.tsx, `Run`). `FIRST_CHAPTERS` is where each idea
 * starts in it, in seconds (the film project's `runChapters()`): the marks
 * over the film, and where a tap goes.
 */
export const FIRST_FILM: number = require("../../assets/video/first-run.mp4");
export const FIRST_CHAPTERS = [0, 11.92, 28.38, 41.08, 54.1];
