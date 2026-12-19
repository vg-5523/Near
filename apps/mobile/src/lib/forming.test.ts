import { describe, expect, it } from "vitest";
import { comersByPlace } from "./forming";

const PACE = { everyMs: 100, withinMs: 900 };
const people = (count: number) => Array.from({ length: count }, (_, i) => i);

describe("comersByPlace", () => {
  it("puts the first person next to the reader at once, and the next ones after them", () => {
    const comers = comersByPlace(["ann", "bo"], 20, PACE);
    expect([...comers]).toEqual([
      [8, { person: "ann", delayMs: 0 }],
      [2, { person: "bo", delayMs: 100 }],
    ]);
  });

  it("never takes the reader's own place, nor one past the wall", () => {
    for (const places of [15, 20]) {
      const taken = [...comersByPlace(people(200), places, PACE).keys()];
      expect(taken).toHaveLength(places - 1);
      expect(new Set(taken).size).toBe(places - 1);
      expect(taken).not.toContain(7);
      expect(Math.max(...taken)).toBeLessThan(places);
    }
  });

  it("brings the last one in time, however many there are", () => {
    const waits = [...comersByPlace(people(200), 20, PACE).values()].map(
      ({ delayMs }) => delayMs,
    );
    expect(Math.max(...waits)).toBe(900);
  });

  it("is empty with nobody to come", () => {
    expect(comersByPlace([], 20, PACE).size).toBe(0);
  });
});
