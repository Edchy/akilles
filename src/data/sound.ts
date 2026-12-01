import type { Sound } from "@/store/session";

/** The three sounds, as the onboarding asks and Settings sets them. */
export const SOUND_CHOICES: { sound: Sound; label: string; detail: string }[] = [
  { sound: "voice", label: "Talk me through it", detail: "A voice for stretches and a reminder each set" },
  { sound: "chimes", label: "Just chimes", detail: "A soft note when a hold or a rest is over" },
  { sound: "off", label: "Silent", detail: "Only the buzz. Mute any time from a workout's top" },
];
