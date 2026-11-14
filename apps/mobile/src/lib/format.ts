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

/** A whole number of metres as `150 m`, or from 1,000 m on as kilometres: `1 km`, `1.5 km`. */
export function formatDistance(metres: number): string {
  return metres < 1_000
    ? `${String(metres)} m`
    : `${String(metres / 1_000)} km`;
}

/** An epoch time as the local time of day, with seconds. */
export function formatTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString();
}
