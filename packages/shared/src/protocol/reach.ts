/**
 * How far a member's room reaches from where they stand: the room's rough size,
 * as a field `reachM` of every room state (the room welcome spec, rules 1, 2,
 * 6, 7 and 8).
 *
 * The number is per reader: two members of one room are told different
 * numbers. The server works it out with `roomReachM` from `@proximity/shared`,
 * measuring only to the centre of the privacy grid's square another member is
 * in, never to their position.
 */

import { z } from "zod";

/** `REACH_STEP_M`'s starting value: the reach is a whole multiple of this many metres. */
export const REACH_STEP_M = 50;

/** `PRIVACY_CELL_M`'s starting value: the side, in metres, of a square of the privacy grid. */
export const PRIVACY_CELL_M = 100;

/**
 * `REACH_CAP_M`'s starting value: the largest reach a member is told, in
 * metres. A reach of this means this far or more.
 */
export const REACH_CAP_M = 1_000;

/**
 * The reach, in whole metres, at least one; `null` when the reader has no
 * room or is alone in theirs.
 */
export const reachMSchema = z.number().int().min(1).nullable();
