/**
 * The intro film, line by line: what the body says, and what is shown while
 * it says it. One clay story (see SCRIPT.md, draft 12): the body talks to its
 * person — it remembers playing, it's learning to sit, it wants to move — then
 * the gym, the fear, the app, and the walk home. It ends on the clay K.
 *
 * The voice is one take (`npm run voice`), so its timing is real: every line's
 * start and end, and every word's, are in public/voice/film.json. A scene
 * starts a little before its line and runs until the next one; shots and
 * poses inside it are cued to a word, so a new take never breaks the timing.
 *
 * Pictures: art/clay/<id>-<n>.png, copied to public/clay by `npm run pictures`.
 */

/** When something happens inside a line: seconds after the line starts, or at a word (plus a nudge). */
export type Cue = number | { word: string; plus?: number; nth?: number };

/** One clay scene: its poses flip like stop-motion while the camera drifts. */
export type ClayShot = {
  kind: "clay";
  id: string;
  /** Pose n from a cue on. The first is in place from the shot's start. */
  poses: { n: number; at: Cue }[];
  /** Keep flipping between the poses, every this many seconds (a run, a swing). */
  cycle?: number;
  /** Fade between poses over this many seconds instead of cutting (sinking into the chair). */
  melt?: number;
  /** The camera: from scale to scale, centred on a point of the picture (0–1 across, 0–1 down). */
  zoom?: [number, number];
  focus?: [number, number];
  /** Moves across the frame, px a second (a runner); with a hop on every step. */
  travel?: number;
  hop?: boolean;
  /** The warm light of the walk home. */
  dusk?: boolean;
};

/**
 * The real app, recorded from its web build (see README: "The app"): frames
 * in public/app/<clip>/, 30 a second. A shot plays its clip so that the
 * moment `event` (seconds into the clip) lands on its cue, held at `from` and
 * `to` either side; a finger does what the app was made to do then.
 */
export type AppShot = {
  kind: "app";
  clip: "today" | "lift" | "swap";
  /** The part of the clip this shot may show, in clip seconds. */
  span: [number, number];
  /** What happens, in clip seconds, and when in the line. */
  event: number;
  at: Cue;
  finger?: "tap" | "swipe-left" | "swipe-right";
  /** Where the finger lands, in the app's points (393 wide). */
  point?: [number, number];
  /** Grows out of the phone in his hands. */
  opens?: boolean;
};

/** The clay K: the ball shaped into the letter (public/logo/klay-k.mp4), then the name and the line. */
export type LogoShot = { kind: "logo" };

export type Shot = (ClayShot | AppShot | LogoShot) & {
  /** When the shot comes in; the scene's start if left out. */
  from?: Cue;
};

export type Scene = {
  id: string;
  /** Said, and shown as the caption. */
  line: string;
  shots: Shot[];
  /** How long the picture is up before the line starts, in seconds. */
  lead?: number;
  /** In a chapter: goes on with the picture the scene before ended on, so nothing goes to paper between them. */
  holds?: boolean;
};

/** The clay pictures' own white, the page the film is on; the app's ink (CLAY_LOOK in src/constants/theme.ts). */
export const PAPER = "#FCFCFA";
export const INK = "#1C1D26";
export const MUTED = "#545868";
export const CREAM = "#FBF5EC";

/** At a word (its `nth` time in the line, from 1), plus a nudge in seconds. */
const at = (word: string, plus = 0, nth = 1): Cue => ({ word, plus, nth });

