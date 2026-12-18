/**
 * The shorthand in exercise names, spelled out. Names stay short where you
 * train — "DB bench press" tells a dumbbell bench from a barbell one at a
 * glance — and are written out in full where there is room to read them,
 * as the how-to's title: "Dumbbell bench press".
 */
const SHORTHAND: Record<string, string> = { BB: "barbell", DB: "dumbbell", KB: "kettlebell", OH: "overhead" };

export function fullName(name: string): string {
  const spelled = name.replace(/\b(BB|DB|KB|OH)\b/g, (short) => SHORTHAND[short]);
  return spelled[0].toUpperCase() + spelled.slice(1);
}

/**
 * The movement alone, with the tool left out: "DB bench press" is "Bench
 * press", "Machine chest press" is "Chest press". For where the tool is
 * shown as its symbol beside the name (`GearIcon`), so the word would say it
 * twice. A Smith machine keeps its name: it is its own thing, not a tool.
 */
export function moveName(name: string): string {
  const bare = name
    .replace(/\bSmith machine\b/i, "Smith")
    .replace(/\b(BB|DB|KB|machine|cable|bodyweight)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return fullName(bare || name);
}
