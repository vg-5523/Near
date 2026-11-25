/**
 * Chooses the position the app reports, from sources handed in.
 *
 * In order: the made-up position from the tab's address; the made-up position
 * saved from the debug screen; the device's real position. The device is asked
 * only when neither made-up position is set. Its permission question and its fix
 * together are given `DEVICE_WAIT_MS`: on the web a permission prompt left
 * unanswered never settles.
 *
 * A reading, real or made up, whose figure is rougher than the limit is not
 * used, by `judgeReading` in `roughReading.ts`: the choice is then "too rough"
 * or "needs precise", which, like "unavailable", reports nothing.
 *
 * Whether the system's location question is still ahead is read the same
 * way, without asking: the room page's first screen stands while it is.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `position.ts` hands in the real sources.
 */

import type { Position } from "@proximity/shared";
import { positionSchema } from "@proximity/shared/protocol";
import {
  judgeReading,
  type PermissionAnswer,
  type RoughVerdict,
} from "./roughReading";

/** How long the device is given to answer, permission question and fix together. */
export const DEVICE_WAIT_MS = 10_000;

/** How long the permission's state is waited for when the app starts, before it goes on as if the question were ahead. */
export const PERMISSION_READ_WAIT_MS = 1_000;

/** Where a position came from. Every source but `device` is made up. */
export type PositionSourceName = "address" | "saved" | "device";

/** One reading of the device's position, with the device's own figure for how far off it may be. */
export interface DeviceReading {
  readonly position: Position;
  /** The radius of uncertainty in metres; `null` when the device gave none. */
  readonly accuracyM: number | null;
}

