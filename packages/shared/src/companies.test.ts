/**
 * Tests of the companies of calculation 2's second run: a join is accepted
 * only when everyone of one company is within the take width of everyone of
 * the other, kept parts start as one company, and a refusal is remembered for
 * whatever either company grows into, from either side.
 */

import { describe, expect, it } from "vitest";
import { createCompanies } from "./companies.ts";
import type { EligibleUser } from "./eligibility.ts";
import { distanceBetweenUsers, pairDistances } from "./pair-distances.ts";
import { positionAt, type Position } from "./position.ts";

const ORIGIN: Position = { lat: 0, lng: 0 };
const TAKE_WIDTH_M = 900;

/** Users at `metres` east of the origin, by index in the order given (ids in that order too). */
function usersAt(metres: readonly number[]): EligibleUser[] {
  return metres.map((m, i) => ({
    userId: `u${String(i).padStart(2, "0")}`,
    position: positionAt(ORIGIN, m, 90),
  }));
}

describe("companies", () => {
  it("joins within the take width, and refuses a company with anyone past it", () => {
    const users = usersAt([0, 500, 899, 1001]);
    const distances = pairDistances(users, distanceBetweenUsers);
    const companies = createCompanies(4, [], TAKE_WIDTH_M, distances);
    expect(companies.join(0, 1)).toBe(true);
    expect(companies.join(1, 2)).toBe(true);
    // 3 is within 900 m of 1 and 2, not of 0.
    expect(companies.join(2, 3)).toBe(false);
    expect(companies.join(0, 2)).toBe(true);
  });

  it("starts each kept part as one company, whose members always join", () => {
    const users = usersAt([0, 950, -100]);
    const distances = pairDistances(users, distanceBetweenUsers);
    const companies = createCompanies(3, [[0, 1]], TAKE_WIDTH_M, distances);
    expect(companies.join(1, 0)).toBe(true);
    expect(companies.join(2, 0)).toBe(false);
    expect(distances.asked).toBe(2);
  });

  it("remembers a refusal through joins, from either side", () => {
    // p at 0 and q at 950 are refused; then each grows, a third company r is
    // folded into p's, and the pair is asked again through members who were
    // not there at the refusal.
    const p1 = 0;
    const q1 = 1;
    const p2 = 2;
    const q2 = 3;
    const [r1, r2, r3] = [4, 5, 6];
    const users = usersAt([0, 950, 10, 960, 20, 30, 40]);
    const distances = pairDistances(users, distanceBetweenUsers);
    const companies = createCompanies(7, [], TAKE_WIDTH_M, distances);
    expect(companies.join(p1, q1)).toBe(false);
    expect(companies.join(p2, p1)).toBe(true);
    expect(companies.join(q2, q1)).toBe(true);
    expect(companies.join(r1, r2)).toBe(true);
    expect(companies.join(r1, r3)).toBe(true);
    // r, the larger, takes p in: the company's root becomes r's.
    expect(companies.join(r1, p2)).toBe(true);
    const asked = distances.asked;
    expect(companies.join(r3, q2)).toBe(false);
    expect(distances.asked).toBe(asked);
    expect(companies.join(q1, r2)).toBe(false);
    expect(distances.asked).toBe(asked);
  });
});
