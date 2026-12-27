/**
 * Chains: an exercise you climb to, one step at a time — a pull-up, a
 * push-up. The chain belongs to the exercise, not to a workout: put a
 * pull-up in any workout and it is done at your step, and owning a step in
 * one workout moves you on in all of them (`state.steps`).
 *
 * Each step is an exercise of its own, so it keeps its own history and
 * progresses as any lift does — a hang's seconds grow, a push-up's reps
 * climb. Owning a step (its top, on target) offers the next; Easier and
 * Harder on the card move between them any day.
 *
 * Where you start is found at the bar, not guessed at in onboarding: the
 * first time the chain comes up, the card asks one plain question — two at
 * most — and puts you on your step (`place`).
 */

type ChainStep = {
  exerciseId: string;
  /** Why this step comes where it does, in one sentence. */
  why: string;
};

/** A first-time question: each answer is a step, or a further question. */
export type Placement = {
  question: string;
  answers: { label: string; step?: number; then?: Placement }[];
};

export type Chain = {
  /** The exercise a workout names: "pullup". */
  id: string;
  name: string;
  steps: ChainStep[];
  /** The step a workout is built on before you have been placed. */
  start: number;
  place: Placement;
};

const CHAINS: Chain[] = [
  {
    id: "diamond_push_up", name: "Diamond push-up", start: 0,
    steps: [
      { exerciseId: "incline_diamond", why: "Start at a high counter. Lower the support as you build control." },
      { exerciseId: "kneeling_diamond", why: "Work from the floor with a shorter lever." },
      { exerciseId: "diamond_push_up", why: "Keep one straight line from head to heels." },
    ],
    place: {
      question: "Which close-hand push-up can you control?",
      answers: [
        { label: "Hands on a high counter", step: 0 },
        { label: "On my knees", step: 1 },
        { label: "On my toes", step: 2 },
      ],
    },
  },
  {
    id: "pullup",
    name: "Pull-up",
    start: 0,
    steps: [
      { exerciseId: "dead_hang", why: "Your hands and shoulders get used to holding you. Every pull-up starts from this hang." },
      { exerciseId: "scap_pullup", why: "The first move of every pull-up: shoulders down, before the arms bend." },
      { exerciseId: "pullup_negative", why: "Lowering slowly builds the strength to pull up. You get to the top with a step or a jump." },
      { exerciseId: "pullup", why: "The whole pull-up. Use the assist machine or a band until you can do them on your own." },
    ],
    place: {
      question: "Try one pull-up. How many can you do with good form?",
      answers: [
        {
          label: "None",
          then: {
            question: "Can you hang from the bar for 20 seconds?",
            answers: [
              { label: "Yes", step: 1 },
              { label: "No", step: 0 },
            ],
          },
        },
        { label: "1 to 4", step: 2 },
        { label: "5 or more", step: 3 },
      ],
    },
  },
  {
    id: "push_up",
    name: "Push-up",
    start: 1,
    steps: [
      { exerciseId: "wall_push_up", why: "The lightest push-up: you learn to move as one piece." },
      { exerciseId: "incline_push_up", why: "Hands on a bench. The lower the bench, the more of you there is to push." },
      { exerciseId: "knee_push_up", why: "On the floor, from your knees: most of a push-up, a little lighter." },
      { exerciseId: "push_up", why: "The whole push-up, from your toes." },
      { exerciseId: "decline_push_up", why: "Feet up on a bench: more of you over your hands." },
    ],
    place: {
      question: "Do push-ups. How many can you do with good form?",
      answers: [
        { label: "None", step: 1 },
        { label: "1 to 5", step: 2 },
        { label: "6 or more", step: 3 },
      ],
    },
  },
  {
    id: "handstand",
    name: "Handstand",
    start: 0,
    steps: [
      { exerciseId: "tripod_knees_elbows", why: "Head and hands take your weight while you learn to balance upside down." },
      { exerciseId: "tripod_headstand", why: "The same balance with your legs up: your first time fully upside down." },
      { exerciseId: "pike_push_up", why: "Hips high, you press with your shoulders. That is the strength a handstand stands on." },
      { exerciseId: "wall_walk", why: "Feet up the wall, hands closer each time: more of you over your hands." },
      { exerciseId: "wall_handstand", why: "Walk up the wall until your chest faces it, arms straight: a handstand, with the wall to keep you there." },
      { exerciseId: "handstand", why: "On your own. Learn to step down safely before you try to hold it." },
    ],
    place: {
      // You walk up, never kick up: from a plank, feet on the wall (as in the
      // wall walk), so a wall handstand faces it — the straight line to learn.
      question: "Start in a plank with your feet against a wall. Walk your feet up the wall and your hands in, until your chest faces the wall. Can you hold it there for 20 seconds?",
      answers: [
        {
          label: "No",
          then: {
            question: "Can you balance on your head and hands, with your knees resting on your elbows?",
            answers: [
              { label: "Yes", step: 1 },
              { label: "No", step: 0 },
            ],
          },
        },
        { label: "Yes", step: 5 },
      ],
    },
  },
  {
    id: "pistol_squat",
    name: "Pistol squat",
    start: 0,
    steps: [
      { exerciseId: "assisted_pistol", why: "Holding on, you go down on one leg only as deep as feels good, and the depth comes by itself." },
      { exerciseId: "rolling_pistol", why: "The roll back gives you the speed to come up on one leg: the hardest part, made easier." },
      { exerciseId: "balance_pistol", why: "On the half ball the small muscles round the ankle and knee learn to keep you steady." },
      { exerciseId: "pistol_squat", why: "The whole pistol: all the way down on one leg and up again, nothing to hold." },
    ],
    place: {
      question: "Stand on one leg, the other out in front, and squat down without holding on. How far can you go and still stand up?",
      answers: [
        { label: "Not far", step: 0 },
        { label: "Most of the way", step: 1 },
        { label: "All the way", step: 3 },
      ],
    },
  },
  // December 2026: ladders made only of exercises Klay already has, each
  // level one you can do with what the top level needs, or less. They start
  // on the top level, the exercise a plan names, so a plan reads as written;
  // the first time asks, and moves you down only if you need it.
  {
    id: "dips",
    name: "Dips",
    start: 1,
    steps: [
      { exerciseId: "bench_dip", why: "Hands on a bench behind you, feet on the floor: your legs take some of your weight while your arms learn the move." },
      { exerciseId: "dips", why: "The whole dip, between two bars: all of you on your arms. Use the assist machine or a band until you can do them on your own." },
    ],
    place: {
      question: "On parallel bars, can you do 5 dips, down until your upper arms are level with the bars?",
      answers: [
        { label: "Yes", step: 1 },
        { label: "No", step: 0 },
      ],
    },
  },
  {
    id: "hanging_leg_raise",
    name: "Hanging leg raise",
    start: 2,
    steps: [
      { exerciseId: "dead_bug", why: "On your back, lower back pressed down while an arm and a leg reach away: the hold every leg raise is built on." },
      { exerciseId: "lying_leg_raise", why: "Both legs at once, still on the floor: your back stays down as they lower." },
      { exerciseId: "hanging_leg_raise", why: "The same raise hanging from a bar, without swinging: your grip and your whole front side." },
    ],
    place: {
      question: "Hanging from a bar, can you raise your straight legs to hip height 8 times, without swinging?",
      answers: [
        {
          label: "No",
          then: {
            question: "Lying on your back, can you lower both straight legs to just above the floor 10 times, lower back pressed down?",
            answers: [
              { label: "Yes", step: 1 },
              { label: "No", step: 0 },
            ],
          },
        },
        { label: "Yes", step: 2 },
      ],
    },
  },
  {
    id: "ab_wheel",
    name: "Ab wheel",
    start: 2,
    steps: [
      { exerciseId: "plank", why: "A straight line from head to heels, held: the line you keep when the wheel rolls out." },
      { exerciseId: "hollow_hold", why: "Back pressed into the floor, arms and legs reaching away: the same line, harder." },
      { exerciseId: "ab_wheel", why: "Roll out from your knees only as far as your back stays flat, and back." },
    ],
    place: {
      question: "Can you roll an ab wheel out from your knees and back 8 times, without your lower back sagging?",
      answers: [
        {
          label: "No",
          then: {
            question: "Lying on your back, can you hold a hollow hold for 30 seconds, lower back pressed into the floor?",
            answers: [
              { label: "Yes", step: 1 },
              { label: "No", step: 0 },
            ],
          },
        },
        { label: "Yes", step: 2 },
      ],
    },
  },
  {
    id: "bw_bulgarian",
    name: "Bulgarian split squat",
    start: 1,
    steps: [
      { exerciseId: "bw_split_squat", why: "Both feet on the floor, one in front of the other: down and up, your weight on the front leg." },
      { exerciseId: "bw_bulgarian", why: "Back foot up on a bench: nearly all of you on the front leg, and further down." },
    ],
    place: {
      question: "With your back foot up on a bench, can you do 10 slow split squats on each leg, back knee near the floor?",
      answers: [
        { label: "Yes", step: 1 },
        { label: "No", step: 0 },
      ],
    },
  },
  // Movement skills (December 2026): learnt for what your body can do, not
  // for size. Each starts at its easiest level; the first time asks.
  {
    id: "lsit",
    name: "L-sit",
    start: 0,
    steps: [
      { exerciseId: "support_hold", why: "Arms straight, shoulders pushed down: you hold yourself up with your hips off the floor. Every L-sit starts here." },
      { exerciseId: "tuck_lsit", why: "The same hold with your knees pulled to your chest and your feet off the floor." },
      { exerciseId: "one_leg_lsit", why: "One leg straight out in front, the other foot resting on the floor: half the L-sit. Switch legs each set." },
      { exerciseId: "lsit", why: "Both legs straight out, level with the floor: the whole L-sit." },
    ],
    place: {
      question: "Sitting with your hands on two blocks or chairs beside your hips, can you push up and hold your legs straight out in front, off the floor, for 10 seconds?",
      answers: [
        {
          label: "No",
          then: {
            question: "Can you push up and hold your knees to your chest, feet off the floor, for 10 seconds?",
            answers: [
              { label: "Yes", step: 1 },
              { label: "No", step: 0 },
            ],
          },
        },
        { label: "Yes", step: 3 },
      ],
    },
  },
  {
    id: "full_bridge",
    name: "Bridge",
    start: 0,
    steps: [
      { exerciseId: "glute_bridge", why: "On your back, hips up: the push from your legs that every bridge is built on." },
      { exerciseId: "reverse_tabletop", why: "Hands behind you, hips up until you are flat as a table: your shoulders open while your legs hold you up." },
      { exerciseId: "block_bridge", why: "Hands on blocks against a wall: a full bridge with less of a bend asked of your shoulders and back." },
      { exerciseId: "full_bridge", why: "Hands on the floor by your ears, arms straight: the whole bridge." },
    ],
    place: {
      question: "Lying on your back, hands on the floor by your ears, can you push up into a bridge with your arms straight?",
      answers: [
        {
          label: "No",
          then: {
            question: "Sitting with your hands behind you, can you lift your hips until you are flat as a table, and hold it for 20 seconds?",
            answers: [
              { label: "Yes", step: 2 },
              { label: "No", step: 0 },
            ],
          },
        },
        { label: "Yes", step: 3 },
      ],
    },
  },
  {
    id: "crow",
    name: "Crow",
    start: 0,
    steps: [
      { exerciseId: "crow_prep", why: "Knees on the backs of your arms, you lean your weight onto your hands with your toes still down: the balance, learnt safely." },
      { exerciseId: "one_foot_crow", why: "Lean a little further until one foot floats, then the other: half the crow, one side at a time." },
      { exerciseId: "crow", why: "Both feet up, balanced on your hands: the whole crow, and the first step towards balancing on your hands at all." },
    ],
    place: {
      question: "Squatting with your hands on the floor and your knees on the backs of your arms, can you lean forward and lift both feet, and hold it for 5 seconds?",
      answers: [
        {
          label: "No",
          then: {
            question: "Can you lift one foot off the floor that way, and hold it for 3 seconds?",
            answers: [
              { label: "Yes", step: 1 },
              { label: "No", step: 0 },
            ],
          },
        },
        { label: "Yes", step: 2 },
      ],
    },
  },
  {
    id: "front_lever",
    name: "Front lever",
    start: 0,
    steps: [
      { exerciseId: "tuck_front_lever", why: "Hanging with straight arms, knees pulled to your chest, back level with the floor: the lever, made small." },
      { exerciseId: "adv_tuck_front_lever", why: "The same, with your back flat and your thighs pushed out: much longer, much harder." },
      { exerciseId: "one_leg_front_lever", why: "One leg straight out in line with your back, the other still tucked: half the lever." },
      { exerciseId: "front_lever", why: "Your whole body straight and level under the bar. This one takes months; every level counts." },
    ],
    place: {
      question: "Hanging from a bar with straight arms, can you pull your knees to your chest and tip back until your back is level with the floor, and hold it for 10 seconds?",
      answers: [
        { label: "No", step: 0 },
        {
          label: "Yes",
          then: {
            question: "Can you hold it with your back flat, not rounded, for 10 seconds?",
            answers: [
              { label: "No", step: 0 },
              { label: "Yes", step: 1 },
            ],
          },
        },
      ],
    },
  },
  {
    id: "muscle_up",
    name: "Muscle-up",
    start: 0,
    steps: [
      { exerciseId: "chest_to_bar", why: "Pulling until your chest touches the bar: the height a muscle-up needs to get over it." },
      { exerciseId: "straight_bar_dip", why: "Dips on top of a single bar: the second half of the muscle-up, on its own." },
      { exerciseId: "negative_muscle_up", why: "Lowering slowly from on top of the bar to a hang: the whole path, the easy way round." },
      { exerciseId: "muscle_up", why: "From a hang to on top of the bar in one move." },
    ],
    place: {
      question: "Can you do 5 pull-ups where your chest touches the bar?",
      answers: [
        { label: "No", step: 0 },
        {
          label: "Yes",
          then: {
            question: "On top of a single bar with straight arms, can you do 5 dips?",
            answers: [
              { label: "No", step: 1 },
              {
                label: "Yes",
                then: {
                  question: "Can you do a muscle-up, from a hang to on top of the bar?",
                  answers: [
                    { label: "No", step: 2 },
                    { label: "Yes", step: 3 },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
  },
];

/**
 * Ladders you made, kept here so `chainFor` finds them everywhere without
 * threading session state through — like the custom exercise list. The store
 * keeps it in sync; nothing else should write to it.
 */
let mine: Chain[] = [];

export const setCustomChains = (list: Chain[]) => {
  mine = list;
};

/** The chain an exercise names, if it is one: built in, or one you made. */
/**
 * A ladder's goal on its own (23 December 2026). "Pull-up" as a workout
 * names it is the ladder: you are served your level of it. The plain
 * pull-up, the last step alone as an ordinary exercise, is this second id.
 * In a session it is the goal exercise itself, so it shares the weights and
 * history of the ladder's last step; only a plan tells the two apart.
 */
const PLAIN = "_plain";
export const plainId = (ladderId: string): string => `${ladderId}${PLAIN}`;
export const isPlain = (id: string): boolean => id.endsWith(PLAIN) && !!chainFor(id.slice(0, -PLAIN.length));
/** The exercise an id stands for: itself, or for a plain goal, the goal. */
export const baseId = (id: string): string => (isPlain(id) ? id.slice(0, -PLAIN.length) : id);
/** Every ladder there is, built in and your own, by the id a workout names. */
export const ladderIds = (): string[] => [...CHAINS, ...mine].map((c) => c.id);

export const chainFor = (exerciseId: string): Chain | undefined =>
  CHAINS.find((c) => c.id === exerciseId) ?? mine.find((c) => c.id === exerciseId);

/** What a list says of a ladder's goal: that choosing it is choosing the ladder. */
export const ladderNote = (exerciseId: string): string | undefined => {
  const chain = chainFor(exerciseId);
  return chain ? `${chain.steps.length} levels · you start at yours` : undefined;
};

/**
 * What a list says of an exercise that is part of a ladder: the ladder
 * itself is "4 levels" (a workout serves your level of it); one of its
 * levels, met on its own, is "Level 2 of Pull-up" (that move alone).
 */
export const levelsNote = (exerciseId: string): string | undefined => {
  // Only the ladder itself says so (23 December 2026): one of its steps, met
  // on its own, is an exercise like any other, and no longer says "Level 2 of Pull-up".
  const own = chainFor(exerciseId);
  return own ? `${own.steps.length} levels` : undefined;
};
