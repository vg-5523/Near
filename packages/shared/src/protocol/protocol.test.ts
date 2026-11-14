/**
 * Tests of the schemas every feature shares: the user id and the position.
 */

import { describe, expect, expectTypeOf, it } from "vitest";
import { positionSchema, userIdSchema } from "./common.ts";
import { positionReport } from "./position.ts";
import type {
  EventName,
  EventPayload,
  RequestName,
  RequestReply,
} from "./index.ts";

describe("userIdSchema", () => {
  it.each(["a", "A-b_9", "x".repeat(64)])("accepts %s", (id) => {
    expect(userIdSchema.safeParse(id).success).toBe(true);
  });

  it.each([
    ["the empty string", ""],
    ["65 characters", "x".repeat(65)],
    ["a space", "a b"],
    ["a dot", "a.b"],
    ["a non-ASCII letter", "é"],
    ["a trailing newline", "abc\n"],
  ])("refuses %s", (_label, id) => {
    expect(userIdSchema.safeParse(id).success).toBe(false);
  });

  it("refuses a value that is not a string", () => {
    expect(userIdSchema.safeParse(42).success).toBe(false);
    expect(userIdSchema.safeParse(null).success).toBe(false);
  });
});

describe("positionSchema", () => {
  it.each([
    { lat: 0, lng: 0 },
    { lat: 90, lng: 180 },
    { lat: -90, lng: -180 },
    { lat: 51.5, lng: -0.12 },
  ])("accepts %o", (position) => {
    expect(positionSchema.safeParse(position).success).toBe(true);
  });

  it.each([
    ["a latitude above 90", { lat: 90.0001, lng: 0 }],
    ["a latitude below -90", { lat: -90.0001, lng: 0 }],
    ["a longitude above 180", { lat: 0, lng: 180.0001 }],
    ["a longitude below -180", { lat: 0, lng: -180.0001 }],
    ["NaN", { lat: Number.NaN, lng: 0 }],
    ["infinity", { lat: 0, lng: Number.POSITIVE_INFINITY }],
    ["a missing lng", { lat: 0 }],
    ["a null lat", { lat: null, lng: 0 }],
    ["a string", { lat: "1", lng: 0 }],
  ])("refuses %s", (_label, position) => {
    expect(positionSchema.safeParse(position).success).toBe(false);
  });
});

describe("positionReport", () => {
  it("is named position:report and refuses a payload without a position", () => {
    expect(positionReport.name).toBe("position:report");
    expect(positionReport.payload.safeParse({}).success).toBe(false);
    expect(
      positionReport.payload.safeParse({ position: { lat: 1, lng: 2 } })
        .success,
    ).toBe(true);
  });
});

describe("the registry types", () => {
  it("find every request and event that index.ts exports, by name", () => {
    expectTypeOf<RequestName>().toEqualTypeOf<"position:report">();
    expectTypeOf<EventName>().toEqualTypeOf<
      "connection:welcome" | "connection:replaced"
    >();
    expectTypeOf<RequestReply<"position:report">>().toEqualTypeOf<
      | { readonly ok: true; readonly data: { readonly receivedAtMs: number } }
      | { readonly ok: false; readonly code: "INVALID_PAYLOAD" | "INTERNAL" }
    >();
    expectTypeOf<EventPayload<"connection:welcome">>().toEqualTypeOf<{
      readonly serverTimeMs: number;
    }>();
  });
});
