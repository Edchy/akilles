import type { Ready } from "@/store/session";

/** The ready-made plans by name, as Plan and the first run both say them. */
export const READY_NAME: Record<Ready, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

/** What each ready-made plan is, in a line; how many lifts follows. */
export const READY_ABOUT: Record<Ready, string> = {
  beginner: "A gentle start. Klay asks after one round if you want more.",
  intermediate: "More lifts, with core work and cardio to finish.",
  // Not "three sets of every lift": Intermediate has three sets too. What
  // sets it apart is the lifts themselves and the long warm-up.
  advanced: "Dumbbells and kettlebells, harder bodyweight moves and a longer warm-up.",
};
