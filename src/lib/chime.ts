import { CLIPS } from "@/data/voice-clips";
import { logSound } from "@/lib/sound-log";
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
 * music while they sound. Sounds close together share one dip: the music
 * comes back only after a few quiet seconds (`QUIET_MS`), so a move's name,
 * its side and the count-in lower it once, not three times. (Let go after
 * every line, Spotify went down and up all through a routine; held for
 * good, iOS kept it low a while, then let it jump back up.) Never throws: a
 * sound that cannot play is simply not heard, and the buzz that goes with it
 * still says the same thing.
 *
 * The voice speaks one line at a time, and a line belongs to the moment it
 * was said for: a new one takes over, and moving on or pausing stops it
 * (`hush`). Everything is loaded as a workout opens (`warm`); a line still
 * loading lowers nothing, and one more than a second late is dropped.
 */
type Cue = "start" | "end" | "finish" | "rest";

// Muted mid-line: stop at once, and give the music back (see lib/sound-level.ts).
onSoundLevel((next) => {
  logSound("sound setting", next);
  if (next !== "voice") hush("sound setting changed");
  // Turned on in a workout that opened with the sound off: load it all now.
  if (next !== "off" && warmWanted) warm();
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

/** How long each sound rings, in ms (the files in assets/sounds). */
const LENGTH: Record<Cue, number> = { start: 1800, end: 2200, finish: 3200, rest: 2200 };
/**
 * How long nothing has to sound before the music comes back up: longer than
 * the gaps between a move's name, its side and its count-in, shorter than
 * a hold's quiet stretches.
 */
const QUIET_MS = 3000;

const players: Record<string, AudioPlayer> = {};
/** When the sound playing now has rung out, and the timer that lets go then. */
let until = 0;
let release: ReturnType<typeof setTimeout> | undefined;

export const cue = (which: Cue) => play(which, SOURCES[which], LENGTH[which]);

/** How long a line takes to say, in ms; 0 if it was never recorded, or the voice is off. */
export const sayMs = (line: string): number => (soundLevel() === "voice" ? (CLIPS[line]?.ms ?? 0) : 0);

/**
 * Say a line in the routine voice. False if there is no recording of it, so
 * the caller can chime instead.
 */
export function say(line: string): boolean {
  const clip = CLIPS[line];
  if (!clip || soundLevel() !== "voice") {
    logSound("say: not said", `${line} (${clip ? `sound is ${soundLevel()}` : "no recording"})`);
    return false;
  }
  logSound("say", line);
  // One voice at a time: a new line takes over from the last, never on top of it.
  stopVoices(`new line "${line}"`);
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
  logSound("say all", `${lines.join(" + ") || "(nothing)"}${said.length < lines.length ? ` · unrecorded or off: ${lines.filter((l) => !said.includes(l)).join(", ")}` : ""}`);
  if (!said.length) return 0;
  stopVoices(`new lines "${said.join(" + ")}"`);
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
/** A workout is open and wants everything loaded, once the sound is on. */
let warmWanted = false;
let warmed = false;

export function warm() {
  warmWanted = true;
  audioMode();
  if (warmed) return;
  if (soundLevel() === "off") return logSound("warm: waiting", "sound is off; loads when it is turned on");
  warmed = true;
  try {
    const since = Date.now();
    for (const [line, clip] of Object.entries(CLIPS)) playerFor(`voice:${line}`, clip.source);
    for (const which of Object.keys(SOURCES) as Cue[]) playerFor(which, SOURCES[which]);
    const all = Object.values(players);
    logSound("warm", `${all.length} players made in ${Date.now() - since} ms`);
    // How many are ready to play a little later: a phone that cannot hold them all shows here.
    for (const after of [2000, 8000])
      setTimeout(() => {
        const loaded = all.filter((p) => p.isLoaded).length;
        logSound("warm: loaded", `${loaded} of ${all.length} after ${after / 1000} s`);
      }, after);
  } catch (e) {
    logSound("warm: failed", String(e));
  }
}

/** Every voice player paused; the timer that gives the music back is left alone. */
function stopVoices(why: string) {
  for (const [id, player] of Object.entries(players)) {
    if (!id.startsWith("voice:")) continue;
    try {
      // Only one playing, or asked to and about to: the rest are left alone.
      if (!player.playing && startedAt[id] === undefined) continue;
      if (player.playing) {
        const ran = startedAt[id] === undefined ? "?" : `${Date.now() - startedAt[id]}`;
        logSound("cut", `${id.slice(6)} after ${ran} of ${lengthOf[id] ?? "?"} ms, by ${why}`);
      }
      delete startedAt[id];
      player.pause();
    } catch {
      // Already stopped.
    }
  }
  pending.forEach((cancel, id) => {
    if (!id.startsWith("voice:")) return;
    logSound("cut before it began", `${id.slice(6)}, by ${why}`);
    cancel();
  });
}

/**
 * Stop the voice mid-line: the routine it was talking about has gone off
 * the top. A chime rings on; the music comes back once nothing is left.
 */
export function hush(why = "unknown") {
  logSound("hush", why);
  try {
    stopVoices(`hush: ${why}`);
    // Another card's first words usually follow at once: they share the dip.
    until = Date.now() + QUIET_MS;
    if (release) clearTimeout(release);
    release = setTimeout(() => {
      release = undefined;
      logSound("music back", "after hush");
      setIsAudioActiveAsync(false).catch((e) => logSound("music back: failed", String(e)));
    }, QUIET_MS);
  } catch {
    // Nothing to stop.
  }
}

/** How late a sound may start, waiting to load, before it is better unheard: "halfway" at two-thirds is wrong. */
const LATE_MS = 1000;

/** Sounds waiting for their player to load, by id: call to give up on one. */
const pending = new Map<string, () => void>();

/**
 * Plays in silent mode and lowers other audio (Spotify) while a line plays.
 * Set once, as a workout opens (`warm`), long before its first line: set by
 * that first line itself, it could take too late, and the line went out
 * under the music.
 */
let moding = false;
function audioMode() {
  if (moding) return;
  moding = true;
  logSound("audio mode", "plays in silent mode, lowers other audio");
  setAudioModeAsync({ playsInSilentMode: true, interruptionMode: "duckOthers" }).catch((e) =>
    logSound("audio mode: failed", String(e)),
  );
}

/**
 * Each player leaves the audio to us (`keepAudioSessionActive`). Left to
 * itself, expo-audio turns the audio off a tenth of a second after any
 * player stops or finishes, unless something is already playing: the music
 * came back up after every line, and a count-in still starting when another
 * line was stopped died after "three". Here it goes off only after a quiet
 * spell (`QUIET_MS`).
 */
function playerFor(id: string, source: number): AudioPlayer {
  return (players[id] ??= createAudioPlayer(source, { downloadFirst: true, keepAudioSessionActive: true }));
}

function play(id: string, source: number, ms: number) {
  if (soundLevel() === "off") return;
  try {
    const player = playerFor(id, source);
    pending.get(id)?.();
    audioMode();
    if (player.isLoaded) return start(id, player, ms);
    // Not loaded yet: wait a moment for it, and only then lower the music.
    logSound("waiting to load", name(id));
    const since = Date.now();
    const check = setInterval(() => {
      if (player.isLoaded) {
        cancel();
        logSound("loaded", `${name(id)} after ${Date.now() - since} ms`);
        start(id, player, ms);
      } else if (Date.now() - since > LATE_MS) {
        cancel();
        logSound("dropped", `${name(id)}: not loaded after ${LATE_MS} ms`);
      }
    }, 50);
    const cancel = () => {
      clearInterval(check);
      pending.delete(id);
    };
    pending.set(id, cancel);
  } catch (e) {
    logSound("play: failed", `${name(id)}: ${String(e)}`);
  }
}

/** When each voice line started, and how long it is: to say how much of it a cut left unsaid. */
const startedAt: Record<string, number> = {};
const lengthOf: Record<string, number> = {};
const name = (id: string) => (id.startsWith("voice:") ? id.slice(6) : `chime ${id}`);

function start(id: string, player: AudioPlayer, ms: number) {
  if (soundLevel() === "off") return;
  try {
    logSound("play", `${name(id)} (${ms} ms)${release ? "" : " · music lowered"}`);
    startedAt[id] = Date.now();
    const at = startedAt[id];
    lengthOf[id] = ms;
    setIsAudioActiveAsync(true).catch((e) => logSound("lower music: failed", String(e)));
    // A player heard before sits at its end: back to the start first, and
    // play once it is there. Played while the seek was still under way, it
    // could start from the end and say nothing. A fresh one plays at once.
    let rewound = false;
    try {
      rewound = player.currentTime > 0;
    } catch {
      // Unknown: play it as it is.
    }
    if (rewound)
      player
        .seekTo(0)
        .then(() => startedAt[id] === at && player.play())
        .catch((e) => {
          logSound("seek: failed", `${name(id)}: ${String(e)}`);
          if (startedAt[id] === at) player.play();
        });
    else player.play();
    // When it is really heard: late, or never, shows here.
    const watch = setInterval(() => {
      if (startedAt[id] !== at) return clearInterval(watch);
      try {
        const waited = Date.now() - at;
        if (player.playing && player.currentTime > 0) {
          clearInterval(watch);
          if (waited > 300) logSound("started late", `${name(id)} by about ${waited} ms`);
        } else if (waited >= 3000) {
          clearInterval(watch);
          logSound("never started", `${name(id)}: not playing 3 s after play`);
        }
      } catch {
        clearInterval(watch);
      }
    }, 100);
    // Let go once the last sound started has finished and a quiet spell has passed.
    until = Math.max(until, Date.now() + ms + QUIET_MS);
    if (release) clearTimeout(release);
    release = setTimeout(() => {
      release = undefined;
      logSound("music back");
      setIsAudioActiveAsync(false).catch((e) => logSound("music back: failed", String(e)));
    }, until - Date.now());
  } catch (e) {
    logSound("play: failed", `${name(id)}: ${String(e)}`);
  }
}

/** The end of a hold. */
export const chime = () => cue("end");
