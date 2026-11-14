/**
 * Tests of the member list's chips: which one is the reader's, and who is
 * shown as away.
 */

import { describe, expect, it } from "vitest";
import type { Room } from "@proximity/shared/protocol";
import { memberChips } from "./memberList";

const ROOM: Room = {
  id: "1-7",
  beganAtMs: 1,
  members: [
    { memberKey: "m1", nickname: "Kind Owl", isLive: true },
    { memberKey: "m2", nickname: "Quiet Otter (you)", isLive: false },
    { memberKey: "m10", nickname: "Kind Owl", isLive: false },
  ],
};

describe("memberChips", () => {
  it("marks the member whose key is the reader's, and only that one, in the room's order", () => {
    expect(memberChips(ROOM, "m10")).toEqual([
      { memberKey: "m1", nickname: "Kind Owl", isReader: false, isAway: false },
      {
        memberKey: "m2",
        nickname: "Quiet Otter (you)",
        isReader: false,
        isAway: true,
      },
      { memberKey: "m10", nickname: "Kind Owl", isReader: true, isAway: false },
    ]);
  });

  it("never shows the reader as away, and shows others as their liveness says", () => {
    const chips = memberChips(ROOM, "m2");
    expect(
      chips.map((chip) => [chip.memberKey, chip.isReader, chip.isAway]),
    ).toEqual([
      ["m1", false, false],
      ["m2", true, false],
      ["m10", false, true],
    ]);
  });

  it("marks nobody when the reader's key is not in the room", () => {
    expect(memberChips(ROOM, "m5").some((chip) => chip.isReader)).toBe(false);
  });
});
