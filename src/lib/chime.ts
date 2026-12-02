import { CLIPS } from "@/data/voice-clips";
import { onSoundLevel, soundLevel } from "@/lib/sound-level";
import { createAudioPlayer, setAudioModeAsync, setIsAudioActiveAsync, type AudioPlayer } from "expo-audio";

/**
 * The sounds of a routine that runs itself, so it can be followed with the
 * phone on the floor and never looked at:
 *
 * - `start`: one soft note — hold now.
 * - `end`: two notes rising — the hold is over; change side, or the move is done.
 * - `finish`: three notes rising — the whole routine is done.
 * - `rest`: two notes, a little brighter — rest is over, next set.
 *
 * Calm, low, soft-edged notes like a small singing bowl, made by
 * scripts/sounds.mjs: a nudge, never a fright.
 *
 * They play on a phone set to silent, as a timer should, and lower your
 * music only while they sound: the moment the last note has rung out the
 * app lets go of the audio and the music comes straight back to where it
 * was. (Left holding it, iOS kept Spotify low for a while, then let it jump
 * back up — muted, then loud.) Never throws: a sound that cannot play is
 * simply not heard, and the buzz that goes with it still says the same thing.
 *
 * The voice speaks one line at a time, and a line belongs to the moment it
 * was said for: a new one takes over, and moving on or pausing stops it
 * (`hush`). Everything is loaded as a workout opens (`warm`); a line still
 * loading lowers nothing, and one more than a second late is dropped.
 */
type Cue = "start" | "end" | "finish" | "rest";

// Muted mid-line: stop at once, and give the music back (see lib/sound-level.ts).
onSoundLevel((next) => {
  if (next !== "voice") hush();
  if (next === "off") {
    try {
      for (const player of Object.values(players)) player.pause();
    } catch {
      // Nothing playing.
    }
  }
});

const SOURCES: Record<Cue, number> = {
  start: require("../../assets/sounds/hold-start.wav"),
  end: require("../../assets/sounds/hold-done.wav"),
  finish: require("../../assets/sounds/routine-done.wav"),
  rest: require("../../assets/sounds/rest-done.wav"),
};

/** How long each sound rings, in ms (the files in assets/sounds), and a breath after. */
const LENGTH: Record<Cue, number> = { start: 1800, end: 2200, finish: 3200, rest: 2200 };
const AFTER_MS = 250;

const players: Record<string, AudioPlayer> = {};
let ready = false;
/** When the sound playing now has rung out, and the timer that lets go then. */
let until = 0;
let release: ReturnType<typeof setTimeout> | undefined;

export const cue = (which: Cue) => play(which, SOURCES[which], LENGTH[which]);

/** Whether the voice will say this line (see data/spoken.ts): recorded, and the voice on. */
export const canSay = (line: string): boolean => soundLevel() === "voice" && line in CLIPS;
/** How long a line takes to say, in ms; 0 if it was never recorded, or the voice is off. */
export const sayMs = (line: string): number => (soundLevel() === "voice" ? (CLIPS[line]?.ms ?? 0) : 0);

/**
 * Say a line in the routine voice. False if there is no recording of it, so
 * the caller can chime instead.
 */
export function say(line: string): boolean {
  const clip = CLIPS[line];
  if (!clip || soundLevel() !== "voice") return false;
  // One voice at a time: a new line takes over from the last, never on top of it.
  stopVoices();
  play(`voice:${line}`, clip.source, clip.ms);
  return true;
}

/** A breath between lines said one after another. */
const BETWEEN_MS = 150;

/** How long lines take said one after another, in ms; the ones never recorded are left out. */
export const sayAllMs = (lines: string[]): number => {
  const ms = lines.map(sayMs).filter((n) => n > 0);
  return ms.length ? ms.reduce((a, b) => a + b, 0) + BETWEEN_MS * (ms.length - 1) : 0;
};

/**
 * Say lines one after another — "Next: side stance." "Left side first." —
 * as one: a line said over them, or a hush, stops the rest too. Returns how
 * long it takes, 0 if there was nothing to say.
 */
