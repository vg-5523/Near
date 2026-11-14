/**
 * Tests of the sources of randomness tests hand the server: the walk gives
 * no pair twice over the whole of both word lists, and the repeating source
 * repeats.
 */

import { describe, expect, it } from "vitest";
import { ADJECTIVES, ANIMALS } from "../rooms/nicknameWords.ts";
import { createRepeatingRandom, createWalkRandom } from "./testRandom.ts";

describe("createWalkRandom", () => {
  it("gives every pair of the word lists once before any pair twice", () => {
    const random = createWalkRandom();
    const pairs = ADJECTIVES.length * ANIMALS.length;
    const seen = new Set<string>();
    for (let drawn = 0; drawn < pairs; drawn += 1) {
      const first = random.below(ADJECTIVES.length);
      const second = random.below(ANIMALS.length);
      expect(first).toBeGreaterThanOrEqual(0);
      expect(first).toBeLessThan(ADJECTIVES.length);
      expect(second).toBeGreaterThanOrEqual(0);
      expect(second).toBeLessThan(ANIMALS.length);
      seen.add(`${String(first)},${String(second)}`);
    }
    expect(seen.size).toBe(pairs);
  });
});

describe("createRepeatingRandom", () => {
  it("draws its numbers in turn, from the first again after the last, each below its bound", () => {
    const random = createRepeatingRandom([0, 3, 1]);
    expect([5, 5, 5, 5, 5, 5].map((n) => random.below(n))).toEqual([
      0, 3, 1, 0, 3, 1,
    ]);
    expect(random.below(2)).toBe(0);
    expect(random.below(2)).toBe(1);
  });
});
