/**
 * Whether a shout from one place is heard at another
 * (`docs/specs/012-shout.md`).
 *
 * Both places are taken only as the centres of their privacy squares, so the
 * edge of a shout's reach says which square somebody is in at the finest,
 * never where in it.
 */

import { distanceM, type Position } from "./position.ts";
import { cellCentre } from "./reach.ts";

/** Whether the centres of the squares of `from` and `to`, `cellM` metres on a side, are at most `radiusM` metres apart. */
export function isInShoutReach(
  from: Position,
  to: Position,
  reach: { readonly radiusM: number; readonly cellM: number },
): boolean {
  return (
    distanceM(cellCentre(from, reach.cellM), cellCentre(to, reach.cellM)) <=
    reach.radiusM
  );
}
