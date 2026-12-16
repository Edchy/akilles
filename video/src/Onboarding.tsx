import { loadFont } from "@remotion/google-fonts/Rubik";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

import CLIP_FRAMES from "../public/app/frames.json";
import chapterVoices from "../public/voice/chapters.json";
import film from "../public/voice/film.json";
import { CHAPTERS, type ChapterId } from "./chapters";
import {
  CREAM,
  INK,
  MUTED,
  PAPER,
  SCENES,
  TAP_CIRCLES,
  TAP_START,
  type AppShot,
  type ClayShot,
  type Cue,
  type Scene,
  type Shot,
} from "./script";

export const FPS = 30;
const W = 1080;

/** Before a line, the picture is already up this long; after it, it holds a breath. */
const LEAD = 0.5;
const TAIL = 0.6;
/** After the last line, the K holds this long. */
const HOLD = 1.8;
/** Scenes dissolve into each other over this many frames. */
const BLEND = 8;
/** In a chapter, a scene goes to paper and the next comes up, each over this many frames. */
const DIP = 5;

/** The picture fills the frame above the words; the words sit low, under it. */
const STAGE_H = 1600;
const WORDS_TOP = 1640;
/** A clay picture is 3:2, drawn this wide (wider than the frame: he fills it). */
const PIC_W = 1720;
const PIC_H = PIC_W * (2 / 3);

/**
 * The app's one face, Rubik (Fresh Clay, December 2026): 800 for the name,
 * 500 for the words. Loaded from Google Fonts, so the film keeps no font files.
 */
const { fontFamily: RUBIK, waitUntilDone } = loadFont("normal", { weights: ["500", "800"], subsets: ["latin"] });
const DISPLAY = RUBIK;
const ROUNDED = RUBIK;

type Line = { start: number; end: number; words: { word: string; start: number; end: number }[] };

// ---- the timeline: built from the voice's own timings ----

type Timed = { scene: Scene; line: Line; start: number; lead: number; length: number; /** The take its line is in. */ voice: string; /** Goes to paper and comes back between scenes, instead of dissolving. */ dip: boolean; /** Comes in, and goes out, without going to paper: the same picture carries on (`holds`). */ joined: [boolean, boolean] };

/** A film's scenes laid end to end by its take's timings; the last holds `hold` seconds. */
const timelineOf = (scenes: Scene[], lines: Record<string, Line>, voice: string, hold: number, dip = false): Timed[] => {
  let at = 0;
  return scenes.map((scene, i) => {
    const line = lines[scene.id];
    if (!line) throw new Error(`No line "${scene.id}" in ${voice}: record it again`);
    const lead = scene.lead ?? LEAD;
    const last = i === scenes.length - 1;
    const length = lead + (line.end - line.start) + (last ? hold : TAIL);
    const joined: [boolean, boolean] = [!!scene.holds, !!scenes[i + 1]?.holds];
    const timed = { scene, line, start: at, lead, length, voice, dip, joined };
    // A dissolve overlaps the two scenes; a dip lets one go before the next comes.
    at += dip ? length : length - BLEND / FPS;
    return timed;
  });
};

const TIMELINE: Timed[] = timelineOf(SCENES, film.lines as Record<string, Line>, "voice/film.mp3", HOLD);

const framesOf = (timeline: Timed[]) => {
  const last = timeline[timeline.length - 1];
  return Math.ceil((last.start + last.length) * FPS);
};
export const filmFrames = () => framesOf(TIMELINE);

/**
 * The first run's chapters (src/chapters.ts): each its own short film, the
 * same clay pictures, captions and voice as the intro, with no music. One
 * take a chapter (`npm run voice -- --film=<id>`), its timings in
 * public/voice/chapters.json; a chapter not recorded yet has no film.
 */
const CHAPTER_HOLD = 0.9;
const CHAPTER_VOICES = chapterVoices as Record<string, { lines: Record<string, Line> } | undefined>;
export const recordedChapters = (): ChapterId[] => (Object.keys(CHAPTERS) as ChapterId[]).filter((id) => CHAPTER_VOICES[id]);
const chapterTimeline = (id: ChapterId) => timelineOf(CHAPTERS[id], CHAPTER_VOICES[id]!.lines, `voice/${id}.mp3`, CHAPTER_HOLD, true);
export const chapterFrames = (id: ChapterId) => framesOf(chapterTimeline(id));

