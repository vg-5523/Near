/**
 * Calculation 1 of spec 001: which users are eligible at a given moment.
 *
 * Pure: the moment is handed in as `nowMs`, and nothing here reads a clock.
 *
 * Owns: picking each user's newest position report, and the active-window test.
 */

import type { Position } from "./position.ts";
import { InvalidParameterError, describeValue } from "./refusal.ts";
import { byId } from "./user-order.ts";

/** One position a user's phone sent, stamped with the server's time when it arrived. */
export interface PositionReport {
  readonly userId: string;
  readonly position: Position;
  /** When the report arrived, in epoch milliseconds, by the server's clock. */
  readonly receivedAtMs: number;
}

/** A user whose newest position report is recent enough, at the position in that report. */
export interface EligibleUser {
  readonly userId: string;
  readonly position: Position;
}

/**
 * The eligible users among `reports` at the moment `nowMs`, listed by id.
 *
 * Each user's newest report is the one with the highest `receivedAtMs`; when two
 * share it, the one later in `reports` wins. The user is eligible when `nowMs`
 * minus that time is at most `activeWindowMs`.
 *
 * @throws InvalidParameterError when `activeWindowMs` is not a finite number above 0.
 */
export function eligibleUsers(
  reports: readonly PositionReport[],
  nowMs: number,
  activeWindowMs: number,
): readonly EligibleUser[] {
  if (!Number.isFinite(activeWindowMs) || activeWindowMs <= 0) {
    throw new InvalidParameterError(
      "ACTIVE_WINDOW",
      `ACTIVE_WINDOW must be a number of milliseconds above 0 (got ${describeValue(activeWindowMs)}).`,
    );
  }

  const newest = new Map<string, PositionReport>();
  for (const report of reports) {
    const held = newest.get(report.userId);
    if (held === undefined || report.receivedAtMs >= held.receivedAtMs) {
      newest.set(report.userId, report);
    }
  }

  const eligible: EligibleUser[] = [];
  for (const report of newest.values()) {
    if (nowMs - report.receivedAtMs <= activeWindowMs) {
      eligible.push(
        Object.freeze({ userId: report.userId, position: report.position }),
      );
    }
  }
  eligible.sort(byId);
  return Object.freeze(eligible);
}
