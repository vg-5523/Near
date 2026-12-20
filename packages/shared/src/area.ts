/**
 * Counting people by the part of town they are in, for a person with no room
 * (`docs/specs/011-nobody-near.md`).
 *
 * The parts are large squares fixed to the earth, the same for everyone, so
 * moving about inside one changes nothing a person is told. A count is told
 * only as a band whose lowest holds nobody and a few people alike. Neither may
 * be loosened: with made-up positions, a count around the asker, or one that
 * tells 0 from 1, finds a person who is alone.
 */

import type { Position } from "./position.ts";
import { cellCentre } from "./reach.ts";
import {
  NEARBY_LOTS_FROM,
  NEARBY_SOME_FROM,
  type NearbyBand,
} from "./protocol/nearby.ts";

/** A name for the square, `areaM` metres on a side, that `position` falls in: equal for two positions exactly when their squares are the same. */
export function areaOf(position: Position, areaM: number): string {
  const { lat, lng } = cellCentre(position, areaM);
  return `${String(lat)},${String(lng)}`;
}

/** The band `count` people are told as. */
export function nearbyBandOf(count: number): NearbyBand {
  if (count < NEARBY_SOME_FROM) {
    return "few";
  }
  return count < NEARBY_LOTS_FROM ? "some" : "lots";
}