export const Chapter = ({ id }: { id: ChapterId }) => {
  useFonts();
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      {chapterTimeline(id).map((t) => (
        <Sequence key={t.scene.id} from={sec(t.start)} durationInFrames={sec(t.length)} name={t.scene.id}>
          <SceneView t={t} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const sec = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const smooth = { ...clamp, easing: Easing.inOut(Easing.cubic) } as const;

/** A cue, as seconds into its scene. */
const cueAt = (t: Timed, cue: Cue | undefined): number => {
  if (cue === undefined) return 0;
  if (typeof cue === "number") return t.lead + cue;
  const want = cue.word.toLowerCase();
  const w = t.line.words.filter((x) => x.word.toLowerCase() === want)[(cue.nth ?? 1) - 1];
  if (!w) throw new Error(`No "${cue.word}" (${cue.nth ?? 1}) in "${t.scene.line}"`);
  return t.lead + (w.start - t.line.start) + (cue.plus ?? 0);
};

/** The scene's own time, in seconds. */
const useSeconds = () => useCurrentFrame() / FPS;

/** The app's own face, loaded before the first frame is drawn. */
function useFonts() {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    waitUntilDone().then(() => continueRender(handle));
  }, [handle]);
}

// ---- the film ----

export const Onboarding = () => {
  useFonts();
  const total = filmFrames();
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      {TIMELINE.map((t) => (
        <Sequence key={t.scene.id} from={sec(t.start)} durationInFrames={sec(t.length)} name={t.scene.id}>
          <SceneView t={t} />
        </Sequence>
      ))}
      <Score total={total} />
    </AbsoluteFill>
  );
};

function SceneView({ t }: { t: Timed }) {
  const frame = useCurrentFrame();
  // A chapter's scenes are different pictures of the same figure: dissolved,
  // the two show through each other for a moment (a bench press over a row).
  // So each goes to paper and the next comes up from it.
  const up = t.dip && t.joined[0] ? 1 : interpolate(frame, [0, t.dip ? DIP : BLEND], [0, 1], clamp);
  const down = t.dip && !t.joined[1] ? interpolate(frame, [sec(t.length) - DIP, sec(t.length)], [1, 0], clamp) : 1;
  const fadeIn = up * down;
  const s = frame / FPS;
  const shots = t.scene.shots;
  // Which shot is up: the last one whose cue has come.
  const starts = shots.map((shot) => cueAt(t, shot.from));
  let k = 0;
  while (k < shots.length - 1 && s >= starts[k + 1]) k++;
  return (
    <AbsoluteFill style={{ opacity: fadeIn, backgroundColor: PAPER }}>
      <Sequence from={sec(t.lead)} name="voice">
        <Audio
          src={staticFile(t.voice)}
          startFrom={Math.max(0, sec(t.line.start - 0.04))}
          // The line's edges sit in the pauses heard in the take (scripts/snap.mjs);
          // a breath more, never into the next line.
          endAt={sec(t.line.end + 0.06)}
        />
      </Sequence>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: STAGE_H, overflow: "hidden" }}>
        {shots.map((shot, i) => {
          const from = starts[i];
          const until = i < shots.length - 1 ? starts[i + 1] : t.length;
          // An app screen grows out of what's under it, so the one before stays up beneath it.
          const opening = shots[i + 1] && shots[i + 1].kind !== "clay" && shots[i + 1].kind !== "logo";
          const shown = i === k || (opening && i === k - 1 && s < starts[k] + 0.6);
          if (!shown) return null;
          return (
            <Sequence key={i} from={sec(from)} name={shot.kind === "clay" ? shot.id : shot.kind} layout="none">
              <ShotView shot={shot} t={t} span={until - from} offset={from} />
            </Sequence>
          );
        })}
      </div>
      {t.scene.shots[0].kind === "logo" ? null : <Caption t={t} />}
    </AbsoluteFill>
  );
}

