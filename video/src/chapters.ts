/**
 * The first run's five chapters: short films shown before the first workout,
 * one idea each (the words are the app's, src/data/first-run.ts; the notes
 * behind them are in first-run-script.md). A caption is one sentence, so
 * there is never more than one on screen.
 *
 * Made like the intro film (src/script.ts): each line with its pictures,
 * cued to words. One take a chapter: `npm run voice -- --film=<id>`.
 *
 * `todo` marks a picture that is a stand-in: the one it wants is not drawn yet.
 */
import type { Cue, Scene, Shot } from "./script";

const at = (word: string, plus = 0, nth = 1): Cue => ({ word, plus, nth });

/** A lift, done slowly: start, finish and back, flipping. */
const lift = (id: string, zoom: [number, number] = [1.05, 1.15]): Shot => ({ kind: "clay", id, poses: [{ n: 0, at: 0 }], cycle: 1.1, zoom, focus: [0.5, 0.5] });
const still = (id: string, n = 0, zoom: [number, number] = [1.0, 1.08]): Shot => ({ kind: "clay", id, poses: [{ n, at: 0 }], zoom, focus: [0.5, 0.45] });

/** A picture from life is wider than the film: this much of it shows it whole, drifting in a little. */
const LIFE: [number, number] = [0.64, 0.68];
/** One picture, before and after: pose `a`, then at the cue pose `b`. */
const pic = (id: string, [a, b]: [number, number], cue: Cue, zoom: [number, number] = LIFE): Shot => ({
  kind: "clay",
  id,
  poses: a === b ? [{ n: a, at: 0 }] : [{ n: a, at: 0 }, { n: b, at: cue }],
  zoom,
  focus: [0.5, 0.5],
});

