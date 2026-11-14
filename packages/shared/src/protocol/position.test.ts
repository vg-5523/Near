/**
 * Tests of the protocol of reporting a position, of the room state, and of
 * messages.
 */

import { describe, expect, it } from "vitest";
import { z } from "zod";
import { countCodePoints } from "../code-points.ts";
import { findEvent, findRequest } from "./lookup.ts";
import { messageDelivered, messageSend } from "./messages.ts";
import { positionReport } from "./position.ts";
import {
  memberKeySchema,
  nicknameSchema,
  roomStateEvent,
  roomStateSchema,
} from "./rooms.ts";

/** An emoji outside the basic plane: one code point, two UTF-16 units. */
const EMOJI = String.fromCodePoint(0x1f600);

describe("countCodePoints", () => {
  it("counts an emoji outside the basic plane as one", () => {
    expect(EMOJI.length).toBe(2);
    expect(countCodePoints(EMOJI)).toBe(1);
    expect(countCodePoints(`a${EMOJI}b`)).toBe(3);
    expect(countCodePoints("")).toBe(0);
  });
});

describe("the installed zod's string length checks", () => {
  // Measured, not assumed: this zod counts a string's `max` in code points once the
  // UTF-16 length is over the limit. The protocol counts code points itself all the same.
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

describe("positionReport", () => {
  it("is found by its name and needs a position and a nickname", () => {
    expect(findRequest("position:report")).toBe(positionReport);
    expect(positionReport.payload.safeParse({}).success).toBe(false);
    expect(
      positionReport.payload.safeParse({ position: { lat: 1, lng: 2 } })
        .success,
    ).toBe(false);
    expect(
      positionReport.payload.safeParse({
        position: { lat: 1, lng: 2 },
        nickname: "Quiet Otter",
      }).success,
    ).toBe(true);
  });
});

describe("nicknameSchema", () => {
  it("takes 1 to 40 code points, emoji counted as one each", () => {
    expect(nicknameSchema.safeParse("").success).toBe(false);
    expect(nicknameSchema.safeParse("a").success).toBe(true);
    expect(nicknameSchema.safeParse("a".repeat(40)).success).toBe(true);
    expect(nicknameSchema.safeParse("a".repeat(41)).success).toBe(false);
    expect(nicknameSchema.safeParse(EMOJI.repeat(40)).success).toBe(true);
    expect(nicknameSchema.safeParse(EMOJI.repeat(41)).success).toBe(false);
  });
});

describe("memberKeySchema", () => {
  it("takes m and digits, and refuses a user id the app makes", () => {
    expect(memberKeySchema.safeParse("m1").success).toBe(true);
    expect(memberKeySchema.safeParse("m204").success).toBe(true);
    expect(memberKeySchema.safeParse("Xq3_pR8v-T2mK9aZ1bC4dE").success).toBe(
      false,
    );
    expect(memberKeySchema.safeParse("m").success).toBe(false);
    expect(memberKeySchema.safeParse("m1a").success).toBe(false);
  });
});

describe("room:state", () => {
  it("is found by its name and refuses a user id in a member list", () => {
    expect(findEvent("room:state")).toBe(roomStateEvent);
    const state = {
      reason: "members",
      room: {
        id: "1767225600000-3",
        beganAtMs: 1,
        members: [{ memberKey: "m1", nickname: "Quiet Otter", isLive: true }],
      },
      arrived: ["m1"],
      left: [],
      roomsEndedInto: 0,
    };
    expect(roomStateSchema.safeParse(state).success).toBe(true);
    expect(
      roomStateSchema.safeParse({ ...state, arrived: ["user-alpha-secret"] })
        .success,
    ).toBe(false);
  });
});

describe("message:send", () => {
  it("is found by its name and leaves empty and long texts to the server", () => {
    expect(findRequest("message:send")).toBe(messageSend);
    const base = { roomId: "1-1", token: "t0K3n_-x" };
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

  it("delivers with a member key, never a user id", () => {
    expect(findEvent("message:delivered")).toBe(messageDelivered);
    const delivered = {
      id: "1-1",
      sentAtMs: 1,
      roomId: "1-2",
      memberKey: "m1",
      nickname: "Quiet Otter",
      text: "hello",
      token: "abc",
    };
    expect(messageDelivered.payload.safeParse(delivered).success).toBe(true);
    expect(
      messageDelivered.payload.safeParse({
        ...delivered,
        memberKey: "user-alpha-secret",
      }).success,
    ).toBe(false);
  });
});
