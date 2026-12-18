import type { Ready } from "@/store/session";

/** The ready-made plans by name, as Plan and the first run both say them. */
// Two gym plans to start from (17 December 2026): Simple, and Advanced.
// Until then there were three, "Beginner", "Intermediate" and "Advanced",
// which sorted people more than plans. The middle one is no longer offered;
// a phone already on it keeps it, as its Simple plan with more in it.
export const READY_NAME: Record<Ready, string> = { beginner: "Simple", intermediate: "Simple", advanced: "Advanced" };

/** What each is, in a line. */
export const READY_ABOUT: Record<Ready, string> = {
  beginner: "Three lifts a day. A calm place to start.",
  intermediate: "Five lifts a day, with core work.",
  advanced: "Five or six lifts a day: dumbbells and kettlebells, harder bodyweight moves and a longer warm-up.",
};