function ShotView({ shot, t, span, offset }: { shot: Shot; t: Timed; span: number; offset: number }) {
  switch (shot.kind) {
    case "clay":
      return <ClayView shot={shot} t={t} span={span} offset={offset} />;
    case "app":
      return (
        <Screen opens={shot.opens}>
          <AppView shot={shot} at={cueAt(t, shot.at) - offset} />
        </Screen>
      );
    case "logo":
      return <LogoView t={t} />;
  }
}

// ---- clay ----

/** A tiny shake every other frame, as a stop-motion set never quite holds still. */
const boil = (frame: number) => {
  const step = Math.floor(frame / 2);
  const r = (n: number) => {
    const x = Math.sin(step * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x) - 0.5;
  };
  return { x: r(1) * 2.4, y: r(2) * 2.4, rot: r(3) * 0.25 };
};

/** The clay fellow on the page: his poses flip like stop-motion while the camera drifts in. */
function ClayView({ shot, t, span, offset }: { shot: ClayShot; t: Timed; span: number; offset: number }) {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  // Pose cues are in the scene's time; this shot's time starts at `offset`.
  const poses = shot.poses.map((p) => ({ n: p.n, at: Math.max(0, cueAt(t, p.at) - offset) }));
  let p = 0;
  while (p < poses.length - 1 && s >= poses[p + 1].at) p++;
  let pose = poses[p].n;
  let prev: number | undefined;
  let mix = 1;
  if (shot.cycle && p === poses.length - 1) {
    // After the last cue, flip between this pose and its partner.
    const flips = Math.floor((s - poses[p].at) / shot.cycle);
    if (flips % 2 === 1) pose = pose ^ 1;
  } else if (shot.melt && p > 0) {
    prev = poses[p - 1].n;
    mix = interpolate(s - poses[p].at, [0, shot.melt], [0, 1], smooth);
  }
  const [z0, z1] = shot.zoom ?? [1, 1.06];
  const zoom = interpolate(s, [0, span], [z0, z1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const [fx, fy] = shot.focus ?? [0.5, 0.5];
  // The intro film's pictures tremble a little, like a stop-motion set. A
  // chapter's hold still: there the figure is smaller in frame and explaining
  // something, and the tremble read as a fault.
  const b = t.dip ? { x: 0, y: 0, rot: 0 } : boil(frame);
  const run = shot.travel ? shot.travel * (s - span / 2) : 0;
  const hop = shot.hop && shot.cycle ? -Math.abs(Math.sin((Math.PI * s) / shot.cycle)) * 22 : 0;
  const picture = (n: number, opacity: number) => (
    <Img
      key={n}
      src={staticFile(`clay/${shot.id}-${n}.jpg`)}
      style={{ position: "absolute", left: 0, top: 0, width: PIC_W, height: PIC_H, opacity }}
    />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: shot.dusk ? "#F6EDE4" : PAPER }}>
      <div
        style={{
          position: "absolute",
          left: (W - PIC_W) / 2,
          top: (STAGE_H - PIC_H) / 2 - 40,
          width: PIC_W,
          height: PIC_H,
          transformOrigin: `${fx * 100}% ${fy * 100}%`,
          transform: `translate(${b.x + run}px, ${b.y + hop}px) rotate(${b.rot}deg) scale(${zoom})`,
          ...(shot.dusk ? { filter: "sepia(0.18) saturate(1.1) brightness(0.98)" } : {}),
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 10%, black 90%, transparent), linear-gradient(to bottom, transparent, black 8%, black 92%, transparent)",
          WebkitMaskComposite: "source-in",
        }}
      >
        {prev !== undefined && mix < 1 ? picture(prev, 1) : null}
        {picture(pose, prev !== undefined ? mix : 1)}
      </div>
      {shot.dusk ? (
        // The light on the way home: warm low down, a little violet up top.
        <AbsoluteFill
          style={{
            background: "linear-gradient(to bottom, rgba(150, 120, 190, 0.16), rgba(255, 190, 140, 0.0) 45%, rgba(255, 170, 110, 0.2))",
            mixBlendMode: "multiply",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
}

// ---- the app ----

/** The phone's screen: the app's 393 × 852 points, at 700 wide. */
const SCREEN = { left: 190, top: 40, width: 700, height: 1518, radius: 70 };
/** Film pixels to an app point. */
const PT = SCREEN.width / 393;

/** The app, full size: it grows out of the phone in his hands. */
function Screen({ opens, children }: { opens?: boolean; children: ReactNode }) {
  const frame = useCurrentFrame();
  const g = opens ? interpolate(frame, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 1;
  // From the phone (about where it is in the picture, zoomed) to the screen.
  const from = { x: 540, y: 700, w: 90, h: 190 };
  const w = from.w + (SCREEN.width - from.w) * g;
  const h = from.h + (SCREEN.height - from.h) * g;
  const x = from.x + (SCREEN.left + SCREEN.width / 2 - from.x) * g - w / 2;
  const y = from.y + (SCREEN.top + SCREEN.height / 2 - from.y) * g - h / 2;
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: PAPER, opacity: g }} />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: 18 + (SCREEN.radius - 18) * g,
          backgroundColor: "#EEF0F4",
          border: `6px solid ${INK}`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: SCREEN.width,
            height: SCREEN.height,
            transformOrigin: "0 0",
            transform: `scale(${w / SCREEN.width}, ${h / SCREEN.height})`,
            opacity: interpolate(g, [0.5, 1], [0, 1], clamp),
          }}
        >
          {children}
        </div>
      </div>
    </>
  );
}



