/**
 * Tests of the characters a text shown to other people may not hold. Each is
 * built from its code point, so this file holds none of them as itself.
 */

import { describe, expect, it } from "vitest";
import { holdsUnshownCharacter } from "./shown-text.ts";

/** Every code point refused, as ranges, ends included. */
const REFUSED: readonly (readonly [number, number])[] = [
  [0x00, 0x1f],
  [0x7f, 0x9f],
  [0x2028, 0x2029],
  [0x061c, 0x061c],
  [0x200e, 0x200f],
  [0x202a, 0x202e],
  [0x2066, 0x2069],
];

describe("holdsUnshownCharacter", () => {
  it("refuses each control, separator and direction character, anywhere in a text", () => {
    for (const [first, last] of REFUSED) {
      for (let codePoint = first; codePoint <= last; codePoint += 1) {
        const character = String.fromCodePoint(codePoint);
        for (const text of [character, `a${character}b`, `ab${character}`]) {
          expect(holdsUnshownCharacter(text), codePoint.toString(16)).toBe(
            true,
          );
        }
      }
    }
  });

  it("takes the characters on either side of each range, spaces, emoji and right-to-left letters", () => {
    const taken = [
      0x20, 0x7e, 0xa0, 0x061b, 0x061d, 0x200d, 0x2010, 0x2027, 0x202f, 0x2065,
      0x206a, 0x05d0, 0x0627, 0x1f355,
    ];
    for (const codePoint of taken) {
      expect(
        holdsUnshownCharacter(`a${String.fromCodePoint(codePoint)}b`),
        codePoint.toString(16),
      ).toBe(false);
    }
    expect(holdsUnshownCharacter("Pizza or tacos?")).toBe(false);
  });
});
