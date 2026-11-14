/**
 * Tests of the position feature's protocol.
 */

import { describe, expect, it } from "vitest";
import { findRequest } from "./lookup.ts";
import { positionReport } from "./position.ts";

describe("positionReport", () => {
  it("is found by its name and refuses a payload without a position", () => {
    expect(findRequest("position:report")).toBe(positionReport);
    expect(positionReport.payload.safeParse({}).success).toBe(false);
    expect(
      positionReport.payload.safeParse({ position: { lat: 1, lng: 2 } })
        .success,
    ).toBe(true);
  });
});
