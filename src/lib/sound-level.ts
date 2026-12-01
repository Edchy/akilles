/**
 * What may sound right now, from the person's setting (`SessionState.sound`):
 * the voice and the chimes, the chimes alone, or nothing. Kept here, with
 * nothing native in it, so the app's root can set it at start-up without
 * loading the audio player before the runtime is ready; `lib/chime.ts` reads
 * it each time it would play, and is told when it changes so it can stop a
 * line mid-word.
 */
export type SoundLevel = "voice" | "chimes" | "off";

let level: SoundLevel = "voice";
const listeners = new Set<(level: SoundLevel) => void>();

export const soundLevel = (): SoundLevel => level;

export function setSoundLevel(next: SoundLevel) {
  if (next === level) return;
  level = next;
  listeners.forEach((listener) => listener(next));
}

export function onSoundLevel(listener: (level: SoundLevel) => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