export function sayAll(lines: string[]): number {
  const said = lines.filter((line) => sayMs(line) > 0);
  if (!said.length) return 0;
  stopVoices();
  let at = 0;
  said.forEach((line, i) => {
    const clip = CLIPS[line];
    if (i === 0) play(`voice:${line}`, clip.source, clip.ms);
    else {
      const id = `voice:then:${i}:${line}`;
      const timer = setTimeout(() => {
        pending.delete(id);
        play(`voice:${line}`, clip.source, clip.ms);
      }, at);
      pending.set(id, () => {
        clearTimeout(timer);
        pending.delete(id);
      });
    }
    at += clip.ms + BETWEEN_MS;
  });
  return sayAllMs(said);
}

/**
 * Load every line and chime ahead, as a workout opens, so the first
 * "halfway" of the day is heard on time. A player made at the moment it is
 * needed was not ready to play: the music dipped for a line that never came.
 */
export function warm() {
  if (soundLevel() === "off") return;
  try {
    for (const [line, clip] of Object.entries(CLIPS)) playerFor(`voice:${line}`, clip.source);
    for (const which of Object.keys(SOURCES) as Cue[]) playerFor(which, SOURCES[which]);
  } catch {
    // Loaded later, when first played.
  }
}

/** Every voice player paused; the timer that gives the music back is left alone. */
function stopVoices() {
  for (const [id, player] of Object.entries(players)) {
    if (!id.startsWith("voice:")) continue;
    try {
      player.pause();
    } catch {
      // Already stopped.
    }
  }
  pending.forEach((cancel, id) => id.startsWith("voice:") && cancel());
}

/**
 * Stop the voice mid-line: the routine it was talking about has gone off
 * the top. A chime rings on; the music comes back once nothing is left.
 */
export function hush() {
  try {
    stopVoices();
    until = Date.now() + AFTER_MS;
    if (release) clearTimeout(release);
    release = setTimeout(() => {
      release = undefined;
      setIsAudioActiveAsync(false).catch(() => {});
    }, AFTER_MS);
  } catch {
    // Nothing to stop.
  }
}

/** How late a sound may start, waiting to load, before it is better unheard: "halfway" at two-thirds is wrong. */
const LATE_MS = 1000;

/** Sounds waiting for their player to load, by id: call to give up on one. */
const pending = new Map<string, () => void>();

function playerFor(id: string, source: number): AudioPlayer {
  return (players[id] ??= createAudioPlayer(source, { downloadFirst: true }));
}

function play(id: string, source: number, ms: number) {
  if (soundLevel() === "off") return;
  try {
    if (!ready) {
      ready = true;
      setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "duckOthers" }).catch(() => {});
    }
    const player = playerFor(id, source);
    pending.get(id)?.();
    if (player.isLoaded) return start(player, ms);
    // Not loaded yet: wait a moment for it, and only then lower the music.
    const since = Date.now();
    const check = setInterval(() => {
      if (player.isLoaded) {
        cancel();
        start(player, ms);
      } else if (Date.now() - since > LATE_MS) cancel();
    }, 50);
    const cancel = () => {
      clearInterval(check);
      pending.delete(id);
    };
    pending.set(id, cancel);
  } catch {
    // Heard or not, the haptic carries it.
  }
}

function start(player: AudioPlayer, ms: number) {
  if (soundLevel() === "off") return;
  try {
    setIsAudioActiveAsync(true).catch(() => {});
    player.seekTo(0).catch(() => {});
    player.play();
    // Let go once the last sound started has finished, not before.
    until = Math.max(until, Date.now() + ms + AFTER_MS);
    if (release) clearTimeout(release);
    release = setTimeout(() => {
      release = undefined;
      setIsAudioActiveAsync(false).catch(() => {});
    }, until - Date.now());
  } catch {
    // Heard or not, the haptic carries it.
  }
}

/** The end of a hold. */
export const chime = () => cue("end");
