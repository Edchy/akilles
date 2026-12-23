import { space } from "@/constants/theme";

/** A row of Today's list: the least a thumb needs, so more of the workout shows. */
export const LIST_ROW = 44;

/** What the fold line needs of a row: which part it is in, and about how long it takes. */
export type FoldRow = { lift: boolean; minutes: number };

/**
 * Where each row of Today's list starts, from the list's top, as `Parts`
 * lays it out: one list, a row after a row, with no headings (23 December
 * 2026; until then each part had one). The rows are a set height, so this
 * is known without measuring. A row's part is still known, for the line at
 * the fold.
 */
export function rowTops(rows: FoldRow[]): { top: number; part: 0 | 1 | 2 }[] {
  const first = rows.findIndex((r) => r.lift);
  const last = rows.findLastIndex((r) => r.lift);
  return rows.map((_, i) => ({ top: space.s + i * LIST_ROW, part: first < 0 || i < first ? 0 : i <= last ? 1 : 2 }));
}

const count = (n: number, one: string, many: string) => `${n} more ${n === 1 ? one : many}`;

/**
 * What of the list is out of sight below `edge` (how far down the list the
 * card shows), in one short line: "5 more lifts · Cool-down 6 min". A row
 * counts as out of sight when less than half of it shows. Empty when
 * nothing is.
 */
export function belowFold(rows: FoldRow[], edge: number): string {
  const tops = rowTops(rows);
  const hidden = rows.map((r, i) => ({ ...r, part: tops[i].part })).filter((_, i) => tops[i].top + LIST_ROW / 2 > edge);
  if (hidden.length === 0) return "";
  if (!rows.some((r) => r.lift)) return `${hidden.length} more`;
  const of = (k: number) => hidden.filter((r) => r.part === k);
  const said: string[] = [];
  if (of(0).length) said.push(count(of(0).length, "to warm up", "to warm up"));
  if (of(1).length) said.push(count(of(1).length, "lift", "lifts"));
  if (of(2).length) {
    const minutes = Math.round(of(2).reduce((n, r) => n + r.minutes, 0));
    said.push(minutes > 0 ? `Cool-down ${minutes} min` : "Cool-down");
  }
  return said.join(" · ");
}
