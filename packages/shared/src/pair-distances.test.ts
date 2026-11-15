/**
 * Tests of the distance table of one calculation: a pair is measured once,
 * whichever way round it is asked, a distance of 0 m is kept, and above the
 * ceiling every asking measures again and gives the same numbers.
 */

import { describe, expect, it } from "vitest";
import type { EligibleUser } from "./eligibility.ts";
import { pairDistances, distanceBetweenUsers } from "./pair-distances.ts";
import { distanceM, positionAt, type Position } from "./position.ts";

const ORIGIN: Position = { lat: 0, lng: 0 };

function usersAt(metres: readonly number[]): EligibleUser[] {
  return metres.map((m, i) => ({
    userId: `u${String(i)}`,
    position: positionAt(ORIGIN, m, 90),
  }));
}

/** A measure that counts how often it is called. */
function counting(): {
  readonly measure: (a: EligibleUser, b: EligibleUser) => number;
  readonly calls: () => number;
} {
  let calls = 0;
  return {
    measure: (a, b) => {
      calls += 1;
      return distanceBetweenUsers(a, b);
    },
    calls: () => calls,
  };
}

describe("pairDistances", () => {
  it("measures a pair asked twice once, either way round", () => {
    const users = usersAt([0, 100, 250]);
    const { measure, calls } = counting();
    const table = pairDistances(users, measure);
    const first = table.between(0, 2);
    expect(table.between(2, 0)).toBe(first);
    expect(table.between(0, 2)).toBe(first);
    expect(first).toBe(
      distanceM(users[0]?.position ?? ORIGIN, users[2]?.position ?? ORIGIN),
    );
    expect(calls()).toBe(1);
    expect(table.measured).toBe(1);
    expect(table.asked).toBe(3);
    table.between(1, 2);
    expect(table.measured).toBe(2);
  });

  it("keeps a distance of 0 m, and does not take it for one not measured", () => {
    const users = usersAt([0, 0]);
    const { measure, calls } = counting();
    const table = pairDistances(users, measure);
    expect(table.between(0, 1)).toBe(0);
    expect(table.between(1, 0)).toBe(0);
    expect(calls()).toBe(1);
  });

  it("measures every asking above the ceiling, and gives the same numbers", () => {
    const users = usersAt([0, 30, 70, 120]);
    const kept = pairDistances(users, distanceBetweenUsers);
    const { measure, calls } = counting();
    const unkept = pairDistances(users, measure, 3);
    for (let a = 0; a < users.length; a += 1) {
      for (let b = 0; b < users.length; b += 1) {
        if (a !== b) {
          expect(unkept.between(a, b)).toBe(kept.between(a, b));
        }
      }
    }
    expect(calls()).toBe(12);
    expect(unkept.measured).toBe(12);
  });
});
