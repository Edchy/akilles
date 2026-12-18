/**
 * A workout's name as it is shown: the plan's own three are said as you'd
 * say them at the gym — "Push day", "Pull day", "Leg day" — and not the
 * bare "Push", "Pull", "Legs" they are saved as. Any other name, one you
 * gave it yourself included, is shown as it is. (17 December 2026.)
 */
const SAID: Record<string, string> = { Push: "Push day", Pull: "Pull day", Legs: "Leg day" };

export const dayName = (name: string): string => SAID[name] ?? name;
