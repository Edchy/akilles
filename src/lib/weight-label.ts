import { amount, unitNow } from "@/lib/units";
import type { Exercise } from "@/data/exercises";

/**
 * How a weight reads on screen. A dumbbell exercise shows the weight of one
 * dumbbell, "per hand", because that is the number on the thing you pick up
 * — said in words, as the lift card says it; a "×2" read like a count.
 *
 * (In `lib/warmup.ts` until 27 December 2026, beside the warm-up sets worked
 * out from a lift's weight, which were taken out of the app that day.)
 */
export const weightLabel = (exercise: Exercise, weight: number): string => {
  if (exercise.bodyweight) {
    if (weight === 0) return "Bodyweight";
    // A holds lift's number is seconds held at the hardest point of a rep.
    if (exercise.holds) return `${weight} s hold`;
    // Negative is assistance from a machine; positive is added load.
    return weight < 0 ? `−${Math.abs(weight)} ${unitNow()} assist` : `+${weight} ${unitNow()}`;
  }
  return exercise.perHand && !exercise.steps ? `${amount(exercise, weight)} per hand` : amount(exercise, weight);
};
