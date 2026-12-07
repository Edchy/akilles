/**
 * A diary of everything the voice and the chimes did, for finding out on a
 * real phone at the gym why a line was not heard, cut short or the music
 * dipped for nothing: each line asked for, loaded, played, dropped or
 * stopped, and what stopped it. Owner only, read and shared from Settings
 * (`SoundLog`). Kept in memory, the last few hundred moments, so it costs
 * nothing and is gone when the app is closed.
 *
 * Nothing native in here, so it loads as is in the tests.
 */
export type SoundEvent = { at: number; what: string; detail?: string };

const KEEP = 800;
let events: SoundEvent[] = [];
const listeners = new Set<() => void>();

export function logSound(what: string, detail?: string) {
  events.push({ at: Date.now(), what, detail });
  if (events.length > KEEP) events = events.slice(-KEEP);
  listeners.forEach((listener) => listener());
}

export const soundEvents = (): readonly SoundEvent[] => events;

export function clearSoundLog() {
  events = [];
  listeners.forEach((listener) => listener());
}

export function onSoundLog(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const clock = (at: number) => {
  const d = new Date(at);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}.${String(d.getMilliseconds()).padStart(3, "0")}`;
};

/** The whole diary as plain text, one moment a line, to paste into a message. */
export const soundLogText = (): string =>
  events.map((e) => `${clock(e.at)}  ${e.what}${e.detail ? `  ${e.detail}` : ""}`).join("\n");
