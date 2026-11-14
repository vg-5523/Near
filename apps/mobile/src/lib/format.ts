/**
 * How numbers the app shows are written: positions, times and distances.
 */

import type { Position } from "@proximity/shared";

/** How many decimal places a coordinate is shown with: about 10 cm. */
const COORDINATE_DECIMALS = 6;

/** A position as `51.500000, -0.120000`. */
export function formatPosition(position: Position): string {
  return `${position.lat.toFixed(COORDINATE_DECIMALS)}, ${position.lng.toFixed(COORDINATE_DECIMALS)}`;
}

/** How many metres a kilometre is. */
const METRES_PER_KM = 1_000;

/** A whole number of metres as `150 m`, or from a kilometre on as kilometres: `1 km`, `1.5 km`. */
export function formatDistance(metres: number): string {
  return metres < METRES_PER_KM
    ? `${String(metres)} m`
    : `${String(metres / METRES_PER_KM)} km`;
}

/** An epoch time as the local time of day, with seconds. */
export function formatTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString();
}
