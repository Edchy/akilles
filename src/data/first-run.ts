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
 * Klay is a push, pull, legs app, on purpose: the goal is to come every day
 * (decided 15 December 2026; before, the split was one choice of several).
 */
export type Idea = {
  id: "every" | "split" | "less" | "well" | "cards";
  title: string;
  /** On the page, short: the idea with the sound off. */
  words: string;
  /** The script for the voice. */
  voice: string;
  /** What the film shows, for whoever makes it. */
  shows: string;
  /** The film, voice and all: `require("…mp4")`, once it is made. */
  clip?: number;
};

export const FIRST_RUN: Idea[] = [
  {
    id: "every",
    clip: require("../../assets/video/first-run-every.mp4"),
    title: "Every day.",
    words: "Klay asks you to go to the gym every day. It doesn't have to be a full workout. Twenty minutes counts. So does only the treadmill, or only the stretch.",
    voice:
      "Most advice says three times a week, and that works. Klay asks for every day, for one reason: if you go every day, there's nothing to negotiate. No \"I'll go tomorrow\". You just go. And it doesn't have to be a big session. Twenty minutes? Great. Only the treadmill? Go for it. A full workout? Even better. Some days you really can't make it, and that's fine. The days that matter are the ones when you're tired and don't feel like it. Go anyway, even for a little while. After a few weeks it stops being a decision. It's something you do, like brushing your teeth, and you always feel better afterwards.",
    shows: "The clay figure walking into the gym, day after day, in different moods: sleepy, grumpy, happy. The same door each time.",
  },
  {
    id: "split",
    title: "Push. Pull. Legs.",
    words: "Each day trains different muscles, so the others get to rest. Push is chest, shoulders and triceps. Pull is back and biceps. Legs is squats and hip hinges. Then it starts over.",
    voice:
      "How do you train every day and still recover? It's an old idea: train different muscles on different days. Klay splits it by three basic movements. Day one, you push things away from you. Push something up, and that's your shoulders. Push something forward, and that's your chest. Your triceps help with both. Day two, you pull things toward you. That's your back and your biceps. Day three is legs, and there are two main moves: the squat, and the hinge, where you bend at the hips. Then it starts over.",
    shows: "Three short beats in the three colours: the figure pushes a dumbbell up, pulls a cable in, squats, then hinges. The three shapes loop into a circle at the end.",
    clip: require("../../assets/video/first-run-split.mp4"),
  },
  {
    id: "less",
    clip: require("../../assets/video/first-run-less.mp4"),
    title: "Stronger, with less weight.",
    words: "Use a weight you can control completely: two seconds down, a one-second pause, and up without swinging. When you control every rep, the weight goes up.",
    voice:
      "Here, the goal isn't to add weight fast. The goal is to own a weight, and then move on. You own it when you control it completely: two seconds down, a one-second pause where it's hardest, and up without swinging or bouncing. Think about the muscle doing the work. Feel it. Imagine you are that muscle. Lifted like this, a light weight is hard enough, and that's the point. You get stronger with less weight, and the ego stays at the door.",
    shows: "Split in two. On one side a figure heaves a huge dumbbell with its whole body. On the other, a figure lowers a small one slowly, pauses, lifts. The small one is clearly working harder.",
  },
  {
    id: "well",
    clip: require("../../assets/video/first-run-well.mp4"),
    title: "Move well.",
    words: "Klay is also about moving well. Every workout starts with easy cardio and mobility, and ends with a stretch.",
    voice:
      "Klay isn't only about lifting. You should be able to slip on the ice at seventy-five and not break every bone in your body. You should be able to squat down in the forest when nature calls, without falling over. And you should be able to get up from the couch at forty without the groaning, the cracking knees and the rest of the soundtrack. So every workout starts with a few easy minutes of cardio and some mobility, and ends with a stretch. They're part of the workout, the same as the lifts.",
    shows: "The figure on a treadmill at an easy pace, then loosening its shoulders, then lying in a long stretch, looking content. A card being swiped away untouched at the end.",
  },
  {
    id: "cards",
    clip: require("../../assets/video/first-run-cards.mp4"),
    title: "One card at a time.",
    words: "Each exercise is a card, and you see one card at a time. One thing on the screen, so all your focus goes to doing it well. Tap a circle after each set. Did fewer reps than the number? Tap again until it shows what you did. Then swipe to the next card.",
    voice:
      "In Klay, every exercise is a card, and you only ever see one. That's on purpose. One thing on the screen means one thing on your mind: this exercise, done as well as you can do it. Not the next one, not the whole list. After every set, tap a circle. If you did fewer reps than the number says, tap it again until it shows what you actually did. That isn't failing. It means you counted honestly, and Klay uses it to set next time. Done with a card? Swipe to the next one. And if there's a card you're not doing today, swipe past it. It just isn't counted.",
    shows: "A real screen recording of one lift card: a circle tapped, tapped again to lower the number, the card swiped away.",
  },
];
