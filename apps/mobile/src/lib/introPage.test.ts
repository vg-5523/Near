/**
 * Tests of the rule for when the room page's first screen stands: only while
 * the location question was ahead as the app started, the reader has not
 * gone on, and no made-up position is in use.
 */

import { describe, expect, it } from "vitest";
import { firstScreenStands } from "./introPage";

describe("firstScreenStands", () => {
  it("stands while the question was ahead, the reader has not gone on and no made-up position is in use", () => {
    expect(
      firstScreenStands({
        wasQuestionAhead: true,
        hasGoneOn: false,
        isMadeUp: false,
      }),
    ).toBe(true);
  });

  it("never stands when the question was not ahead as the app started", () => {
    for (const isMadeUp of [false, true]) {
      expect(
        firstScreenStands({
          wasQuestionAhead: false,
          hasGoneOn: false,
          isMadeUp,
        }),
      ).toBe(false);
    }
  });

  it("goes for good once the reader goes on", () => {
    for (const isMadeUp of [false, true]) {
      expect(
        firstScreenStands({
          wasQuestionAhead: true,
          hasGoneOn: true,
          isMadeUp,
        }),
      ).toBe(false);
    }
  });

  it("goes when a made-up position is saved while it stands, and comes back when it is cleared before the reader goes on", () => {
    const standing = {
      wasQuestionAhead: true,
      hasGoneOn: false,
      isMadeUp: false,
    };
    expect(firstScreenStands({ ...standing, isMadeUp: true })).toBe(false);
    expect(firstScreenStands(standing)).toBe(true);
  });
});
