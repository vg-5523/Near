/**
 * Chooses the position the app reports, from sources handed in.
 *
 * In order: the made-up position from the tab's address; the made-up position
 * saved from the debug screen; the device's real position. The device is asked
 * only when neither made-up position is set. Its permission question and its fix
 * together are given `DEVICE_WAIT_MS`: on the web a permission prompt left
 * unanswered never settles.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `position.ts` hands in the real sources.
 */

import type { Position } from "@proximity/shared";

/** How long the device is given to answer, permission question and fix together. */
export const DEVICE_WAIT_MS = 10_000;

/** Where a position came from. Every source but `device` is made up. */
export type PositionSourceName = "address" | "saved" | "device";

/** How the device is asked for its real position. */
export interface DeviceSource {
  /** Whether the "while using" location permission is already given, without asking. */
  hasPermission(): Promise<boolean>;
  /** Asks for the "while using" location permission; resolves to whether it was granted. */
  requestPermission(): Promise<boolean>;
  /**
   * Reads one fix, and may show the system's own dialog asking the user to turn
   * on better location. Resolves to `null` when the fix is not a valid position.
   */
  readFix(): Promise<Position | null>;
  /** Reads one fix without showing any dialog. Resolves to `null` when the fix is not a valid position. */
  readFixWithoutDialog(): Promise<Position | null>;
  /**
   * Told of a permission question or a fix that failed, even after the wait
   * ran out. The choice is "unavailable" all the same.
   */
  failed?(error: unknown): void;
}

/** The position to report, or why there is none. */
export type PositionChoice =
  | {
      readonly kind: "position";
      readonly position: Position;
      readonly source: PositionSourceName;
      readonly isMadeUp: boolean;
    }
  | { readonly kind: "permissionRefused" }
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
 * `waitMs`. A rejection also gives `fallback`, and is handed to `onRejected`
 * whenever it comes.
 */
export function withDeadline<T>(
  promise: Promise<T>,
  waitMs: number,
  fallback: T,
  onRejected: (error: unknown) => void = () => undefined,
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
      (error: unknown) => {
        clearTimeout(timer);
        resolve(fallback);
        onRejected(error);
      },
    );
  });
}

/** How the device is asked: whether it may be read, and then for a fix. */
interface DeviceQuestions {
  readonly isAllowed: (device: DeviceSource) => Promise<boolean>;
  readonly readFix: (device: DeviceSource) => Promise<Position | null>;
}

function chooseWith(
  sources: PositionSources,
  questions: DeviceQuestions,
): Promise<PositionChoice> {
  const madeUp = madeUpPosition(sources.address, sources.saved);
  if (madeUp !== null) {
    return Promise.resolve({ kind: "position", ...madeUp, isMadeUp: true });
  }
  return withDeadline(
    readDevice(sources.device, questions),
    DEVICE_WAIT_MS,
    { kind: "unavailable" },
    (error) => {
      sources.device.failed?.(error);
    },
  );
}

async function readDevice(
  device: DeviceSource,
  questions: DeviceQuestions,
): Promise<PositionChoice> {
  if (!(await questions.isAllowed(device))) {
    return { kind: "permissionRefused" };
  }
  const position = await questions.readFix(device);
  if (position === null) {
    return { kind: "unavailable" };
  }
  return { kind: "position", position, source: "device", isMadeUp: false };
}

/** Where a position may come from. */
export interface PositionSources {
  readonly address: Position | null;
  readonly saved: Position | null;
  readonly device: DeviceSource;
}

/**
 * Chooses the position to report, asking for the location permission if the
 * device is needed and it was not given yet. The device is asked only when no
 * made-up position is set.
 */
export function choosePosition(
  sources: PositionSources,
): Promise<PositionChoice> {
  return chooseWith(sources, {
    isAllowed: (device) => device.requestPermission(),
    readFix: (device) => device.readFix(),
  });
}

/**
 * Chooses the position to report without asking for the location permission:
 * "permission refused" when it was not already given. The fix is read without
 * any system dialog either. For reports the user did not start, which must
 * never put a prompt in front of them.
 */
export function choosePositionWithoutAsking(
  sources: PositionSources,
): Promise<PositionChoice> {
  return chooseWith(sources, {
    isAllowed: (device) => device.hasPermission(),
    readFix: (device) => device.readFixWithoutDialog(),
  });
}
