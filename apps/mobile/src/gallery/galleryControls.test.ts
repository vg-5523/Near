/**
 * Tests of how the gallery reads its address values: each control's known
 * values, and the default for a value it does not know or that is missing.
 */

import { describe, expect, it } from "vitest";
import { readControls } from "./galleryControls";

const BOARDS = ["type", "shape-probe"];
const SCENES = ["busy-twelve", "no-room"];

describe("the gallery's controls", () => {
  it("are the defaults with no values", () => {
    expect(readControls({}, BOARDS, SCENES)).toEqual({
      board: null,
      scene: null,
      data: "held",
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
          scene: "busy-twelve",
          data: "mock",
          appearance: "dark",
          font: "system",
          scale: "2",
          frame: "320x640",
        },
        BOARDS,
        SCENES,
      ),
    ).toEqual({
      board: "type",
      scene: "busy-twelve",
      data: "mock",
      appearance: "dark",
      face: "system",
      scale: 2,
      frame: "320x640",
    });
  });

  it("take the device's own frame", () => {
    expect(readControls({ frame: "device" }, BOARDS, SCENES).frame).toBe(
      "device",
    );
  });

  it("take a forced failure of the font", () => {
    expect(readControls({ font: "fail" }, BOARDS, SCENES).face).toBe("fail");
  });

  it("ignore values they do not know", () => {
    expect(
      readControls(
        {
          board: "nowhere",
          scene: "nowhere",
          data: "drawn",
          appearance: "dim",
          font: "serif",
          scale: "3",
          frame: "100x100",
        },
        BOARDS,
        SCENES,
      ),
    ).toEqual({
      board: null,
      scene: null,
      data: "held",
      appearance: "light",
      face: "fact",
      scale: null,
      frame: null,
    });
  });

  it("read the first of a repeated value", () => {
    expect(readControls({ scale: ["1.3", "2"] }, BOARDS, SCENES).scale).toBe(
      1.3,
    );
  });

  it("do not take a name an object holds of its own kind for a frame", () => {
    expect(
      readControls({ frame: "toString" }, BOARDS, SCENES).frame,
    ).toBeNull();
  });
});