/** The real app, from its recording, timed so its moment lands on the word; and the finger doing it. */
function AppView({ shot, at }: { shot: AppShot; at: number }) {
  const s = useSeconds();
  const [a, b] = shot.span;
  const clipT = Math.min(b, Math.max(a, shot.event + (s - at)));
  const n = Math.min(CLIP_FRAMES[shot.clip] - 1, Math.round(clipT * FPS));
  const [px, py] = shot.point ?? [0, 0];
  return (
    <AbsoluteFill>
      <Img src={staticFile(`app/${shot.clip}/${String(n).padStart(4, "0")}.jpg`)} style={{ width: SCREEN.width, height: SCREEN.height }} />
      {shot.finger === "tap" ? <Finger tap={at} x={px * PT} y={py * PT} /> : null}
      {shot.finger === "swipe-left" || shot.finger === "swipe-right" ? (
        <Finger tap={at} x={px * PT} y={py * PT} swipe={(shot.finger === "swipe-left" ? -1 : 1) * 260 * PT} />
      ) : null}
    </AbsoluteFill>
  );
}

/**
 * A fingertip, three times the app's hint (components/hint.tsx), placed by
 * its tip: it comes in, presses, and goes — or, with `swipe`, presses and
 * drags that far across before it lifts.
 */
function Finger({ tap, x, y, swipe = 0 }: { tap: number; x: number; y: number; swipe?: number }) {
  const s = useSeconds();
  const drag = swipe ? 0.32 : 0;
  const seen = interpolate(s, [tap - 0.6, tap - 0.3, tap + drag + 0.45, tap + drag + 0.75], [0, 1, 1, 0], clamp);
  if (seen <= 0) return null;
  const come = interpolate(s, [tap - 0.6, tap], [1, 0], smooth);
  const along = swipe ? interpolate(s, [tap, tap + drag], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }) : 0;
  const down = s >= tap && s < tap + Math.max(0.18, drag);
  const go = interpolate(s, [tap + drag + 0.3, tap + drag + 0.75], [0, 1], smooth);
  const dx = 70 * come + 50 * go + swipe * along;
  const dy = 130 * come + 90 * go + (down ? 6 : 0);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 39 + dx,
        top: y - 9 + dy,
        width: 78,
        height: 192,
        opacity: seen,
        transform: `rotate(-14deg) scale(${down ? 0.95 : 1})`,
        transformOrigin: "39px 9px",
        filter: "drop-shadow(0 18px 18px rgba(0,0,0,0.28))",
        zIndex: 50,
      }}
    >
      <svg width={78} height={192} viewBox="0 0 26 64">
        <rect x={1} y={1} width={24} height={62} rx={12} fill={CREAM} stroke={INK} strokeWidth={2} />
        <path
          d="M6.5 14 a6.5 6.5 0 0 1 13 0 v5 a2.5 2.5 0 0 1 -2.5 2.5 h-8 a2.5 2.5 0 0 1 -2.5 -2.5 z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={1.2}
          opacity={0.8}
        />
        <path d="M8 38 h10 M8 50 h10" stroke={INK} strokeWidth={1.3} strokeLinecap="round" opacity={0.45} />
      </svg>
    </div>
  );
}

