import { describe, expect, it } from "vitest";
import { BRICK_PEOPLE } from "../theme/tokens";
import { FIGURE_FORMS } from "./figure";
import { LOOK_SQUARE, LOOK_UNITS, personLook } from "./personLook";

const all = Array.from({ length: FIGURE_FORMS }, (_, n) => personLook(n));

describe("how a person is drawn", () => {
  it("stands every figure in the middle of its tile", () => {
    for (const { squares } of all) {
      for (const side of ["left", "top"] as const) {
        const places = squares.map((square) => square[side]);
        const before = Math.min(...places);
        const after = LOOK_UNITS - LOOK_SQUARE - Math.max(...places);
        expect(before).toBe(after);
      }
    }
  });

  it("gives every figure squares in its own colour and white ones", () => {
    for (const { squares } of all) {
      const white = squares.filter((square) => square.isWhite).length;
      expect(white).toBeGreaterThan(0);
      expect(white).toBeLessThan(squares.length);
    }
  });

  it("deals the four colours evenly, and keeps most figures apart", () => {
    const perColour = BRICK_PEOPLE.map(
      (_, colour) => all.filter((look) => look.colour === colour).length,
    );
    expect(Math.max(...perColour) - Math.min(...perColour)).toBeLessThan(2);
    const looks = new Set(all.map((look) => JSON.stringify(look)));
    expect(looks.size).toBeGreaterThan(700);
  });

  it("draws the same number the same, as one object", () => {
    expect(personLook(7)).toBe(personLook(7));
  });
});