export const CHAPTERS = {
  every: [
    // The same door, day after day, whatever the mood. Same tempo as `split`.
    { id: "advice", line: "Most advice says three times a week, and that works.", lead: 0.6, shots: [pic("gym_door", [0, 0], 0)] },
    { id: "why", holds: true, line: "Klay asks for every day, for one reason: if you go every day, there's nothing to negotiate.", shots: [pic("gym_door", [0, 2], at("reason", 0.3))] },
    { id: "tomorrow", line: "No \"I'll go tomorrow\". You just go.", shots: [pic("sit", [0, 0], 0), { ...pic("get_up", [1, 1], 0), from: at("just", -0.1) }] },
    { id: "small", holds: true, line: "And it doesn't have to be a big session.", shots: [pic("get_up", [1, 1], 0)] },
    { id: "twenty", line: "Twenty minutes? Great. Only the treadmill? Go for it. A full workout? Even better.", shots: [pic("treadmill@ingrid", [0, 0], 0), { ...pic("slow_curl", [0, 2], at("Even", -0.1), [1.0, 1.05]), from: at("full", -0.3) }] },
    { id: "cant", line: "Some days you really can't make it, and that's fine.", shots: [pic("sick_bed", [0, 0], 0)] },
    { id: "tired", line: "The days that matter are the ones when you're tired and don't feel like it.", shots: [pic("gym_door", [1, 1], 0)] },
    { id: "anyway", holds: true, line: "Go anyway, even for a little while.", shots: [pic("gym_door", [1, 3], at("anyway", 0.1))] },
    { id: "habit", line: "After a few weeks it stops being a decision.", shots: [pic("walk_home", [0, 0], 0)] },
    { id: "teeth", holds: true, line: "It's something you do, like brushing your teeth, and you always feel better afterwards.", shots: [pic("walk_home", [0, 1], at("always", -0.1))] },
  ],
  split: [
    // The movements as they are in life, not in a gym: a sofa shoved, a box
    // put up on a shelf, a car pushed; a crate hauled in on a rope, a fence
    // climbed; down to a cat; shopping bags picked up off the floor.
    //
    // One tempo all through: a sentence has one picture, shown before and
    // then after, changing once on the word that names it. Nothing flips back
    // and forth, and no picture comes twice, but the sofa, on the last line,
    // where the loop starts over. A sentence with no picture of its own goes
    // on with the last one (`holds`).
    { id: "how", line: "How do you train every day and still recover?", lead: 0.6, shots: [pic("gym_lost", [0, 0], 0, [0.68, 0.72])] },
    { id: "old", holds: true, line: "It's an old idea: train different muscles on different days.", shots: [pic("gym_lost", [0, 1], at("idea", -0.1), [0.72, 0.76])] },
    { id: "three", holds: true, line: "Klay splits it by three basic movements.", shots: [pic("gym_lost", [1, 2], at("three", -0.1), [0.76, 0.8])] },
    { id: "push", line: "Day one, you push things away from you.", lead: 0.4, shots: [pic("life_push", [0, 1], at("push", 0.1))] },
    { id: "up", line: "Push something up, and that's your shoulders.", shots: [pic("life_push_up", [0, 1], at("up", -0.1))] },
    { id: "forward", line: "Push something forward, and that's your chest.", shots: [pic("life_push_forward", [0, 1], at("forward", -0.1))] },
    { id: "triceps", holds: true, line: "Your triceps help with both.", shots: [pic("life_push_forward", [1, 1], 0, [0.68, 0.71])] },
    { id: "pull", line: "Day two, you pull things toward you.", lead: 0.4, shots: [pic("life_crate", [0, 1], at("pull", 0.1))] },
    { id: "back", line: "That's your back and your biceps.", shots: [pic("life_fence", [0, 1], at("back", -0.1))] },
    { id: "legs", line: "Day three is legs, and there are two main moves: the squat, and the hinge, where you bend at the hips.", lead: 0.4, shots: [pic("life_squat", [0, 1], at("squat", -0.1)), { ...pic("life_hinge", [1, 0], at("bend", -0.1)), from: at("hinge", -0.35) }] },
    { id: "over", line: "Then it starts over.", shots: [pic("life_push", [0, 0], 0)] },
  ],
  less: [
    { id: "goal", line: "Here, the goal isn't to add weight fast.", lead: 0.6, shots: [pic("heavy_light", [0, 0], 0)] },
    { id: "own", line: "The goal is to own a weight, and then move on.", shots: [pic("slow_curl", [2, 2], 0, [1.0, 1.04])] },
    // Slowly: down on "two", held on "pause", up on "up".
    { id: "control", holds: true, line: "You own it when you control it completely: two seconds down, a one-second pause where it's hardest, and up without swinging or bouncing.", shots: [{ kind: "clay", id: "slow_curl", poses: [{ n: 2, at: 0 }, { n: 0, at: at("two") }, { n: 1, at: at("pause", -0.2) }, { n: 2, at: at("up", 0.2) }], melt: 1.6, zoom: [1.04, 1.1], focus: [0.5, 0.5] }] },
    { id: "muscle", holds: true, line: "Think about the muscle doing the work. Feel it. Imagine you are that muscle.", shots: [pic("slow_curl", [2, 2], 0, [1.1, 1.18])] },
    { id: "light", holds: true, line: "Lifted like this, a light weight is hard enough, and that's the point.", shots: [pic("slow_curl", [2, 3], at("hard", -0.1), [1.18, 1.22])] },
    { id: "ego", line: "You get stronger with less weight, and the ego stays at the door.", shots: [pic("gym_door", [0, 0], 0)] },
  ],
  well: [
    // The same tempo as `split`: one picture a sentence, nothing flipping.
    { id: "only", line: "Klay isn't only about lifting.", lead: 0.6, shots: [pic("cat_cow", [0, 1], at("lifting", -0.1))] },
    { id: "ice", line: "You should be able to slip on the ice at seventy-five and not break every bone in your body.", shots: [pic("ice_slip", [0, 1], at("not", -0.1))] },
    { id: "forest", line: "You should be able to squat down in the forest when nature calls, without falling over.", shots: [pic("forest_squat", [0, 0], 0)] },
    { id: "couch", line: "And you should be able to get up from the couch at forty without the groaning, the cracking knees and the rest of the soundtrack.", shots: [pic("couch_groan", [0, 0], 0)] },
    { id: "start", line: "So every workout starts with a few easy minutes of cardio and some mobility, and ends with a stretch.", shots: [pic("treadmill@ingrid", [0, 0], 0), { ...pic("cat_cow", [0, 0], 0), from: at("mobility", -0.2) }, { ...pic("pigeon", [0, 0], 0), from: at("ends", -0.2) }] },
    { id: "part", holds: true, line: "They're part of the workout, the same as the lifts.", shots: [pic("pigeon", [0, 1], at("workout", -0.1))] },
  ],
  cards: [
    // The app, recorded (public/app/lift): the bench press card, a circle tapped, tapped again, the card swiped.
    { id: "card", line: "In Klay, every exercise is a card, and you only ever see one.", lead: 0.6, shots: [{ kind: "app", clip: "lift", span: [0, 1.5], event: 0, at: 0 }] },
    { id: "purpose", line: "That's on purpose.", shots: [{ kind: "app", clip: "lift", span: [0, 1.5], event: 0, at: 0 }] },
    { id: "focus", line: "One thing on the screen means one thing on your mind: this exercise, done as well as you can do it.", shots: [pic("slow_curl", [0, 2], at("exercise", -0.1), [1.0, 1.05])] },
    { id: "not", holds: true, line: "Not the next one, not the whole list.", shots: [pic("slow_curl", [2, 2], 0, [1.05, 1.08])] },
    { id: "tap", line: "After every set, tap a circle.", shots: [{ kind: "app", clip: "lift", span: [0.6, 3.0], event: 1.53, at: at("tap", 0.05), finger: "tap", point: [78, 406] }] },
    { id: "fewer", line: "If you did fewer reps than the number says, tap it again until it shows what you actually did.", shots: [{ kind: "app", clip: "lift", span: [2.7, 4.6], event: 3.25, at: at("again", 0.05), finger: "tap", point: [78, 406] }] },
    { id: "honest", line: "That isn't failing. It means you counted honestly, and Klay uses it to set next time.", shots: [{ kind: "app", clip: "lift", span: [4.0, 4.6], event: 4.0, at: 0 }] },
    { id: "swipe", line: "Done with a card? Swipe to the next one.", shots: [{ kind: "app", clip: "lift", span: [9.2, 11.4], event: 9.97, at: at("Swipe", -0.05), finger: "swipe-left", point: [300, 700] }] },
    { id: "past", line: "And if there's a card you're not doing today, swipe past it. It just isn't counted.", shots: [{ kind: "app", clip: "lift", span: [11.4, 13.8], event: 12.45, at: at("swipe", -0.05), finger: "swipe-left", point: [300, 700] }] },
  ],
} satisfies Record<string, Scene[]>;

export type ChapterId = keyof typeof CHAPTERS;
