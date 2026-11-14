/**
 * How far a member's room reaches from where they stand: the room's rough size,
 * as a field `reachM` of every room state (`docs/specs/003-room-welcome.md`,
 * rules 1, 2, 6, 7 and 8).
 *
 * The number is per reader: two members of one room may be told different
 * numbers. The server works it out with `roomReachM` from `@proximity/shared`,
 * measuring only to the centre of the privacy grid's square another member is
 * in, never to their position.
 */

import { z } from "zod";

/**
 * The largest reach a member is told, in metres. A reach of this means this
 * far or more. It is one constant of the protocol, not a server setting, so
 * the server and the app always agree on it.
 */
export const REACH_CAP_M = 1_000;

/**
 * The reach, in whole metres, at least one; `null` when the reader has no
 * room or is alone in theirs.
 */
export const reachMSchema = z.number().int().min(1).nullable();
