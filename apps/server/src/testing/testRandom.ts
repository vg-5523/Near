/**
 * Sources of randomness a test chooses: the test server's default, a
 * deterministic walk, and sources that draw what a case lays down.
 */

import type { Random } from "../random.ts";

/**
 * A deterministic walk through the pairs drawn two numbers at a time.
 *
 * The draws come in pairs, first and second. The kth pair is
 * `(k mod n1, floor(k / n1) mod n2)`, where `n1` and `n2` are the bounds the
 * pair was drawn with, so the first `n1 × n2` pairs drawn with the same bounds
 * are all different. A test server uses it unless the test hands in another,
 * so that a run draws the same nicknames every time.
 */
export function createWalkRandom(): Random {
  let pairs = 0;
  let firstBound: number | null = null;
  return {
    below(n) {
      if (firstBound === null) {
        firstBound = n;
        return pairs % n;
      }
      const drawn = Math.floor(pairs / firstBound) % n;
      firstBound = null;
      pairs += 1;
      return drawn;
    },
  };
}

/** A source that draws the numbers of `draws` in turn, from the first again after the last. */
export function createRepeatingRandom(draws: readonly number[]): Random {
  let next = 0;
  return {
    below(n) {
      const drawn = draws[next % draws.length] ?? 0;
      next += 1;
      return drawn % n;
    },
  };
}
