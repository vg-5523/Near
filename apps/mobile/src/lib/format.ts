/**
 * How numbers the app shows are written: positions and times.
 */

import type { Position } from "@proximity/shared";

/** How many decimal places a coordinate is shown with: about 10 cm. */
const COORDINATE_DECIMALS = 6;

/** A position as `51.500000, -0.120000`. */
export function formatPosition(position: Position): string {
  return `${position.lat.toFixed(COORDINATE_DECIMALS)}, ${position.lng.toFixed(COORDINATE_DECIMALS)}`;
}

/** An epoch time as the local time of day, with seconds. */
export function formatTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString();
}
