import type { Exercise } from "@/data/exercises";
import { needsOf, TWIN } from "@/data/kit";

import { relationshipOf } from "@/data/exercise-relations";
import { movementsOf } from "@/data/exercise-tags";
import { familiesOf } from "@/data/families";

/** Only explicit movement relationships qualify as the same lift. */
export const SAME_LIFT = 100;

/** Names can be edited freely without changing exercise relationships. */
export const similarity = (to: Exercise, ex: Exercise): number => {
  if (ex.id === to.id) return 1000;
  const relation = relationshipOf(to, ex);
  const twin = TWIN[to.id] === ex.id || TWIN[ex.id] === to.id;
  if (relation === "same" && twin) return 500;
  const base = relation === "same" ? SAME_LIFT : relation === "related" ? 50 : 0;
  const movement = movementsOf(to);
  const overlap = movementsOf(ex).filter((m) => movement.includes(m)).length * 10;
  const loaded = !!ex.bodyweight === !!to.bodyweight ? 6 : 0;
  const hands = !!ex.perHand === !!to.perHand ? 2 : 0;
  const gear = needsOf(ex)[0] === needsOf(to)[0] ? 3 : 0;
  return base + overlap + loaded + hands + gear;
};

/**
 * A swap's "Most like this one": the closest first, and only what trains the
 * same way. Every exercise for a part of the body is offered for its slot,
 * and the shoulders have both kinds: in place of a lateral raise that was a
 * list of face pulls, shrugs and reverse flies, more Pull than Push (until
 * 27 December 2026, in the order they were written). Those are still in the
 * library under the tabs and the search. All of them if none is the same.
 */
export const mostLike = (to: Exercise | undefined, list: Exercise[]): Exercise[] => {
  if (!to) return list;
  const mine = familiesOf(to);
  const same = list.filter((ex) => familiesOf(ex).some((f) => mine.includes(f)));
  return closestFirst(to, same.length ? same : list);
};

/** Closest to `to` first; the order given breaks ties. */
export const closestFirst = (to: Exercise | undefined, list: Exercise[]): Exercise[] => {
  if (!to) return list;
  return list
    .map((ex, i) => ({ ex, i, score: similarity(to, ex) }))
    .sort((x, y) => y.score - x.score || x.i - y.i)
    .map((x) => x.ex);
};
