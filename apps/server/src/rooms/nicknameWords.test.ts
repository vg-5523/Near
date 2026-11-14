/**
 * Tests of the shape of the nickname word lists. Whether each word and each
 * pair is acceptable is for a person to read; these hold what a test can.
 */

import { describe, expect, it } from "vitest";
import { nicknameSchema } from "@proximity/shared/protocol";
import { ADJECTIVES, ANIMALS } from "./nicknameWords.ts";

/** One word of plain unaccented letters, the first a capital. */
const ONE_PLAIN_WORD = /^[A-Z][a-z]+$/u;

/** The fewest pairs the lists must give. */
const MIN_PAIRS = 5_000;

function longest(words: readonly string[]): string {
  return words.reduce((a, b) => (b.length > a.length ? b : a), "");
}

describe("the nickname words", () => {
  it.each([
    ["adjectives", ADJECTIVES],
    ["animals", ANIMALS],
  ])(
    "has %s that are each distinct and one plain word with a capital first",
    (_label, words) => {
      expect(new Set(words).size).toBe(words.length);
      for (const word of words) {
        expect(word).toMatch(ONE_PLAIN_WORD);
      }
    },
  );

  it("puts no word in both lists", () => {
    const animals = new Set(ANIMALS);
    expect(ADJECTIVES.filter((word) => animals.has(word))).toEqual([]);
  });

  it(`gives at least ${String(MIN_PAIRS)} pairs`, () => {
    expect(ADJECTIVES.length * ANIMALS.length).toBeGreaterThanOrEqual(
      MIN_PAIRS,
    );
  });

  it("makes its longest nickname, with a three-digit number, one the nickname schema takes", () => {
    const name = `${longest(ADJECTIVES)} ${longest(ANIMALS)} 999`;
    expect(nicknameSchema.safeParse(name).success).toBe(true);
  });
});
