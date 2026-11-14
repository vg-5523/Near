/**
 * Chooses the position the app reports, from sources handed in.
 *
 * In order: the made-up position from the tab's address; the made-up position
 * saved from the debug screen; the device's real position. The device is asked
 * only when neither made-up position is set. Its permission is asked first, with
 * no time limit, since the user may take a while to answer; the fix itself is
 * given `DEVICE_WAIT_MS`.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `position.ts` hands in the real sources.
 */

import type { Position } from "@proximity/shared";

/** How long the device is given to find its position. */
export const DEVICE_WAIT_MS = 10_000;

/** Where a position came from. Every source but `device` is made up. */
export type PositionSourceName = "address" | "saved" | "device";

/** How the device is asked for its real position. */
export interface DeviceSource {
  /** Asks for the "while using" location permission; resolves to whether it was granted. */
  requestPermission(): Promise<boolean>;
  /** Reads one fix. Resolves to `null` when the fix is not a valid position. */
  readFix(): Promise<Position | null>;
}

/** The position to report, or why there is none. */
export type PositionChoice =
  | {
      readonly kind: "position";
      readonly position: Position;
      readonly source: PositionSourceName;
      readonly isMadeUp: boolean;
    }
  | { readonly kind: "refused" }
  | { readonly kind: "unavailable" };

/** A made-up position in use, and where it came from. */
export interface MadeUpPosition {
  readonly position: Position;
  readonly source: "address" | "saved";
}

/**
 * The made-up position in use: the address's, else the saved one. Returns
 * `null` when neither is set and the device's own position would be used.
 */
export function madeUpPosition(
  address: Position | null,
  saved: Position | null,
): MadeUpPosition | null {
  if (address !== null) {
    return { position: address, source: "address" };
  }
  if (saved !== null) {
    return { position: saved, source: "saved" };
  }
  return null;
}

/**
 * Resolves to `promise`'s value, or to `fallback` if it has not settled within
 * `waitMs`. A rejection also gives `fallback`.
 */
export function withDeadline<T>(
  promise: Promise<T>,
  waitMs: number,
  fallback: T,
): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve(fallback);
    }, waitMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      },
    );
  });
}

/** Chooses the position to report. The device is asked only when no made-up position is set. */
export async function choosePosition(sources: {
  readonly address: Position | null;
  readonly saved: Position | null;
  readonly device: DeviceSource;
}): Promise<PositionChoice> {
  const madeUp = madeUpPosition(sources.address, sources.saved);
  if (madeUp !== null) {
    return { kind: "position", ...madeUp, isMadeUp: true };
  }
  let isGranted: boolean;
  try {
    isGranted = await sources.device.requestPermission();
  } catch {
    return { kind: "unavailable" };
  }
  if (!isGranted) {
    return { kind: "refused" };
  }
  const position = await withDeadline(
    sources.device.readFix(),
    DEVICE_WAIT_MS,
    null,
  );
  if (position === null) {
    return { kind: "unavailable" };
  }
  return { kind: "position", position, source: "device", isMadeUp: false };
}
