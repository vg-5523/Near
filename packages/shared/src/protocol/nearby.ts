/**
 * What a person with no room is told of the people further away: roughly how
 * many there are in the part of town they stand in
 * (`docs/specs/011-nobody-near.md`).
 *
 * It is one of three bands, for a large fixed square of the map, and the same
 * for everyone standing in that square. Nothing finer may be told: a count
 * that moved with the asker, or one that told nobody from one person, would
 * let a made-up position find a person who is alone.
 *
 * The three numbers are the protocol's and not a server setting, since the
 * app's words name them.
 */

import { z } from "zod";

/** The side of the square people are counted in, in metres. */
export const NEARBY_AREA_M = 3_000;

/** The fewest people the middle band tells; fewer, nobody included, is the lowest. */
export const NEARBY_SOME_FROM = 5;

/** The fewest people the highest band tells. */
export const NEARBY_LOTS_FROM = 20;

/** The bands, fewest first. */
export const NEARBY_BANDS = ["few", "some", "lots"] as const;

/** Roughly how many people are in the reader's part of town, the reader left out. */
export type NearbyBand = (typeof NEARBY_BANDS)[number];

/** The band a reader with no room is told; `null` in a room, and with no position. */
export const nearbySchema = z.enum(NEARBY_BANDS).nullable();
