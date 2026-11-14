/**
 * How far a room reaches from where one of its members stands, worked out so
 * that it never gives another member's position away.
 *
 * A distance to another member's true position, however it is rounded, flips
 * at an exact distance, and a user who moves, or an app that reports positions
 * it chooses, can find the flip points and work that position out. So another
 * member is measured to only as the centre of the grid square their position
 * falls in, and the reader's own position is used as it is. What is left: when
 * a member's square changes, an observer learns they were near a square's edge
 * at that moment.
 *
 * Owns: the privacy grid, rounding a distance up to a step, and the reach
 * itself.
 * Delegates: every distance, to `distanceM`.
 * Invariants: nothing here measures to another member's position, only to its
 * square's centre.
 */

import { EARTH_RADIUS_M, distanceM, type Position } from "./position.ts";
import { InvalidParameterError, describeValue } from "./refusal.ts";

/** The settings the reach is worked out with, each in metres. */
export interface ReachSettings {
  /** `REACH_STEP_M`: the reach is rounded up to a whole multiple of this. */
  readonly reachStepM: number;
  /** `PRIVACY_CELL_M`: the side of a square of the privacy grid. */
  readonly privacyCellM: number;
  /** The largest reach told, a whole multiple of the step: the protocol's `REACH_CAP_M`, which is not a server setting. */
  readonly reachCapM: number;
}

/** `REACH_STEP_M`'s starting value, in metres. */
export const STARTING_REACH_STEP_M = 50;

/** `PRIVACY_CELL_M`'s starting value, in metres. */
export const STARTING_PRIVACY_CELL_M = 100;

/**
 * Checks the reach settings: the step and the square are safe whole numbers of
 * metres, 1 or more; the step divides the cap; and the square is no larger
 * than the cap.
 *
 * A whole number above `Number.MAX_SAFE_INTEGER` is refused because the wire's
 * schema refuses it, which would fail every room state.
 *
 * @throws InvalidParameterError naming the first setting outside its range,
 *   with its value.
 */
export function checkReachSettings(settings: ReachSettings): void {
  const { reachStepM, privacyCellM, reachCapM } = settings;
  if (!Number.isSafeInteger(reachStepM) || reachStepM < 1) {
    throw new InvalidParameterError(
      "REACH_STEP_M",
      `REACH_STEP_M must be a whole number of metres, 1 or more (got ${describeValue(reachStepM)}).`,
    );
  }
  if (!Number.isSafeInteger(privacyCellM) || privacyCellM < 1) {
    throw new InvalidParameterError(
      "PRIVACY_CELL_M",
      `PRIVACY_CELL_M must be a whole number of metres, 1 or more (got ${describeValue(privacyCellM)}).`,
    );
  }
  if (reachCapM % reachStepM !== 0) {
    throw new InvalidParameterError(
      "REACH_STEP_M",
      `REACH_STEP_M (${String(reachStepM)}) must divide the reach cap, ${describeValue(reachCapM)}.`,
    );
  }
  if (privacyCellM > reachCapM) {
    throw new InvalidParameterError(
      "PRIVACY_CELL_M",
      `PRIVACY_CELL_M (${String(privacyCellM)}) must be no larger than the reach cap, ${describeValue(reachCapM)}.`,
    );
  }
}

/** How many metres one degree of latitude spans on the sphere `distanceM` measures on. */
const METRES_PER_DEGREE = (EARTH_RADIUS_M * Math.PI) / 180;

/**
 * The centre of the square of the privacy grid that `position` falls in, for
 * squares `cellM` metres on a side.
 *
 * The grid is fixed to the earth: it depends on `cellM` alone, so the same
 * position gives the same square whoever asks and whenever. The squares lie
 * in rows of latitude, each exactly `cellM` tall, counted from the south pole;
 * the row at the north pole is whatever is left, so it can be shorter. Each
 * row is cut into as many equal squares as fit whole around the earth at the
 * row's middle latitude, at least one, starting at longitude -180, so no
 * square straddles the antimeridian. Except in a row shorter all round than
 * `cellM`, which only the north pole's partial row can be, a square is never
 * narrower than `cellM` at its row's middle, and wider by less than `cellM`
 * divided by the number of squares in its row: under 1% wherever a row holds
 * more than 100 squares, which is everywhere farther than about 16 squares'
 * sides from a pole. Nearer a pole squares grow wider, up to twice their
 * height, and each row touching a pole is cut into one to three wedges. The
 * squares need not be exact; that they are the same for everyone is what
 * matters.
 *
 * The position is taken as given: a latitude in [-90, 90] and a longitude in
 * [-180, 180].
 */
export function cellCentre(position: Position, cellM: number): Position {
  const rowDeg = cellM / METRES_PER_DEGREE;
  const row = Math.floor((position.lat + 90) / rowDeg);
  const southDeg = -90 + row * rowDeg;
  const northDeg = Math.min(90, southDeg + rowDeg);
  const lat = (southDeg + northDeg) / 2;

  const rowLengthM =
    2 * Math.PI * EARTH_RADIUS_M * Math.cos((lat * Math.PI) / 180);
  const columnCount = Math.max(1, Math.floor(rowLengthM / cellM));
  const column =
    Math.floor(((position.lng + 180) / 360) * columnCount) % columnCount;
  const lng = -180 + ((column + 0.5) * 360) / columnCount;
  return { lat, lng };
}

/**
 * `distance` rounded up to the next whole multiple of `stepM`, never less than
 * one step and never more than `capM`.
 *
 * A distance already on a multiple stays there. `capM` is a whole multiple of
 * `stepM`, so the answer always is one.
 */
export function roundUpToStep(
  distance: number,
  stepM: number,
  capM: number,
): number {
  return Math.min(capM, Math.max(stepM, Math.ceil(distance / stepM) * stepM));
}

/**
 * How far a room reaches from `own`, the reader's position: the largest
 * distance from it to the centre of the square of each position in `others`,
 * rounded up by `roundUpToStep`. Returns `null` when `others` is empty, since
 * a member alone has no room to measure.
 *
 * `others` are the other members' true positions; they are measured to only
 * through `cellCentre`. Two members at one spot are told one step, never zero.
 */
export function roomReachM(
  own: Position,
  others: readonly Position[],
  settings: ReachSettings,
): number | null {
  if (others.length === 0) {
    return null;
  }
  let farthest = 0;
  for (const other of others) {
    farthest = Math.max(
      farthest,
      distanceM(own, cellCentre(other, settings.privacyCellM)),
    );
  }
  return roundUpToStep(farthest, settings.reachStepM, settings.reachCapM);
}
