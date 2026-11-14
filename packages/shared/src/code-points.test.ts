/**
 * Tests of counting a text's length in code points.
 */

import { describe, expect, it } from "vitest";
import { countCodePoints } from "./code-points.ts";

/** An emoji outside the basic plane: one code point, two UTF-16 units. */
const EMOJI = String.fromCodePoint(0x1f600);

describe("countCodePoints", () => {
  it("counts an emoji outside the basic plane as one", () => {
    expect(EMOJI.length).toBe(2);
    expect(countCodePoints(EMOJI)).toBe(1);
    expect(countCodePoints(`a${EMOJI}b`)).toBe(3);
    expect(countCodePoints("")).toBe(0);
  });

  it("counts a lone surrogate as one", () => {
    expect(countCodePoints("\ud800")).toBe(1);
  });
});