/** How the device is asked for its real position. */
export interface DeviceSource {
  /** The "while using" location permission as it already is, without asking. */
  hasPermission(): Promise<PermissionAnswer>;
  /** Asks for the "while using" location permission; resolves to the answer. */
  requestPermission(): Promise<PermissionAnswer>;
  /** Whether the system would still put its location question if asked now, read without asking (`wouldSystemAsk`). */
  wouldAsk(): Promise<boolean>;
  /**
   * Reads one fix, and may show the system's own dialog asking the user to turn
   * on better location. Resolves to `null` when the fix is not a valid position.
   */
  readFix(): Promise<DeviceReading | null>;
  /** Reads one fix without showing any dialog. Resolves to `null` when the fix is not a valid position. */
  readFixWithoutDialog(): Promise<DeviceReading | null>;
  /**
   * Told of a permission question or a fix that failed, even after the wait
   * ran out. The choice is "unavailable" all the same.
   */
  failed?(error: unknown): void;
  /** DIAG(android-position): told of a reading set aside as too rough, with the verdict. */
  setAside?(verdict: RoughVerdict): void;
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
  | { readonly kind: "unavailable" }
  | { readonly kind: RoughVerdict };

/** The made-up position saved from the debug screen, with a made-up figure for how far off it may be. */
export interface SavedPosition {
  readonly position: Position;
  /** The made-up radius of uncertainty in metres; `null` for none, and a position with none is always used. */
  readonly accuracyM: number | null;
}

/** A made-up position in use, its made-up figure, and where it came from. */
export interface MadeUpPosition extends SavedPosition {
  readonly source: "address" | "saved";
}

/** The saved made-up position as it is stored: its coordinates, and its figure when it has one. */
export function savedPositionText(saved: SavedPosition): string {
  return JSON.stringify({
    ...saved.position,
    ...(saved.accuracyM === null ? {} : { accuracyM: saved.accuracyM }),
  });
}

/**
 * The saved made-up position from what is stored. Returns `null` when
 * nothing is stored or it is not a valid position. A figure that is not a
 * number of metres, 0 or more, is read as none.
 */
export function parseSavedPosition(text: string | null): SavedPosition | null {
  if (text === null) {
    return null;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  const position = positionSchema.safeParse(raw);
  if (!position.success) {
    return null;
  }
  const figure: unknown =
    typeof raw === "object" && raw !== null && "accuracyM" in raw
      ? raw.accuracyM
      : null;
  return {
    position: position.data,
    accuracyM: isAccuracyFigure(figure) ? figure : null,
  };
}

/** Whether `value` is a made-up figure the app accepts: a finite number of metres, 0 or more. */
export function isAccuracyFigure(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

/**
 * A made-up figure from a typed field: `null` for an empty field, which
 * means no figure, and `"invalid"` for anything that is not a number of
 * metres, 0 or more.
 */
export function parseAccuracyInput(text: string): number | null | "invalid" {
  if (text.trim() === "") {
    return null;
  }
  const value = Number(text);
  return isAccuracyFigure(value) ? value : "invalid";
}

/**
 * The made-up position in use: the address's, else the saved one. Returns
 * `null` when neither is set and the device's own position would be used.
 * The address's position has no figure.
 */
export function madeUpPosition(
  address: Position | null,
  saved: SavedPosition | null,
): MadeUpPosition | null {
  if (address !== null) {
    return { position: address, accuracyM: null, source: "address" };
  }
  if (saved !== null) {
    return { ...saved, source: "saved" };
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
  readonly isAllowed: (device: DeviceSource) => Promise<PermissionAnswer>;
  readonly readFix: (device: DeviceSource) => Promise<DeviceReading | null>;
}

function chooseWith(
  sources: PositionSources,
  questions: DeviceQuestions,
): Promise<PositionChoice> {
  const madeUp = madeUpPosition(sources.address, sources.saved);
  if (madeUp !== null) {
    // Rule 6: a made-up figure is judged like a reading. The phone's
    // permission says nothing about a made-up position.
    const verdict = judgeReading({
      accuracyM: madeUp.accuracyM,
      maxErrorM: sources.maxPositionErrorM,
      precision: "unknown",
    });
    return Promise.resolve(
      verdict === "use"
        ? {
            kind: "position",
            position: madeUp.position,
            source: madeUp.source,
            isMadeUp: true,
          }
        : { kind: verdict },
    );
  }
  return withDeadline(
    readDevice(sources.device, questions, sources.maxPositionErrorM),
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
  maxPositionErrorM: number,
): Promise<PositionChoice> {
  const permission = await questions.isAllowed(device);
  if (!permission.isGranted) {
    return { kind: "permissionRefused" };
  }
  const reading = await questions.readFix(device);
  if (reading === null) {
    return { kind: "unavailable" };
  }
  const verdict = judgeReading({
    accuracyM: reading.accuracyM,
    maxErrorM: maxPositionErrorM,
    precision: permission.precision,
  });
  if (verdict !== "use") {
    // DIAG(android-position)
    device.setAside?.(verdict);
    return { kind: verdict };
  }
  return {
    kind: "position",
    position: reading.position,
    source: "device",
    isMadeUp: false,
  };
}

/** Where a position may come from, and the roughest reading that is used. */
export interface PositionSources {
  readonly address: Position | null;
  readonly saved: SavedPosition | null;
  readonly device: DeviceSource;
  /** The roughest figure, in metres, that still places the user. */
  readonly maxPositionErrorM: number;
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

/** The library's permission answer, as far as whether the system would still ask is read from it. */
export interface QuestionAnswerShape {
  readonly granted: boolean;
  /** `"granted"`, `"denied"` or `"undetermined"`, the library's `PermissionStatus`. */
  readonly status: string;
  readonly canAskAgain: boolean;
}

/**
 * Whether the system would still put its location question, from the
 * library's answer on `platform` (React Native's `Platform.OS`). Never once
 * the permission is granted. Always while it has never been asked: the
 * library's "undetermined", a browser's "prompt". Once refused, only where the
 * library says it can ask again (Android, until the user has refused for
 * good) and never in a browser, which does not ask again once it has blocked
 * location, though the library's web answer always says it can.
 */
export function wouldSystemAsk(
  answer: QuestionAnswerShape,
  platform: string,
): boolean {
  if (answer.granted) {
    return false;
  }
  if (answer.status === "undetermined") {
    return true;
  }
  return answer.canAskAgain && platform !== "web";
}

/** Where the question ahead is read from: the made-up positions, and the device's permission. */
export interface QuestionSources {
  readonly address: Position | null;
  readonly saved: SavedPosition | null;
  readonly device: Pick<DeviceSource, "wouldAsk" | "failed">;
}

/**
 * Whether the system's location question is still ahead: no made-up position
 * is set, so the device would be asked, and the system would still put its
 * question. The device is not read while a made-up position is set. A
 * permission whose reading fails, or does not come within
 * `PERMISSION_READ_WAIT_MS`, counts as ahead: what stands while it is ahead
 * asks nothing itself, while one taken as not ahead would ask at once.
 */
export function isQuestionAhead(sources: QuestionSources): Promise<boolean> {
  if (madeUpPosition(sources.address, sources.saved) !== null) {
    return Promise.resolve(false);
  }
  return withDeadline(
    sources.device.wouldAsk(),
    PERMISSION_READ_WAIT_MS,
    true,
    (error) => {
      sources.device.failed?.(error);
    },
  );
}