export const SCENES: Scene[] = [
  {
    id: "hello",
    line: "Hey. It's me. Your body.",
    lead: 0.9,
    shots: [{ kind: "clay", id: "body_hello", poses: [{ n: 0, at: 0 }, { n: 1, at: at("Hey", 0.1) }, { n: 0, at: at("body", 0.4) }], zoom: [1.0, 1.12], focus: [0.5, 0.35] }],
  },
  {
    id: "remember",
    line: "Remember when we used to climb everything? Run for no reason? Hang upside down until dinner?",
    shots: [
      { kind: "clay", id: "young_climb", poses: [{ n: 0, at: 0 }, { n: 1, at: at("climb") }], cycle: 0.45, zoom: [1.05, 1.12], focus: [0.42, 0.4] },
      { kind: "clay", id: "young_run", from: at("Run", -0.15), poses: [{ n: 0, at: 0 }], cycle: 0.16, travel: 260, hop: true, zoom: [1.1, 1.1], focus: [0.5, 0.45] },
      { kind: "clay", id: "young_hang", from: at("Hang", -0.15), poses: [{ n: 0, at: 0 }, { n: 1, at: at("upside") }], cycle: 0.6, zoom: [1.05, 1.15], focus: [0.5, 0.5] },
    ],
  },
  {
    id: "best",
    line: "That was the best.",
    shots: [{ kind: "clay", id: "young_hang", poses: [{ n: 1, at: 0 }, { n: 0, at: at("best", 0.2) }, { n: 1, at: at("best", 0.8) }], zoom: [1.2, 1.45], focus: [0.62, 0.62] }],
  },
  {
    id: "sit",
    line: "Lately we mostly sit.",
    lead: 0.8,
    shots: [{ kind: "clay", id: "sit", poses: [{ n: 0, at: 0 }], zoom: [1.0, 1.04], focus: [0.5, 0.5] }],
  },
  {
    id: "soft",
    line: "I'm soft, you know. Whatever you do every day, that's the shape I take.",
    shots: [{ kind: "clay", id: "sit", poses: [{ n: 0, at: 0 }, { n: 1, at: at("Whatever") }], melt: 2.4, zoom: [1.04, 1.12], focus: [0.5, 0.52] }],
  },
  {
    id: "learn-sit",
    line: "Sit all day, and I'll learn to sit.",
    shots: [{ kind: "clay", id: "sit", poses: [{ n: 1, at: 0 }], zoom: [1.12, 1.2], focus: [0.5, 0.52] }],
  },
  {
    id: "move-me",
    line: "But move me, play with me, a little every day, and I'll learn that too.",
    lead: 0.3,
    shots: [{ kind: "clay", id: "get_up", poses: [{ n: 0, at: 0 }, { n: 1, at: at("play") }], zoom: [1.0, 1.08], focus: [0.55, 0.45] }],
  },
  {
    id: "gym",
    line: "So take me to the gym.",
    lead: 0.6,
    shots: [{ kind: "clay", id: "gym_lost", poses: [{ n: 0, at: 0 }], zoom: [0.92, 0.98], focus: [0.5, 0.5] }],
  },
  {
    id: "scary",
    line: "I know. It's a bit scary. Nobody ever showed us what to do there.",
    shots: [{ kind: "clay", id: "gym_lost", poses: [{ n: 0, at: 0 }], zoom: [0.98, 1.2], focus: [0.5, 0.3] }],
  },
  {
    id: "start",
    line: "That's okay. Tap Start. It shows us everything.",
    shots: [
      { kind: "clay", id: "gym_lost", poses: [{ n: 1, at: 0 }, { n: 2, at: at("okay", 0.2) }], zoom: [1.05, 1.5], focus: [0.5, 0.42] },
      // Next up: Push on top, Start tapped, and the workout opens on its first card.
      { kind: "app", clip: "today", span: [0, 2.55], event: 1.88, at: at("Start", 0.05), from: at("Tap", -0.6), opens: true, finger: "tap", point: [196, 697] },
    ],
  },
  {
    id: "circles",
    line: "One card for each exercise. Go slowly. Light is fine. We're not here to show off.",
    // The bench press card; him, pressing slowly and light, twice.
    shots: [
      { kind: "app", clip: "lift", span: [0, 1.5], event: 0, at: 0 },
      { kind: "clay", id: "db_bench", from: at("Go", -0.15), poses: [{ n: 0, at: 0 }, { n: 1, at: at("slowly", -0.1) }, { n: 0, at: at("slowly", 1.0) }, { n: 1, at: at("not", -0.1) }, { n: 0, at: at("off", 0.3) }], zoom: [1.1, 1.22], focus: [0.5, 0.5] },
    ],
  },
  {
    id: "fill",
    line: "Done a set? Tap a circle. Did fewer? Tap it again. Fill every circle, then swipe to the next card.",
    // The whole of a card, the app's one job: the first circle tapped (6),
    // tapped again (5, one fewer done), the other two filled, then swiped on.
    lead: 0.4,
    shots: [
      { kind: "app", clip: "lift", span: [0.6, 3.0], event: 1.53, at: at("circle", 0.05), finger: "tap", point: [98, 501] },
      { kind: "app", clip: "lift", from: at("Did", -0.2), span: [2.7, 4.6], event: 3.25, at: at("again", 0.05), finger: "tap", point: [98, 501] },
      { kind: "app", clip: "lift", from: at("Fill", -0.35), span: [4.6, 6.2], event: 4.95, at: at("Fill", 0.05), finger: "tap", point: [196, 501] },
      { kind: "app", clip: "lift", from: at("circle", -0.35, 2), span: [6.2, 8.6], event: 6.65, at: at("circle", 0.05, 2), finger: "tap", point: [294, 501] },
      { kind: "app", clip: "lift", from: at("swipe", -0.45), span: [9.2, 11.4], event: 9.82, at: at("swipe", -0.05), finger: "swipe-left", point: [300, 700] },
    ],
  },
  {
    id: "skip",
    line: "Machine taken? Swipe past it. Come back later.",
    // Swiped past the machine to push-ups; swiped back.
    shots: [
      { kind: "app", clip: "lift", span: [11.4, 13.8], event: 12.45, at: at("Swipe", -0.05), finger: "swipe-left", point: [300, 700] },
      { kind: "app", clip: "lift", from: at("Come", -0.5), span: [14.2, 16.6], event: 15.06, at: at("back", -0.05), finger: "swipe-right", point: [90, 700] },
    ],
  },
  {
    id: "swap",
    line: "Or tap the dots, and swap it for something else, just for today.",
    // On the machine: ⋯, Swap for today, DB shoulder press picked.
    shots: [
      { kind: "app", clip: "swap", span: [0.9, 2.6], event: 1.46, at: at("dots", 0.05), finger: "tap", point: [330, 205] },
      { kind: "app", clip: "swap", from: at("swap", -0.35), span: [2.4, 4.2], event: 2.87, at: at("swap", 0.1), finger: "tap", point: [213, 327] },
      { kind: "app", clip: "swap", from: at("just", -0.4), span: [4.2, 6.6], event: 4.72, at: at("just", 0.1), finger: "tap", point: [120, 95] },
    ],
  },
  {
    id: "howto",
    line: "Don't know how to do one? That's fine. We'll show you.",
    // On the press just picked: ⋯, How to do it, and the guide: him in clay,
    // doing it, and the steps.
    shots: [
      { kind: "app", clip: "swap", span: [6.6, 8.2], event: 7.11, at: at("how", 0.05), finger: "tap", point: [330, 205] },
      { kind: "app", clip: "swap", from: at("fine", -0.4), span: [8.1, 11.5], event: 8.55, at: at("fine", 0.05), finger: "tap", point: [213, 274] },
    ],
  },
  {
    id: "all",
    line: "That's all. Fill the circles, swipe the cards.",
    lead: 0.3,
    shots: [{ kind: "clay", id: "gym_lost", poses: [{ n: 2, at: 0 }], zoom: [1.15, 1.3], focus: [0.5, 0.4] }],
  },
  {
    id: "home",
    line: "And on the way home, feel it. That's us, changing shape.",
    lead: 0.7,
    shots: [{ kind: "clay", id: "walk_home", poses: [{ n: 0, at: 0 }], cycle: 0.42, travel: 40, dusk: true, zoom: [1.0, 1.06], focus: [0.5, 0.45] }],
  },
  {
    id: "end",
    line: "Klay. Get in shape.",
    // The ball is a K by 1.7 s into the logo film: that's when the name is said.
    lead: 1.8,
    shots: [{ kind: "logo" }],
  },
];

/** When the tap on Start lands, and the taps on the circles: the tap, and the chime when the card is full. */
export const TAP_START: Cue = at("Start", 0.05);
/** The four taps on the circles, in the "fill" line: the last one fills the card. */
export const TAP_CIRCLES: Cue[] = [at("circle", 0.05), at("again", 0.05), at("Fill", 0.05), at("circle", 0.05, 2)];
