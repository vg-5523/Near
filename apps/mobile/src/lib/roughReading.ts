/**
 * Which readings place the user: a reading the phone itself says is rougher
 * than the limit is treated as no position (`docs/specs/008-rough-positions.md`,
 * rules 1, 2, 4, 5 and 6).
 *
 * The figure is the phone's own radius of uncertainty for the reading, in
 * metres, as the location library gives it. It is judged here, on the phone,
 * and is never sent anywhere. A reading with no figure is used.
 *
 * The permission's precision says whether the phone lets the app have a
 * precise position or only an approximate one. Only Android (`fine` or
 * `coarse`) and iOS 14 and later (`full` or `reduced`) report it; the web
 * reports neither, so a browser's reading is never told to need precise
 * location.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 *
 * Owns: the rule for a rough reading, and the permission's precision as read
 * from the library's answer.
 */

/** How precisely the phone lets the app know where it is; `unknown` when the platform does not say. */
export type PermissionPrecision = "precise" | "approximate" | "unknown";

/** The location permission, as far as the app reads it. */
export interface PermissionAnswer {
  readonly isGranted: boolean;
  readonly precision: PermissionPrecision;
}

/** The library's permission answer, as far as the app reads it. */
export interface PermissionResponseShape {
  readonly granted: boolean;
  readonly android?: { readonly accuracy: string };
  readonly ios?: { readonly accuracy: string };
}

/**
 * The permission from the library's answer. Android's `coarse` and iOS's
 * `reduced` are approximate; `fine` and `full` are precise; anything else,
 * and an answer with neither field, is unknown.
 */
export function permissionAnswer(
  response: PermissionResponseShape,
): PermissionAnswer {
  return {
    isGranted: response.granted,
    precision: precisionOf(response),
  };
}

function precisionOf(response: PermissionResponseShape): PermissionPrecision {
  const android = response.android?.accuracy;
  if (android === "fine") {
    return "precise";
  }
  if (android === "coarse") {
    return "approximate";
  }
  const ios = response.ios?.accuracy;
  if (ios === "full") {
    return "precise";
  }
  if (ios === "reduced") {
    return "approximate";
  }
  return "unknown";
}

/**
 * What the app does with one reading: use it, or treat it as no position
 * because it is too rough, or because it is too rough and the phone allows
 * only an approximate position.
 */
export type ReadingVerdict = "use" | "tooRough" | "needsPrecise";

/** A verdict that sets the reading aside. */
export type RoughVerdict = Exclude<ReadingVerdict, "use">;

/** One reading to judge. */
export interface ReadingToJudge {
  /** The phone's figure for the reading; `null` when it gave none. */
  readonly accuracyM: number | null;
  /** The roughest figure that is still used. */
  readonly maxErrorM: number;
  readonly precision: PermissionPrecision;
}

/**
 * The verdict on one reading. A figure of `maxErrorM` or less is used, and so
 * is a reading with no figure (rule 2); a figure that is not a number counts
 * as none. A rougher one is `needsPrecise` when the phone allows only an
 * approximate position (rule 5), else `tooRough` (rules 1 and 4).
 */
export function judgeReading(reading: ReadingToJudge): ReadingVerdict {
  const { accuracyM } = reading;
  // Tested by type, not against null: `null <= limit` is true in
  // JavaScript, and a library may hand `undefined`.
  if (
    typeof accuracyM !== "number" ||
    Number.isNaN(accuracyM) ||
    accuracyM <= reading.maxErrorM
  ) {
    return "use";
  }
  return reading.precision === "approximate" ? "needsPrecise" : "tooRough";
}
