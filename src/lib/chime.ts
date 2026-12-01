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
  play(`voice:${line}`, clip.source, clip.ms);
  return true;
}

/**
 * Stop the voice mid-line: the routine it was talking about has gone off
 * the top. A chime rings on; the music comes back once nothing is left.
 */
export function hush() {
  try {
    for (const [id, player] of Object.entries(players)) if (id.startsWith("voice:")) player.pause();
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

function play(id: string, source: number, ms: number) {
  if (soundLevel() === "off") return;
  try {
    if (!ready) {
      ready = true;
      setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "duckOthers" }).catch(() => {});
    }
    setIsAudioActiveAsync(true).catch(() => {});
    const player = (players[id] ??= createAudioPlayer(source));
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