// ---- the close ----

const LOGO_SECONDS = 4.04;

/** The ball of black clay shaped into the K; the name as it's said, then the line. */
function LogoView({ t }: { t: Timed }) {
  const frame = useCurrentFrame();
  const name = cueAt(t, { word: "Klay" });
  const line = cueAt(t, { word: "Get" });
  const word = interpolate(frame, [sec(name) - 2, sec(name) + 12], [0, 1], smooth);
  const promise = interpolate(frame, [sec(line) - 2, sec(line) + 12], [0, 1], smooth);
  const last = sec(LOGO_SECONDS) - 2;
  // The walk home fades to paper first; then the ball is there.
  const ball = interpolate(frame, [BLEND, BLEND + 8], [0, 1], clamp);
  const k = (
    <OffthreadVideo
      src={staticFile("logo/klay-k.mp4")}
      volume={0.7}
      // Two shades lighter, so its box is the page exactly.
      style={{ width: 900, height: 900, opacity: ball, filter: "brightness(1.009)" }}
    />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER, alignItems: "center" }}>
      <div style={{ marginTop: 300, width: 900, height: 900 }}>
        {frame < last ? k : <Freeze frame={last}>{k}</Freeze>}
      </div>
      <div
        style={{
          marginTop: -40,
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 190,
          letterSpacing: -4,
          lineHeight: 1,
          color: INK,
          opacity: word,
          transform: `translateY(${(1 - word) * 14}px)`,
        }}
      >
        KLAY
      </div>
      <div
        style={{
          marginTop: 12,
          fontFamily: ROUNDED,
          fontWeight: 500,
          fontSize: 60,
          color: MUTED,
          opacity: promise,
          transform: `translateY(${(1 - promise) * 10}px)`,
        }}
      >
        Get in shape.
      </div>
    </AbsoluteFill>
  );
}

// ---- words and sound ----

/** The line, under the picture: read with the sound off. */
function Caption({ t }: { t: Timed }) {
  const frame = useCurrentFrame();
  const inAt = sec(t.lead) - 4;
  const outAt = sec(t.length) - BLEND;
  const o = interpolate(frame, [inAt, inAt + 8, outAt, outAt + BLEND], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: WORDS_TOP,
        left: 100,
        right: 100,
        textAlign: "center",
        fontFamily: ROUNDED,
        fontWeight: 500,
        // A very long line is set a little smaller, so it ends above the frame's edge (four lines, not five).
        fontSize: t.scene.line.length > 135 ? 43 : 50,
        lineHeight: 1.35,
        textWrap: "balance",
        color: INK,
        opacity: o,
      }}
    >
      {t.scene.line}
    </div>
  );
}

const timedOf = (id: string) => TIMELINE.find((t) => t.scene.id === id)!;
/** A cue in a scene, as seconds into the film. */
const filmAt = (id: string, cue?: Cue) => {
  const t = timedOf(id);
  return t.start + cueAt(t, cue);
};

/** One sound at a moment of the film. */
function Sfx({ at, src, volume = 1, seconds }: { at: number; src: string; volume?: number; seconds?: number }) {
  return (
    <Sequence from={sec(at)} durationInFrames={seconds ? sec(seconds) : undefined} name={src}>
      <Audio src={staticFile(src)} volume={volume} />
    </Sequence>
  );
}

/**
 * How loud each is, set from its own loudness against the voice (-22 LUFS):
 * the music (-17) about 5 dB under it; the gym (-12) and its speakers' techno
 * (-25) far back, background noise only (2 December 2026: louder buried the voice).
 */
const MUSIC_LEVEL = 0.3;
const GYM_LEVEL = 0.2;
const TECHNO_LEVEL = 0.3;
/**
 * Under the voice, the gym's noise and its techno come down to this share,
 * and back up in the pauses between lines: the gym stays loud, and every word
 * stays clear over it (1 December 2026; at full level the beat buried them).
 */
const DUCK = 0.3;

/** When the voice is speaking, in film seconds: every line's own stretch. */
const SPOKEN: [number, number][] = TIMELINE.map((t) => [t.start + t.lead, t.start + t.lead + (t.line.end - t.line.start)]);

