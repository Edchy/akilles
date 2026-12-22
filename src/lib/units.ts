/**
 * What a weight is counted in. The app's own numbers are kilograms; `lb` is
 * a choice in Settings. An exercise can also be counted in the numbered
 * steps of its machine (1, 2, 3 on the stack), which are neither.
 */
export type Unit = "kg" | "lb";

let unit: Unit = "kg";

/** Set once when the saved state is read, and again when the choice changes. */
export const setUnit = (next: Unit | undefined) => {
  unit = next === "lb" ? "lb" : "kg";
};

export const unitNow = (): Unit => unit;

/** "kilograms" or "pounds", for a screen reader. */
export const unitSpoken = (): string => (unit === "lb" ? "pounds" : "kilograms");

/** What an exercise's number is in: the unit, or nothing for a numbered machine. */
export const unitOf = (exercise: { steps?: boolean }): string => (exercise.steps ? "" : unit);

/** A weight with its unit: "45 kg", "100 lb", "Step 5". */
export const amount = (exercise: { steps?: boolean }, weight: number): string =>
  exercise.steps ? `Step ${weight}` : `${weight} ${unit}`;

/** A change in weight: "+5 kg", "+2 steps". */
export const change = (exercise: { steps?: boolean }, by: number): string =>
  exercise.steps ? `${by} ${by === 1 ? "step" : "steps"}` : `${by} ${unit}`;
