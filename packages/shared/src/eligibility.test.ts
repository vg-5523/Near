/**
 * Tests of calculation 1, who is eligible: spec 001's eligibility cases.
 */

import { describe, expect, it } from "vitest";
import { eligibleUsers, type PositionReport } from "./eligibility.ts";
import type { Position } from "./position.ts";

const MINUTE_MS = 60_000;
const ACTIVE_WINDOW_MS = 30 * MINUTE_MS;
const NOW_MS = 1_800_000_000_000;

function report(
  userId: string,
  position: Position,
  receivedAtMs: number,
): PositionReport {
  return { userId, position, receivedAtMs };
}

describe("calculation 1: who is eligible", () => {
  it("spec 001 case 18: timed out", () => {
    const place = { lat: 10, lng: 20 };
    const result = eligibleUsers(
      [
        report("old", place, NOW_MS - 31 * MINUTE_MS),
        report("edge", place, NOW_MS - 30 * MINUTE_MS),
      ],
      NOW_MS,
      ACTIVE_WINDOW_MS,
    );
    expect(result).toStrictEqual([{ userId: "edge", position: place }]);
  });

  it("spec 001 case 19: newest report wins", () => {
    const older = { lat: 1, lng: 1 };
    const newer = { lat: 2, lng: 2 };
    const sameTimeFirst = { lat: 3, lng: 3 };
    const sameTimeLater = { lat: 4, lng: 4 };
    const result = eligibleUsers(
      [
        report("u", newer, NOW_MS - 1_000),
        report("u", older, NOW_MS - 5_000),
        report("v", sameTimeFirst, NOW_MS - 2_000),
        report("v", sameTimeLater, NOW_MS - 2_000),
      ],
      NOW_MS,
      ACTIVE_WINDOW_MS,
    );
    expect(result).toHaveLength(2);
    expect(result[0]?.userId).toBe("u");
    expect(result[0]?.position).toBe(newer);
    expect(result[1]?.userId).toBe("v");
    expect(result[1]?.position).toBe(sameTimeLater);
  });

  // Not a numbered case: "listed by id" in the spec's own order, where "10" comes before "9".
  it("lists the eligible users by id, character by character", () => {
    const place = { lat: 0, lng: 0 };
    const result = eligibleUsers(
      [
        report("9", place, NOW_MS),
        report("b", place, NOW_MS),
        report("10", place, NOW_MS),
        report("B", place, NOW_MS),
      ],
      NOW_MS,
      ACTIVE_WINDOW_MS,
    );
    expect(result.map((user) => user.userId)).toStrictEqual([
      "10",
      "9",
      "B",
      "b",
    ]);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result[0])).toBe(true);
  });
});
