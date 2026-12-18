import { loadFont } from "@remotion/google-fonts/Rubik";
import { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";

import takes from "../public/voice/first-run.json";
import { FILMS, type RunFilm, type RunId } from "./first-run";
import { INK, PAPER } from "./script";

/**
 * The first run's films, as `first-run.ts` describes them: the whole take
 * played through without a cut, so the voice keeps its own rhythm; each
 * sentence big on the page, its words coming up as they are said; and over
 * it the app's shapes, in its colours, moving on the voice's beats.
 */
export const RUN_FPS = 30;
const W = 1080;
/** Before the first word, and after the last. */
const LEAD = 0.35;
const HOLD = 1.3;
/** A word is shown this much before the voice's timing says it starts: the timings run a little late. */
const EARLY = 0.08;
/** Where the art's middle is, and where the words start. */
const ART_Y = 700;
const WORDS_Y = 1200;

/** The app's colours (src/constants/theme.ts): push, pull, legs, cardio, mobility; and light words for a dark page. */
const CORAL = "#FF7A59";
const COBALT = "#3D5BEB";
const MARIGOLD = "#FFB547";
const MINT = "#3CCB8A";
const LILAC = "#B79CFF";
const BONE = "#F7F8FC";
/** The app's line of ink round a thing. */
const LINE = 9;

const { fontFamily: RUBIK, waitUntilDone } = loadFont("normal", { weights: ["500", "800"], subsets: ["latin"] });

type Word = { word: string; start: number; end: number };
type Line = { start: number; end: number; words: Word[] };
type Take = { seconds: number; lines: Record<string, Line> };
const TAKES = takes as Record<string, Take | undefined>;

export const recordedRuns = (): RunId[] => (Object.keys(FILMS) as RunId[]).filter((id) => TAKES[id]);
export const runFrames = (id: RunId) => Math.ceil((LEAD + TAKES[id]!.seconds + ((FILMS[id] as RunFilm).after ?? 0) + HOLD) * RUN_FPS);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** 0 to 1 from `at`, over `over` seconds. */
const go = (t: number, at: number, over: number, easing: (n: number) => number = Easing.out(Easing.cubic)) => interpolate(t, [at, at + over], [0, 1], { ...clamp, easing });
const smooth = Easing.inOut(Easing.cubic);
/** A little over, then home: how a thing lands. 0 before `at`. */
const pop = (t: number, at: number, over = 0.3) => {
  const p = interpolate(t, [at, at + over], [0, 1], clamp);
  return p <= 0 ? 0 : 1 - Math.pow(1 - p, 3) + 0.22 * Math.sin(p * Math.PI) * (1 - p);
};
/** One hop: up and back, 0 to 1 to 0. */
const hop = (t: number, at: number, over = 0.36) => Math.sin(interpolate(t, [at, at + over], [0, Math.PI], clamp));
const mix = (a: string, b: string, k: number) => {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k)).join(",")})`;
};

/** When things are said, in the film's seconds: a sentence's start, a word in it, its end. */
type When = { (scene: string, word?: string, plus?: number, nth?: number): number; end: (scene: string) => number };
const whenOf = (take: Take): When => {
  const line = (scene: string) => {
    const l = take.lines[scene];
    if (!l) throw new Error(`No line "${scene}": record it again`);
    return l;
  };
  const when = ((scene: string, word?: string, plus = 0, nth = 1) => {
    const l = line(scene);
    if (!word) return LEAD + l.start - EARLY + plus;
    const w = l.words.filter((x) => x.word.toLowerCase() === word.toLowerCase())[nth - 1];
    if (!w) throw new Error(`No "${word}" in "${scene}"`);
    return LEAD + w.start - EARLY + plus;
  }) as When;
  when.end = (scene) => LEAD + line(scene).end;
  return when;
};

/**
 * The five as one film, in this order: each hands its last shape to the
 * next, which starts with it already in place, and one beat runs under them
 * all. `REST` after a film's last word, then `TURN` for the handing over.
 */
export const RUN_ORDER: RunId[] = ["every", "split", "plan", "control", "well"];
const REST = 0.35;
const TURN = 0.8;
/** When a film hands over, in its own seconds; and how long it is on, in the one film. */
const outOf = (id: RunId) => LEAD + TAKES[id]!.seconds + ((FILMS[id] as RunFilm).after ?? 0) + REST;
const partOf = (id: RunId, last: boolean) => (last ? LEAD + TAKES[id]!.seconds + ((FILMS[id] as RunFilm).after ?? 0) + HOLD : outOf(id) + TURN);
/** Where each film starts in the one film, in seconds; the app's chapters (src/data/first-run.ts). */
export const runChapters = () => {
  let at = 0;
  return RUN_ORDER.map((id, i) => {
    const from = at;
    at += partOf(id, i === RUN_ORDER.length - 1);
    return from;
  });
};
export const runAllFrames = () => {
  const last = RUN_ORDER[RUN_ORDER.length - 1];
  return Math.ceil((runChapters()[RUN_ORDER.length - 1] + partOf(last, true)) * RUN_FPS);
};
export const allRecorded = () => RUN_ORDER.every((id) => TAKES[id]);

function useFonts() {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    waitUntilDone().then(() => continueRender(handle));
  }, [handle]);
}

/** One film by itself. */
export const FirstRun = ({ id }: { id: RunId }) => {
  useFonts();
  const t = useCurrentFrame() / RUN_FPS;
  const when = whenOf(TAKES[id]!);
  const page = FILMS[id].art === "days" ? daysPage(t, when).color : PAPER;
  return (
    <AbsoluteFill style={{ backgroundColor: page }}>
      <Beat total={runFrames(id)} stop={FILMS[id].art === "move" ? when.end("couch") : undefined} />
      <Part id={id} />
    </AbsoluteFill>
  );
};

/** The five as one. */
export const FirstRunAll = () => {
  useFonts();
  const t = useCurrentFrame() / RUN_FPS;
  const chapters = runChapters();
  const days = RUN_ORDER.findIndex((id) => FILMS[id].art === "days");
  const page = days >= 0 ? daysPage(t - chapters[days], whenOf(TAKES[RUN_ORDER[days]]!)).color : PAPER;
  const lastAt = chapters[RUN_ORDER.length - 1];
  const lastId = RUN_ORDER[RUN_ORDER.length - 1];
  return (
    <AbsoluteFill style={{ backgroundColor: page }}>
      <Beat total={runAllFrames()} stop={FILMS[lastId].art === "move" ? lastAt + whenOf(TAKES[lastId]!).end("couch") : undefined} />
      {RUN_ORDER.map((id, i) => {
        const last = i === RUN_ORDER.length - 1;
        return (
          <Sequence key={id} from={Math.round(chapters[i] * RUN_FPS)} durationInFrames={Math.round(partOf(id, last) * RUN_FPS)} name={id} layout="none">
            <Part id={id} intro={i > 0} out={last ? undefined : outOf(id)} next={last ? undefined : FILMS[RUN_ORDER[i + 1]].art} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** One film's voice, art and words, in its own time. `intro`: its first shape is handed to it. `out`: when it hands over. */
function Part({ id, intro = false, out, next }: { id: RunId; intro?: boolean; out?: number; next?: RunFilm["art"] }) {
  const film: RunFilm = FILMS[id];
  const take = TAKES[id]!;
  const when = whenOf(take);
  const t = useCurrentFrame() / RUN_FPS;
  // The sentence that is up: from a little before it is said until the next one is.
  const starts = film.scenes.map((s) => LEAD + take.lines[s.id].start - 0.18);
  let k = 0;
  while (k < film.scenes.length - 1 && t >= starts[k + 1]) k++;
  const ink = film.art === "days" ? daysPage(t, when).ink : INK;
  const art = { t, when, intro, out, next };
  return (
    <>
      <Sequence from={Math.round(LEAD * RUN_FPS)} name="voice" layout="none">
        <Audio src={staticFile(`voice/run-${id}.mp3`)} />
      </Sequence>
      {film.art === "week" ? <Week {...art} /> : null}
      {film.art === "days" ? <Days {...art} /> : null}
      {film.art === "plan" ? <Plan {...art} /> : null}
      {film.art === "weight" ? <Weight {...art} /> : null}
      {film.art === "move" ? <Move {...art} /> : null}
      <Sentence key={film.scenes[k].id} line={film.scenes[k].line} said={take.lines[film.scenes[k].id]} t={t} ink={ink} fade={out === undefined ? 1 : 1 - go(t, out, 0.3)} />
    </>
  );
}

/** The beat under a film, and how loud under the voice (public/sound/beat.mp3, scripts/score.mjs). */
const BEAT_LEVEL = 0.2;
/**
 * A dry beat and no tune, under all five. It fades out with the film; or,
 * at `stop`, it stops dead: the last film's last sounds want silence.
 */
function Beat({ total, stop }: { total: number; stop?: number }) {
  const end = stop === undefined ? total : Math.round(stop * RUN_FPS);
  const out = stop === undefined ? 24 : 2;
  return (
    <Sequence durationInFrames={end} name="beat" layout="none">
      <Audio src={staticFile("sound/beat.mp3")} volume={(f) => BEAT_LEVEL * interpolate(f, [0, 8, end - out, end], [0, 1, 1, 0], clamp)} />
    </Sequence>
  );
}

/** What a shape sounds like when it lands, at a moment of the film. */
function Hit({ at, sound, volume = 0.5 }: { at: number; sound: "pop" | "whoosh" | "thud"; volume?: number }) {
  return (
    <Sequence from={Math.max(0, Math.round(at * RUN_FPS))} durationInFrames={RUN_FPS} name={sound} layout="none">
      <Audio src={staticFile(`sound/${sound}.mp3`)} volume={volume} />
    </Sequence>
  );
}

/** One sentence, big: each word waits, faint, and comes up as it is said. */
function Sentence({ line, said, t, ink, fade = 1 }: { line: string; said: Line; t: number; ink: string; fade?: number }) {
  // The words as written, each with the time its first sound starts.
  let n = 0;
  const words = line.split(" ").map((text) => {
    const first = said.words[n];
    n += (text.match(/[A-Za-z']+/g) ?? []).length;
    return { text, at: LEAD + (first?.start ?? said.start) - EARLY };
  });
  return (
    <div
      style={{
        position: "absolute",
        top: WORDS_Y,
        left: 90,
        right: 90,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignContent: "flex-start",
        columnGap: 22,
        fontFamily: RUBIK,
        fontWeight: 800,
        fontSize: line.length > 60 ? 78 : 96,
        lineHeight: 1.16,
        letterSpacing: "-0.01em",
        color: ink,
        opacity: fade,
      }}
    >
      {words.map((w, i) => {
        const up = go(t, w.at, 0.14);
        return (
          <span key={i} style={{ opacity: 0.16 + 0.84 * up, transform: `translateY(${(1 - up) * 10}px)` }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
}

/** `intro`: its first shape is already there, handed over by the film before. `out`: when it hands its last shape on. */
type ArtProps = { t: number; when: When; intro?: boolean; out?: number; /** What the film after this one draws: who it hands to. */ next?: RunFilm["art"] };

/** Where the three days stand in their row, and how big: the week's last circles become them. */
const DAY_SIZE = 230;
const DAY_GAP = 70;
const DAY_LEFT = (W - (3 * DAY_SIZE + 2 * DAY_GAP)) / 2;
/** The heavy weight the film on control starts with: the push triangle becomes it. */
const HEAVY = { r: 210, y: 790 };
/** The stiff line the last film starts with: the weight is pressed flat into it. */
const BAR = { from: 150, to: W - 150, thick: 54 };

// ---- every day: a week of circles ----

/**
 * Seven circles, a week, each filled in a day's colour as the voice goes.
 * The day of almost nothing is a small one, and it counts like the rest.
 * At "you went" the week hops, and slides on into the next.
 */
function Week({ t, when, out }: ArtProps) {
  const D = 112;
  const STEP = D + 26;
  const left = (W - (6 * STEP + D)) / 2;
  const days: { at: number; color: string; size?: number }[] = [
    { at: when("aim", "Aim"), color: CORAL },
    { at: when("aim", "daily"), color: COBALT },
    { at: when("lot", "lot"), color: MARIGOLD },
    { at: when("nothing", "nothing"), color: CORAL, size: 0.38 },
    { at: when("both", "Both"), color: COBALT },
    { at: when("both", "count"), color: MARIGOLD },
    { at: when("went", "went"), color: CORAL },
  ];
  const last = days[6].at;
  // The weeks after: already done, sliding in.
  const next = [COBALT, MARIGOLD, CORAL, COBALT, MARIGOLD, CORAL, COBALT, MARIGOLD];
  const slide = go(t, last + 0.5, 1.0, smooth) * STEP * 5;
  // Handing over: three circles, one of each day's colour, become the three days' shapes; the rest go.
  const turn = out === undefined ? 0 : go(t, out, TURN, smooth);
  const leave = out === undefined ? 1 : 1 - go(t, out, 0.3);
  const MOVERS = [6, 7, 8];
  return (
    <>
      {days.map((d, i) => (
        <Hit key={`pop${i}`} at={d.at} sound="pop" />
      ))}
      {[...days, ...next.map((color) => ({ at: -1, color, size: 1 }))].map((d, i) => {
        const later = i > 6;
        const shown = later ? go(t, last + 0.45, 0.2) : pop(t, 0.06 + i * 0.05);
        const full = later ? 1 : pop(t, d.at, 0.26);
        const up = hop(t, last + 0.08 + i * 0.045, 0.34) * 34;
        const mover = MOVERS.indexOf(i);
        if (turn > 0 && mover >= 0) {
          // From a circle where it stands to the day's shape where that will stand.
          const size = D + (DAY_SIZE - D) * turn;
          const x = left + i * STEP - slide + (DAY_LEFT + mover * (DAY_SIZE + DAY_GAP) - (left + i * STEP - slide)) * turn;
          const shaped = go(t, out! + TURN * 0.35, TURN * 0.4);
          return (
            <svg key={i} viewBox="0 0 48 48" style={{ position: "absolute", left: x, top: ART_Y - size / 2, width: size, height: size, overflow: "visible" }}>
              <circle cx={24} cy={24} r={24 - (LINE * 24) / size} fill={d.color} stroke={INK} strokeWidth={(LINE * 48) / size} opacity={1 - shaped} transform={`translate(24 24) scale(${1 - shaped * 0.3}) translate(-24 -24)`} />
              <polygon points={SHAPES[mover]} fill={DAY_COLORS[mover]} stroke={INK} strokeWidth={(LINE * 48) / size} strokeLinejoin="round" opacity={shaped} />
            </svg>
          );
        }
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: left + i * STEP - slide,
              top: ART_Y - D / 2 - up,
              width: D,
              height: D,
              borderRadius: D,
              boxSizing: "border-box",
              border: `${LINE}px solid ${INK}`,
              transform: `scale(${shown * leave})`,
              opacity: later ? shown : 1,
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ width: D, height: D, borderRadius: D, backgroundColor: d.color, transform: `scale(${full * (d.size ?? 1)})`, flexShrink: 0 }} />
          </div>
        );
      })}
    </>
  );
}

// ---- push, pull, legs: each day takes the page ----

/** The app's own three shapes, as it draws them (src/components/mark.tsx), on its 48 grid. */
const SHAPES = ["3,38 45,38 24,1", "3,10 45,10 24,47", "6.5,6.5 41.5,6.5 41.5,41.5 6.5,41.5"];
const DAY_COLORS = [CORAL, COBALT, MARIGOLD];

/** When each day has the page: from its sentence until the next. */
const dayTimes = (when: When) => [when("push", undefined, -0.1), when("pull", undefined, -0.1), when("legs", undefined, -0.1), when("rest", undefined, -0.15)];

/** The page under the days: paper, then each day's own colour, then paper again. */
function daysPage(t: number, when: When) {
  const [a, b, c, d] = dayTimes(when);
  const FADE = 0.22;
  let color = PAPER;
  if (t >= a) color = mix(PAPER, CORAL, go(t, a, FADE));
  if (t >= b) color = mix(CORAL, COBALT, go(t, b, FADE));
  if (t >= c) color = mix(COBALT, MARIGOLD, go(t, c, FADE));
  if (t >= d) color = mix(MARIGOLD, PAPER, go(t, d, FADE));
  // Words are light on cobalt, as in the app.
  const ink = t >= b + 0.08 && t < c + 0.08 ? BONE : INK;
  return { color, ink };
}

/**
 * Three shapes in a row, each different. Then each day alone, big, on a page
 * of its own colour, doing its move: the triangle thrusts away, the other
 * draws back, the square sits down and stands. Back in the row they take
 * turns working while the other two rest, and it starts over with push.
 */
function Days({ t, when, intro, out, next }: ArtProps) {
  const [a, b, c, d] = dayTimes(when);
  const solo = t >= a && t < d;
  const S = DAY_SIZE;
  const GAP = DAY_GAP;
  const left = DAY_LEFT;
  const turn = out === undefined ? 0 : go(t, out, TURN, smooth);
  const shape = (i: number, fill: string, style: React.CSSProperties, key?: string) => (
    <svg key={key ?? i} viewBox="0 0 48 48" style={{ position: "absolute", overflow: "visible", ...style }}>
      <polygon points={SHAPES[i]} fill={fill} stroke={INK} strokeWidth={LINE * (48 / (style.width as number))} strokeLinejoin="round" />
    </svg>
  );
  if (solo) {
    const day = t >= c ? 2 : t >= b ? 1 : 0;
    const from = [a, b, c][day];
    const cue = [when("push", "push"), when("pull", "pull"), when("legs", "legs")][day];
    const BIG = 520;
    const inn = pop(t, from + 0.04, 0.34);
    const act = hop(t, cue, 0.5);
    // Push goes away (up), pull comes back (down), legs sits down and stands.
    const y = day === 0 ? -act * 130 : day === 1 ? act * 130 : 0;
    const squat = day === 2 ? 1 - act * 0.3 : 1;
    return (
      <>
        {[a, b, c].map((at) => (
          <Hit key={at} at={at} sound="whoosh" volume={0.35} />
        ))}
        {shape(day, PAPER, { left: (W - BIG) / 2, top: ART_Y - BIG / 2 + y, width: BIG, height: BIG, transformOrigin: "50% 85%", transform: `scale(${inn * (day === 2 ? 1 + act * 0.12 : 1)}, ${inn * squat})` }, `solo-${day}`)}
      </>
    );
  }
  // The row: before the days, and after.
  const after = t >= d;
  const BEAT = 0.55;
  const again = when("over", "starts");
  let working = -1;
  let since = 0;
  if (after && t < again) {
    const beat = Math.floor((t - d - 0.25) / BEAT);
    if (beat >= 0) [working, since] = [beat % 3, d + 0.25 + beat * BEAT];
  } else if (t >= again) [working, since] = [0, again + 0.3];
  return (
    <>
      {[a, b, c, d].map((at) => (
        <Hit key={at} at={at} sound="whoosh" volume={0.35} />
      ))}
      {SHAPES.map((_, i) => {
        const shown = (after ? pop(t, d + 0.05 + i * 0.06) : intro ? 1 : pop(t, 0.08 + i * 0.1)) * (out !== undefined && i > 0 && next !== "plan" ? 1 - go(t, out, 0.3) : 1);
        // Before: each bobs in its own time, each day different. After: the one working lifts, the others rest, pale.
        const idle = after ? 0 : Math.sin(t * (2.2 + i * 0.7) + i * 2) * 14 * go(t, 0, 0.6);
        const on = i === working ? go(t, since, 0.14) : 0;
        const wave = t >= again ? hop(t, again + i * 0.09, 0.3) * 40 : 0;
        const fill = after ? mix(PAPER, DAY_COLORS[i], 0.22 + 0.78 * on) : DAY_COLORS[i];
        if (turn > 0 && next === "plan") {
          // Handing over to the plan: each day's shape squares off into a card, in its colour, where it stands.
          const card = go(t, out!, TURN * 0.6);
          const x = left + i * (S + GAP);
          return (
            <svg key={`card${i}`} viewBox={`0 0 ${S} ${S}`} style={{ position: "absolute", left: x, top: ART_Y - S / 2, width: S, height: S, overflow: "visible" }}>
              <polygon points={SHAPES[i]} transform={`scale(${S / 48})`} fill={fill} stroke={INK} strokeWidth={LINE * (48 / S)} strokeLinejoin="round" opacity={1 - card} />
              <rect x={LINE / 2} y={LINE / 2} width={S - LINE} height={S - LINE} rx={PLAN_CARD.rx} fill={DAY_COLORS[i]} stroke={INK} strokeWidth={LINE} opacity={card} />
            </svg>
          );
        }
        if (turn > 0 && i === 0) {
          // Handing over: push, lit, goes to where the heavy weight will sit and rounds off into it.
          const size = S * 1.1 + (HEAVY.r * 2 - S * 1.1) * turn;
          const cx = left + S / 2 + (W / 2 - (left + S / 2)) * turn;
          const cy = ART_Y - 36 + (HEAVY.y - (ART_Y - 36)) * turn;
          const round = go(t, out! + TURN * 0.35, TURN * 0.4);
          return (
            <svg key="turn" viewBox="0 0 48 48" style={{ position: "absolute", left: cx - size / 2, top: cy - size / 2, width: size, height: size, overflow: "visible" }}>
              <polygon points={SHAPES[0]} fill={CORAL} stroke={INK} strokeWidth={(LINE * 48) / size} strokeLinejoin="round" opacity={1 - round} />
              <circle cx={24} cy={24} r={24} fill={CORAL} stroke={INK} strokeWidth={(LINE * 48) / size} opacity={round} transform={`translate(24 24) scale(${0.7 + round * 0.3}) translate(-24 -24)`} />
            </svg>
          );
        }
        return shape(i, fill, { left: left + i * (S + GAP), top: ART_Y - S / 2 + idle - on * 36 - wave, width: S, height: S, transform: `scale(${shown * (1 + on * 0.1)}) rotate(${after && i !== working ? 0 : 0}deg)` });
      })}
    </>
  );
}

// ---- the plan: a stack of cards that is yours ----

/** A workout's card in the plan: how wide and high, the gap to the next, its corner. */
const PLAN_CARD = { w: 620, h: 122, gap: 26, rx: 40 };
const GREY = "#D3D7E0";

/**
 * The three days stack up as the plan's cards. One is moved above another,
 * one is paused and goes grey, one has what is in it changed. A card of
 * your own joins them, and the turn runs down the stack, past the paused
 * one. Then the plan steps aside for a second plan beside it, and which one
 * is in use goes over and back.
 */
function Plan({ t, when, intro, out }: ArtProps) {
  const { w: CW, h: CH, gap: G, rx: RX } = PLAN_CARD;
  const tm = when("move", "Move");
  const tp = when("move", "Pause");
  const tc = when("move", "Change");
  const ta = when("add", "Add");
  const tt = when("add", "turn", -0.25);
  const tn = when("another", "another", -0.2);
  const ts = when("another", "switch");
  const tw = when("another", "whenever");
  // From the row the days stood in to a stack, one under the other.
  const stack = intro ? go(t, 0.05, 0.55, smooth) : 1;
  const born = intro ? 1 : 0;
  const swap = go(t, tm, 0.45, smooth);
  const aside = hop(t, tm, 0.45) * 80;
  const paused = go(t, tp, 0.25);
  const n = 3 + go(t, ta, 0.4, smooth);
  // The turn: each card in turn steps out, the paused one passed over.
  const TURNS = [0, 1, 3];
  const STEP = 0.3;
  const stepOf = (slot: number) => {
    const i = TURNS.indexOf(slot);
    return i < 0 ? 0 : hop(t, tt + i * STEP, STEP);
  };
  // A second plan: this one steps aside, small; which is in use goes over, and back.
  const two = go(t, tn, 0.45, smooth);
  const use = go(t, ts, 0.3, smooth) - go(t, tw, 0.3, smooth);
  const turn = out === undefined ? 0 : go(t, out, TURN, smooth);
  const gone = out === undefined ? 1 : 1 - go(t, out, 0.3);
  const plan = (side: -1 | 1) => {
    const inUse = side < 0 ? 1 - use : use;
    return { cx: W / 2 + side * 250 * two, scale: 1 + two * (0.52 + 0.12 * inUse - 1), opacity: 1 + two * (0.3 + 0.7 * inUse - 1) };
  };
  const mine = plan(-1);
  const other = plan(1);
  type Card = { key: string; color: string; slot: number; x?: number; shown?: number; row?: number; pills?: string[] };
  const cards: Card[] = [
    { key: "push", color: CORAL, slot: swap, x: aside, row: 0 },
    { key: "pull", color: COBALT, slot: 1 - swap, x: -aside, row: 1, pills: [PAPER, mix(PAPER, LILAC, pop(t, tc + 0.12, 0.3)), PAPER] },
    { key: "legs", color: mix(MARIGOLD, GREY, paused), slot: 2, row: 2 },
    { key: "own", color: MINT, slot: 3, shown: pop(t, ta, 0.32) },
  ];
  const draw = (c: Card, at: { cx: number; scale: number; opacity: number }, count: number, key: string) => {
    const shown = c.shown ?? 1;
    if (shown <= 0) return null;
    const step = at === mine ? stepOf(Math.round(c.slot)) : 0;
    const k = at.scale * shown * (1 + step * 0.06) * (c.key === "legs" ? 1 - paused * 0.05 : 1);
    // In the stack; or, for the three days as they arrive, in their row.
    const sx = at.cx + (c.x ?? 0) * at.scale + step * 46;
    const sy = ART_Y + (c.slot - (count - 1) / 2) * (CH + G) * at.scale;
    const m = c.row === undefined ? 1 : stack;
    const rx0 = DAY_LEFT + (c.row ?? 0) * (DAY_SIZE + DAY_GAP) + DAY_SIZE / 2;
    let cx = rx0 + (sx - rx0) * m;
    let cy = ART_Y + (sy - ART_Y) * m;
    let w = (DAY_SIZE + (CW - DAY_SIZE) * m) * k;
    let h = (DAY_SIZE + (CH - DAY_SIZE) * m) * k;
    let r = RX * k;
    let opacity = at.opacity * (c.row === undefined || born ? 1 : pop(t, 0.08 + (c.row ?? 0) * 0.08, 0.3));
    // Handing over: push becomes the heavy weight the next film starts with; the rest go.
    if (out !== undefined && c.key === "push") {
      cx += (W / 2 - cx) * turn;
      cy += (HEAVY.y - cy) * turn;
      w += (HEAVY.r * 2 - w) * turn;
      h += (HEAVY.r * 2 - h) * turn;
      r += (HEAVY.r - r) * turn;
      opacity = 1;
    } else opacity *= gone;
    const pills = (c.pills ?? [PAPER, PAPER, PAPER]).map((fill, i) => {
      const pw = 96 * k;
      const ph = 40 * k;
      // What is in it, changed: the middle one goes and another comes in its place.
      const changed = c.pills && i === 1 ? 1 - hop(t, tc, 0.24) : 1;
      return <rect key={i} x={cx + w / 2 - (38 + (3 - i) * 116) * k} y={cy - ph / 2} width={pw} height={ph} rx={ph / 2} fill={fill} stroke={INK} strokeWidth={6} opacity={m * (out !== undefined ? gone : 1)} transform={`translate(${cx + w / 2 - (38 + (3 - i) * 116) * k + pw / 2} ${cy}) scale(${changed}) translate(${-(cx + w / 2 - (38 + (3 - i) * 116) * k + pw / 2)} ${-cy})`} />;
    });
    return (
      <g key={key} opacity={opacity}>
        <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={Math.min(r, h / 2)} fill={out !== undefined && c.key === "push" ? CORAL : c.color} stroke={INK} strokeWidth={LINE} />
        {pills}
      </g>
    );
  };
  return (
    <>
      <Hit at={tm} sound="whoosh" volume={0.35} />
      <Hit at={tp} sound="pop" />
      <Hit at={tc + 0.12} sound="pop" />
      <Hit at={ta} sound="pop" />
      <Hit at={tn} sound="whoosh" volume={0.35} />
      <Hit at={ts} sound="pop" />
      <Hit at={tw} sound="pop" />
      <svg viewBox={`0 0 ${W} 1200`} style={{ position: "absolute", left: 0, top: 0, width: W, height: 1200, overflow: "visible" }}>
        {two > 0
          ? [LILAC, MINT, COBALT].map((color, i) => draw({ key: `o${i}`, color, slot: i, shown: pop(t, tn + 0.1 + i * 0.07, 0.3) }, other, 3, `other${i}`))
          : null}
        {/* Push last, so it is on top as it is moved, and as it leaves. */}
        {[cards[2], cards[3], cards[1], cards[0]].map((c) => draw(c, mine, n, c.key))}
      </svg>
    </>
  );
}

// ---- control: a weight on its track ----

/**
 * A weight on a track. Too big, it is heaved and drops back. Smaller, it
 * glides. It swings off the track and is brought back. Lighter still, between
 * two guides, straight up and down; and then it grows, gliding all the while.
 */
function Weight({ t, when, intro, out }: ArtProps) {
  const TOP = 400;
  const BOTTOM = 940;
  const tc = when("control");
  const ts = when("swing");
  const tm = when("swing", "momentum");
  const tl = when("lighter");
  const tf = when("lighter", "Focus");
  const tg = when("stronger");
  // How big: heavy, then right, then light, then stronger in three steps.
  let r = HEAVY.r;
  r += (120 - 210) * go(t, tc, 0.4, smooth);
  r += (84 - 120) * go(t, tl, 0.4, smooth);
  r += 26 * pop(t, tg, 0.3) + 26 * pop(t, when("stronger", "stronger"), 0.3) + 22 * pop(t, when("stronger", "Stay"), 0.3);
  // Where: heaved in jerks and dropped; then one slow, even glide for the rest of the film.
  const heave = Math.abs(Math.sin(t * 5.2)) * (0.6 + 0.4 * Math.sin(t * 23)) * 54;
  const glide = (BOTTOM + TOP) / 2 + 80 + ((BOTTOM - TOP) / 2 - 20) * Math.cos(((t - tc) * 2 * Math.PI) / 3.3);
  const k = go(t, tc, 0.35, smooth);
  const rest = HEAVY.y;
  const y = (1 - k) * (rest - heave) + k * Math.min(glide, BOTTOM + 60 - r);
  const shake = (1 - k) * Math.sin(t * 41) * 7;
  // Swinging: off the track, side to side, then brought back to it.
  const wild = go(t, ts, 0.25) * (1 - go(t, tm, 0.8, smooth));
  const swing = wild * Math.sin((t - ts) * 7.4) * 250;
  const lift = wild * Math.abs(Math.sin((t - ts) * 7.4)) * -70;
  const guides = go(t, tf, 0.35);
  // Handing over: the track goes, and the weight is pressed flat into the line the next film starts with.
  const turn = out === undefined ? 0 : go(t, out, TURN, smooth);
  const gone = out === undefined ? 1 : 1 - go(t, out, 0.3);
  const cx = W / 2 + swing + shake;
  const cy = (y + lift) * (1 - turn) + ART_Y * turn;
  const wide = r * 2 + (BAR.to - BAR.from + BAR.thick - LINE - r * 2) * turn;
  const high = r * 2 + (BAR.thick - LINE - r * 2) * turn;
  const big = intro ? 1 : pop(t, 0.12, 0.34);
  // Each time the heavy one drops back.
  const drops = [1, 2, 3, 4].map((n) => (n * Math.PI) / 5.2).filter((at) => at < tc);
  return (
    <>
    {drops.map((at) => (
      <Hit key={at} at={at} sound="thud" volume={0.6} />
    ))}
    <svg viewBox={`0 0 ${W} 1200`} style={{ position: "absolute", left: 0, top: 0, width: W, height: 1200, overflow: "visible" }}>
      {/* The track, and its two ends. */}
      <g opacity={pop(t, 0.05, 0.3) * gone} stroke={INK} strokeWidth={LINE} strokeLinecap="round">
        <line x1={W / 2} y1={TOP - 110} x2={W / 2} y2={BOTTOM + 60} />
        <line x1={W / 2 - 150} y1={BOTTOM + 60} x2={W / 2 + 150} y2={BOTTOM + 60} />
      </g>
      {/* Form: two guides the weight stays between. */}
      {[-1, 1].map((side) => (
        <line key={side} x1={W / 2 + side * 150} y1={TOP - 110} x2={W / 2 + side * 150} y2={TOP - 110 + (BOTTOM + 60 - TOP + 110) * guides} stroke={INK} strokeWidth={LINE} strokeLinecap="round" strokeDasharray="2 30" opacity={guides > 0 ? gone : 0} />
      ))}
      <rect x={cx - (wide * big) / 2} y={cy - (high * big) / 2} width={wide * big} height={high * big} rx={(high * big) / 2} fill={mix(CORAL, LILAC, turn)} stroke={INK} strokeWidth={LINE} />
    </svg>
    </>
  );
}

// ---- moving well: a line that flows, a workout, a couch ----

/** The sounds of getting up, after the last word: each from when, for how long. */
const GROAN = [0.25, 1.7];
const CRACK = [2.0, 1.1];
const FART = [3.2, 0.9];

/**
 * A stiff line that learns to flow. Then a workout as a row of cards:
 * mobility first and a stretch last, in lilac. Then the couch: someone gets
 * up from it, with the whole soundtrack.
 */
function Move({ t, when, intro }: ArtProps) {
  const ta = when("also", "moving");
  const to = when("opens", undefined, -0.1);
  const tcouch = when("couch", undefined, -0.1);
  const end = when.end("couch");
  // 1. The line: stiff, twitching; then a wave.
  const lineOut = go(t, to, 0.3);
  const amp = go(t, ta, 0.6, smooth) * 120 * (1 - lineOut);
  const stiff = (1 - go(t, ta, 0.3)) * Math.sin(t * 37) * 3;
  const N = 60;
  const X0 = BAR.from;
  const X1 = BAR.to;
  const points = Array.from({ length: N + 1 }, (_, i) => {
    const x = X0 + ((X1 - X0) * i) / N;
    const y = ART_Y + stiff + amp * Math.sin((i / N) * Math.PI * 2.5 - (t - ta) * 4.2);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  // 2. The workout: seven cards, the first and the last in lilac.
  const CARD = 108;
  const STEP = CARD + 28;
  const left = (W - (6 * STEP + CARD)) / 2;
  const rowOut = go(t, tcouch, 0.25);
  const first = when("opens", "opens");
  const lastAt = when("opens", "ends");
  // 3. The couch.
  const s = t - end;
  const couchIn = pop(t, tcouch + 0.1, 0.4);
  const SEAT_Y = ART_Y + 120;
  const R = 92;
  // Up in three goes: a long heave with the groan, two jolts with the cracks, a last hop with the third sound.
  const heave = go(s, GROAN[0], GROAN[1], Easing.inOut(Easing.quad)) * 110;
  const jolt = (pop(s, CRACK[0], 0.16) + pop(s, CRACK[0] + 0.45, 0.16)) * 45;
  const final = pop(s, FART[0], 0.3) * 60;
  const tremble = s > GROAN[0] && s < GROAN[0] + GROAN[1] ? Math.sin(s * 46) * 5 : 0;
  const up = heave + jolt + final;
  const who = { x: W / 2 - 70 + tremble, y: SEAT_Y - R + 4 - up };
  const cracks = [CRACK[0], CRACK[0] + 0.45];
  const puff = go(s, FART[0], 0.8);
  return (
    <>
      {[GROAN, CRACK, FART].map(([at], i) => (
        <Sequence key={i} from={Math.round((end + at) * RUN_FPS)} name={["groan", "crack", "fart"][i]}>
          <Audio src={staticFile(`sound/couch-${["groan", "crack", "fart"][i]}.mp3`)} volume={0.9} />
        </Sequence>
      ))}
      <svg viewBox={`0 0 ${W} 1200`} style={{ position: "absolute", left: 0, top: 0, width: W, height: 1200, overflow: "visible" }}>
        {lineOut < 1 ? (
          <g opacity={(intro ? 1 : pop(t, 0.06, 0.3)) * (1 - lineOut)} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={points} stroke={INK} strokeWidth={BAR.thick} />
            <path d={points} stroke={LILAC} strokeWidth={BAR.thick - LINE * 2} />
          </g>
        ) : null}
        {t >= to && rowOut < 1
          ? Array.from({ length: 7 }, (_, i) => {
              const edge = i === 0 || i === 6;
              const lit = edge ? pop(t, i === 0 ? first : lastAt, 0.3) : 0;
              const shown = pop(t, to + 0.08 + i * 0.05, 0.3) * (1 - rowOut);
              const x = left + i * STEP;
              const y = ART_Y - CARD * 0.7 - lit * 26;
              return (
                <rect key={i} x={x} y={y} width={CARD} height={CARD * 1.4} rx={26} fill={edge ? mix(PAPER, LILAC, Math.min(1, lit)) : PAPER} stroke={INK} strokeWidth={LINE} transform={`translate(${x + CARD / 2} ${y + CARD * 0.7}) scale(${shown}) translate(${-(x + CARD / 2)} ${-(y + CARD * 0.7)})`} />
              );
            })
          : null}
        {t >= tcouch ? (
          <g transform={`translate(${W / 2} ${SEAT_Y}) scale(${couchIn}) translate(${-W / 2} ${-SEAT_Y})`}>
            {/* The third sound, drawn: three puffs going off behind. */}
            {s >= FART[0]
              ? [0, 1, 2].map((i) => (
                  <circle key={i} cx={who.x - R - 30 - puff * (70 + i * 55)} cy={who.y + R * 0.55 - i * 26 - puff * 20} r={(18 + i * 9) * Math.sin(Math.min(1, puff * 1.2) * Math.PI * 0.75 + 0.3)} fill={PAPER} stroke={INK} strokeWidth={LINE} opacity={1 - puff * puff} />
                ))
              : null}
            {/* The couch: a back, a seat, two arms. */}
            <rect x={W / 2 - 310} y={SEAT_Y - 210} width={620} height={300} rx={46} fill={MARIGOLD} stroke={INK} strokeWidth={LINE} />
            {/* Whoever is getting up. */}
            <circle cx={who.x} cy={who.y} r={R} fill={LILAC} stroke={INK} strokeWidth={LINE} />
            <rect x={W / 2 - 330} y={SEAT_Y} width={660} height={130} rx={40} fill={MARIGOLD} stroke={INK} strokeWidth={LINE} />
            <rect x={W / 2 - 390} y={SEAT_Y - 90} width={120} height={220} rx={44} fill={MARIGOLD} stroke={INK} strokeWidth={LINE} />
            <rect x={W / 2 + 270} y={SEAT_Y - 90} width={120} height={220} rx={44} fill={MARIGOLD} stroke={INK} strokeWidth={LINE} />
            {/* The knees: little cracks of ink beside them. */}
            {cracks.map((at, i) => {
              const k = go(s, at, 0.32);
              if (k <= 0 || k >= 1) return null;
              const cx = who.x + (i === 0 ? R + 40 : -R - 40);
              const cy = who.y + R * 0.2;
              return [-40, 0, 40].map((deg) => {
                const rad = ((deg + (i === 0 ? 0 : 180)) * Math.PI) / 180;
                const a = 14 + k * 30;
                const b = 44 + k * 46;
                return <line key={`${i}${deg}`} x1={cx + Math.cos(rad) * a} y1={cy + Math.sin(rad) * a} x2={cx + Math.cos(rad) * b} y2={cy + Math.sin(rad) * b} stroke={INK} strokeWidth={LINE} strokeLinecap="round" opacity={1 - k} />;
              });
            })}
          </g>
        ) : null}
      </svg>
    </>
  );
}