/** How far down the voice holds a sound at this film second: 1 in a pause, DUCK mid-line, eased over a fifth of a second. */
const duckAt = (seconds: number): number => {
  const ease = 0.2;
  let level = 1;
  for (const [a, b] of SPOKEN) {
    const v = interpolate(seconds, [a - ease, a, b, b + ease], [1, DUCK, DUCK, 1], clamp);
    level = Math.min(level, v);
  }
  return level;
};

/** A piece of music from a moment, in and out over `fade` seconds, cut at `until`. */
function Piece({
  src,
  from,
  until,
  volume,
  fade = [0.4, 1.2],
  swell,
  away,
  duck = false,
}: {
  src: string;
  from: number;
  until: number;
  volume: number;
  fade?: [number, number];
  /** Once the words are done: from this moment, up to this volume. */
  swell?: [number, number];
  /** Gone between these two moments: out quickly, back slowly. */
  away?: [number, number];
  /** Comes down under the voice (see DUCK). */
  duck?: boolean;
}) {
  const len = sec(until - from);
  const level = (f: number) => {
    const up = swell ? interpolate(f, [sec(swell[0] - from), sec(swell[0] - from + 0.8)], [volume, swell[1]], clamp) : volume;
    if (!away) return up;
    const [a, b] = away.map((t) => sec(t - from));
    return up * interpolate(f, [a - sec(0.5), a, b, b + sec(1.5)], [1, 0, 0, 1], clamp);
  };
  return (
    <Sequence from={sec(from)} durationInFrames={len} name={src}>
      <Audio
        src={staticFile(src)}
        volume={(f) => level(f) * (duck ? duckAt(from + f / FPS) : 1) * interpolate(f, [0, sec(fade[0]), len - sec(fade[1]), len], [0, 1, 1, 0], clamp)}
      />
    </Sequence>
  );
}

/**
 * The score: one classical piece under it all, changing with the story
 * (scripts/score.mjs), swelling once the last words are said; and the
 * sounds of each place.
 */
function Score({ total }: { total: number }) {
  const gymFrom = filmAt("gym");
  // Until the tap on Start.
  const gymTo = filmAt("start", TAP_START);
  const home = timedOf("home");
  return (
    <>
      {/* Gentle all through, except in the gym. */}
      <Piece
        src="sound/music.mp3"
        from={0}
        until={total / FPS}
        volume={MUSIC_LEVEL}
        fade={[1, 1.8]}
        swell={[filmAt("end", { word: "shape" }) + 0.5, MUSIC_LEVEL * 1.6]}
        away={[gymFrom, gymTo]}
      />

      {/* The gym: everything going on at once, and techno from its speakers. Start is tapped, and it all falls away. */}
      <Piece src="sound/gym.mp3" from={gymFrom - 0.2} until={gymTo + 0.7} volume={GYM_LEVEL} fade={[0.3, 0.7]} duck />
      <Piece src="sound/techno-speakers.mp3" from={gymFrom - 0.2} until={gymTo + 0.7} volume={TECHNO_LEVEL} fade={[0.3, 0.7]} duck />

      {/* The app. */}
      <Sfx at={filmAt("start", TAP_START)} src="sound/tap.mp3" volume={0.6} />
      {TAP_CIRCLES.map((cue, i) => (
        <Sfx key={i} at={filmAt("fill", cue)} src="sound/tap.mp3" volume={0.6} />
      ))}
      <Sfx at={filmAt("fill", TAP_CIRCLES[TAP_CIRCLES.length - 1]) + 0.35} src="sound/chime.wav" volume={0.7} />

      {/* The way home. */}
      <Sequence from={sec(home.start)} durationInFrames={sec(home.length)} name="walk home">
        <Audio src={staticFile("sound/steps.mp3")} volume={(f) => interpolate(f, [0, 12, sec(home.length) - 12, sec(home.length)], [0, 0.25, 0.25, 0], clamp)} />
        <Audio src={staticFile("sound/evening.mp3")} volume={(f) => interpolate(f, [0, 12, sec(home.length) - 12, sec(home.length)], [0, 0.3, 0.3, 0], clamp)} />
      </Sequence>
    </>
  );
}
