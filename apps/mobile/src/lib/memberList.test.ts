/**
 * Tests of the member list's chips (which one is the reader's, and who is
 * shown as away), the reader's own nickname, and the name a message is shown
 * under.
 */

import { describe, expect, it } from "vitest";
import type { Room } from "@proximity/shared/protocol";
import { memberChips, readerNickname, senderNickname } from "./memberList";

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

describe("readerNickname", () => {
  it("gives the nickname of the member whose key is the reader's", () => {
    expect(readerNickname(ROOM, "m10")).toBe("Kind Owl");
    expect(readerNickname(ROOM, "m2")).toBe("Quiet Otter (you)");
  });

  it("gives nothing when the reader's key is not in the room", () => {
    expect(readerNickname(ROOM, "m5")).toBeNull();
  });
});

describe("senderNickname", () => {
  const message = { roomId: "1-7", memberKey: "m1", nickname: "Old Name" };

  it("shows a member's message under their nickname as it is now", () => {
    expect(senderNickname(message, ROOM)).toBe("Kind Owl");
    expect(senderNickname({ ...message, memberKey: "m10" }, ROOM)).toBe(
      "Kind Owl",
    );
  });

  it("keeps the nickname a message was delivered with once its sender has left", () => {
    expect(senderNickname({ ...message, memberKey: "m4" }, ROOM)).toBe(
      "Old Name",
    );
  });

  it("keeps the delivered nickname with no room, or a room the message is not from", () => {
    expect(senderNickname(message, null)).toBe("Old Name");
    expect(senderNickname(message, { ...ROOM, id: "1-8" })).toBe("Old Name");
  });
});
