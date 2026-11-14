/**
 * Tests of the messages' protocol: what `message:send` leaves to the server,
 * its transport bound, and `message:delivered`.
 */

import { describe, expect, it } from "vitest";
import { z } from "zod";
import { findEvent, findRequest } from "./lookup.ts";
import {
  MAX_TEXT_TRANSPORT_LENGTH,
  messageDelivered,
  messageIdSchema,
  messageSend,
} from "./messages.ts";
import { roomIdSchema } from "./rooms.ts";

/** An emoji outside the basic plane: one code point, two UTF-16 units. */
const EMOJI = String.fromCodePoint(0x1f600);

describe("the installed zod's string length checks", () => {
  // Measured, not assumed: this zod counts a string's `max` in code points once the
  // UTF-16 length is over the limit. MAX_TEXT_TRANSPORT_LENGTH is chosen on that count.
  it("count code points for max", () => {
    expect(
      z
        .string()
        .max(3)
        .safeParse(EMOJI + EMOJI + EMOJI).success,
    ).toBe(true);
    expect(
      z
        .string()
        .max(3)
        .safeParse(EMOJI + EMOJI + EMOJI + EMOJI).success,
    ).toBe(false);
  });
});

describe("message:send", () => {
  const base = { roomId: "1-1", token: "t0K3n_-x" };

  it("is found by its name and leaves empty and long texts to the server", () => {
    expect(findRequest("message:send")).toBe(messageSend);
    expect(messageSend.payload.safeParse({ ...base, text: "" }).success).toBe(
      true,
    );
    expect(
      messageSend.payload.safeParse({ ...base, text: "a".repeat(501) }).success,
    ).toBe(true);
    expect(
      messageSend.payload.safeParse({
        ...base,
        roomId: "not a room",
        text: "hi",
      }).success,
    ).toBe(true);
    expect(
      messageSend.payload.safeParse({ ...base, text: "hi", token: "a b" })
        .success,
    ).toBe(false);
  });

  it("bounds the text at MAX_TEXT_TRANSPORT_LENGTH code points", () => {
    const at = (text: string) =>
      messageSend.payload.safeParse({ ...base, text }).success;
    expect(at(EMOJI.repeat(MAX_TEXT_TRANSPORT_LENGTH))).toBe(true);
    expect(at(EMOJI.repeat(MAX_TEXT_TRANSPORT_LENGTH + 1))).toBe(false);
    expect(at("a".repeat(MAX_TEXT_TRANSPORT_LENGTH + 1))).toBe(false);
  });
});

describe("message:delivered", () => {
  const delivered = {
    id: "1-1",
    sentAtMs: 1_767_225_605_000,
    roomId: "1-2",
    memberKey: "m1",
    nickname: "Quiet Otter",
    text: "hello",
    token: "abc",
  };

  it("delivers with a member key, never a user id", () => {
    expect(findEvent("message:delivered")).toBe(messageDelivered);
    expect(messageDelivered.payload.safeParse(delivered).success).toBe(true);
    expect(
      messageDelivered.payload.safeParse({
        ...delivered,
        memberKey: "user-alpha-secret",
      }).success,
    ).toBe(false);
  });

  it("takes a time of exactly 0 as the time it was sent", () => {
    expect(
      messageDelivered.payload.safeParse({ ...delivered, sentAtMs: 0 }).success,
    ).toBe(true);
  });

  it.each([
    ["a latitude", 48.8566],
    ["a negative time", -1],
  ])("refuses %s as the time it was sent", (_label, sentAtMs) => {
    expect(
      messageDelivered.payload.safeParse({ ...delivered, sentAtMs }).success,
    ).toBe(false);
  });

  it("checks message ids and room ids with one schema", () => {
    expect(messageIdSchema).toBe(roomIdSchema);
  });
});
