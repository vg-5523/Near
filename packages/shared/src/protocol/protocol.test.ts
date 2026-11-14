/**
 * Tests of what every feature shares: the user id and position schemas, the
 * registry types, the run-time lookup, the reply check and the never-logged names.
 */

import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import {
  checkReply,
  connectionWelcome,
  defineRequest,
  findEvent,
  findRequest,
  isNeverLogged,
  positionSchema,
  userIdSchema,
  type CommonCode,
  type EventName,
  type EventPayload,
  type RequestName,
  type RequestReply,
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

describe("the registry types", () => {
  it("find a declared request and event by name, and no made-up one", () => {
    expectTypeOf<"connection:welcome">().toExtend<EventName>();
    expectTypeOf<"made:up">().not.toExtend<EventName>();
    expectTypeOf<"made:up">().not.toExtend<RequestName>();
    expectTypeOf<EventPayload<"connection:welcome">>().toEqualTypeOf<{
      readonly serverTimeMs: number;
    }>();
  });

  it("give every reply the common codes", () => {
    expectTypeOf<CommonCode>().toExtend<
      Extract<RequestReply<RequestName>, { ok: false }>["code"]
    >();
  });
});

describe("findRequest and findEvent", () => {
  it("find what index.ts exports, by name, and nothing else", () => {
    expect(findEvent("connection:welcome")).toBe(connectionWelcome);
    expect(findEvent("made:up")).toBeNull();
    expect(findRequest("made:up")).toBeNull();
    expect(findRequest("connection:welcome")).toBeNull();
  });
});

describe("checkReply", () => {
  const sample = defineRequest({
    name: "test:sample",
    payload: z.object({}),
    data: z.object({ count: z.number() }),
    codes: ["FULL"],
  });

  it("strips a field the data schema does not declare", () => {
    expect(
      checkReply(sample, { ok: true, data: { count: 1, userId: "secret" } }),
    ).toEqual({ ok: true, data: { count: 1 } });
  });

  it("accepts the request's own codes and the common ones", () => {
    expect(checkReply(sample, { ok: false, code: "FULL" })).toEqual({
      ok: false,
      code: "FULL",
    });
    expect(checkReply(sample, { ok: false, code: "UNKNOWN_REQUEST" })).toEqual({
      ok: false,
      code: "UNKNOWN_REQUEST",
    });
  });

  it.each([
    ["an unknown code", { ok: false, code: "NEWER_THAN_THIS_APP" }],
    ["data that fails its schema", { ok: true, data: { count: "1" } }],
    ["no envelope", { count: 1 }],
    ["nothing", undefined],
  ])("refuses %s", (_label, raw) => {
    expect(checkReply(sample, raw)).toBeNull();
  });
});

describe("isNeverLogged", () => {
  it("matches a private field name in any letter case", () => {
    expect(isNeverLogged("userId")).toBe(true);
    expect(isNeverLogged("USERID")).toBe(true);
    expect(isNeverLogged("Lat")).toBe(true);
    expect(isNeverLogged("connectionId")).toBe(false);
  });
});
