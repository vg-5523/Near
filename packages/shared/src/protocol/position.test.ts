/**
 * Tests of the protocol of reporting a position.
 */

import { describe, expect, it } from "vitest";
import { findRequest } from "./lookup.ts";
import { positionReport } from "./position.ts";

describe("positionReport", () => {
  it("is found by its name and needs a position", () => {
    expect(findRequest("position:report")).toBe(positionReport);
    expect(positionReport.payload.safeParse({}).success).toBe(false);
    expect(
      positionReport.payload.safeParse({ position: { lat: 1, lng: 2 } })
        .success,
    ).toBe(true);
  });

  it("accepts a report from an older app that still sends a nickname, and drops it", () => {
    const parsed = positionReport.payload.safeParse({
      position: { lat: 1, lng: 2 },
      nickname: "Quiet Otter",
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data).toEqual({ position: { lat: 1, lng: 2 } });
  });
});
