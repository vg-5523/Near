import { describe, expect, it } from "vitest";
import { hasWallSpace, wallForm } from "./roomWall";

const BAR = {
  count: 3,
  windowWidth: 390,
  fontScale: 1,
  hasPollsKey: false,
  hasShoutKey: true,
};

describe("the room's wall", () => {
  it("is three bricks high for a small room, and lower bricks for a large one", () => {
    expect(wallForm(3)).toMatchObject({ high: 3, width: 12, height: 40 });
    expect(wallForm(24)).toMatchObject({ high: 3, width: 110 });
    expect(wallForm(36)).toMatchObject({ high: 5, width: 62, height: 38 });
  });

  it("has no brick past the most it holds", () => {
    expect(wallForm(301)).toEqual(wallForm(300));
  });

  it("stands beside the key to a shout, however many are in the room", () => {
    for (const count of [2, 24, 60, 300]) {
      expect(hasWallSpace({ ...BAR, count })).toBe(true);
    }
  });

  it("gives way to the call sign where two keys leave too little", () => {
    const two = { ...BAR, hasPollsKey: true };
    expect(hasWallSpace({ ...two, count: 12 })).toBe(true);
    expect(hasWallSpace({ ...two, count: 24 })).toBe(false);
    expect(hasWallSpace({ ...two, count: 34, windowWidth: 320 })).toBe(false);
    expect(hasWallSpace({ ...two, count: 34, windowWidth: 600 })).toBe(true);
  });

  it("gives way sooner when the reader's text is large", () => {
    expect(
      hasWallSpace({ ...BAR, count: 24, windowWidth: 360, fontScale: 1.6 }),
    ).toBe(false);
  });
});
