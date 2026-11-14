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

/** How many milliseconds a minute is. */
const MINUTE_MS = 60_000;

/** A wait still to come as whole minutes from a minute on, else whole seconds, at least one. */
export function formatWait(ms: number): string {
  if (ms >= MINUTE_MS) {
    const minutes = Math.round(ms / MINUTE_MS);
    return `${String(minutes)} minute${minutes === 1 ? "" : "s"}`;
  }
  const seconds = Math.max(1, Math.ceil(ms / 1_000));
  return `${String(seconds)} second${seconds === 1 ? "" : "s"}`;
}
