/**
 * Tests of how the gallery reads its address values: each control's known
 * values, and the default for a value it does not know or that is missing.
 */

import { describe, expect, it } from "vitest";
import { readControls } from "./galleryControls";

const BOARDS = ["type", "shape-probe"];

describe("the gallery's controls", () => {
  it("are the defaults with no values", () => {
    expect(readControls({}, BOARDS)).toEqual({
      board: null,
      appearance: "light",
      face: "fact",
      scale: null,
      frame: null,
    });
  });

  it("take every value they know", () => {
    expect(
      readControls(
        {
          board: "type",
          appearance: "dark",
          font: "system",
          scale: "2",
          frame: "320x640",
        },
        BOARDS,
      ),
    ).toEqual({
      board: "type",
      appearance: "dark",
      face: "system",
      scale: 2,
      frame: "320x640",
    });
  });

  it("take a forced failure of the font", () => {
    expect(readControls({ font: "fail" }, BOARDS).face).toBe("fail");
  });

  it("ignore values they do not know", () => {
    expect(
      readControls(
        {
          board: "nowhere",
          appearance: "dim",
          font: "serif",
          scale: "3",
          frame: "100x100",
        },
        BOARDS,
      ),
    ).toEqual({
      board: null,
      appearance: "light",
      face: "fact",
      scale: null,
      frame: null,
    });
  });

  it("read the first of a repeated value", () => {
    expect(readControls({ scale: ["1.3", "2"] }, BOARDS).scale).toBe(1.3);
  });

  it("do not take a name an object holds of its own kind for a frame", () => {
    expect(readControls({ frame: "toString" }, BOARDS).frame).toBeNull();
  });
});
