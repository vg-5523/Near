/**
 * Tests of the protocol of asking for another nickname.
 */

import { describe, expect, it } from "vitest";
import { findRequest } from "./lookup.ts";
import { MAX_SENT_ROOM_ID_LENGTH } from "./messages.ts";
import { nicknameAnother } from "./nicknames.ts";

describe("nickname:another", () => {
  it("is found by its name and takes any short room id, so a wrong one is refused by code", () => {
    expect(findRequest("nickname:another")).toBe(nicknameAnother);
    expect(nicknameAnother.payload.safeParse({ roomId: "1-1" }).success).toBe(
      true,
    );
    expect(
      nicknameAnother.payload.safeParse({ roomId: "not a room" }).success,
    ).toBe(true);
    expect(
      nicknameAnother.payload.safeParse({
        roomId: "a".repeat(MAX_SENT_ROOM_ID_LENGTH + 1),
      }).success,
    ).toBe(false);
    expect(nicknameAnother.payload.safeParse({}).success).toBe(false);
  });

  it("carries no nickname of the asker's: one sent is dropped", () => {
    expect(
      nicknameAnother.payload.parse({ roomId: "1-1", nickname: "Mine" }),
    ).toEqual({ roomId: "1-1" });
  });

  it("is refused with the codes of its rule, in order", () => {
    expect(nicknameAnother.codes).toEqual(["NO_ROOM", "WRONG_ROOM", "NO_MORE"]);
  });
});
