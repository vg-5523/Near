/**
 * Tests of the member list's chips (which one is the reader's, and who is
 * shown as away), the reader's own nickname, and the name a message is shown
 * under.
 */

import { describe, expect, it } from "vitest";
import type { Room } from "@proximity/shared/protocol";
import {
  NO_NICKNAMES_SEEN,
  memberChips,
  readerFirst,
  readerNickname,
  rememberNicknames,
  type SeenNicknames,
  senderNickname,
} from "./memberList";

const ROOM: Room = {
  id: "1-7",
  callSign: "Kilo 7",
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
  /** The room with member m1 renamed. */
  const renamed = (nickname: string): Room => ({
    ...ROOM,
    members: ROOM.members.map((member) =>
      member.memberKey === "m1" ? { ...member, nickname } : member,
    ),
  });
  /** What is seen after each room state of `rooms`, in turn, none of them reached by a merge. */
  const after = (...rooms: (Room | null)[]) =>
    rooms.reduce(
      (seen: SeenNicknames, room) => rememberNicknames(seen, room, []),
      NO_NICKNAMES_SEEN,
    );

  it("shows an old line under its sender's new name across a merge", () => {
    // m1 is renamed as the reader's room 1-7 is merged into the older 1-3.
    const merged: Room = { ...renamed("Merged Name"), id: "1-3" };
    const seen = rememberNicknames(after(ROOM), merged, ["1-7"]);
    expect(senderNickname(message, seen)).toBe("Merged Name");
    expect(senderNickname({ ...message, roomId: "1-3" }, seen)).toBe(
      "Merged Name",
    );
  });

  it("carries the names on when the room seen is the first of two merged out of while away", () => {
    const merged: Room = { ...renamed("Two Merges On"), id: "1-2" };
    const seen = rememberNicknames(after(ROOM), merged, ["1-7", "1-3"]);
    expect(senderNickname(message, seen)).toBe("Two Merges On");
  });

  it("carries the names on through two merges in turn, the room seen the last of two", () => {
    const first: Room = { ...renamed("First Merge"), id: "1-3" };
    const second: Room = { ...renamed("Second Merge"), id: "1-2" };
    const once = rememberNicknames(after(ROOM), first, ["1-7"]);
    const twice = rememberNicknames(once, second, ["1-7", "1-3"]);
    expect(senderNickname(message, twice)).toBe("Second Merge");
    expect(senderNickname({ ...message, roomId: "1-3" }, twice)).toBe(
      "Second Merge",
    );
  });

  it("shows a sender who stayed behind at a merge under the last nickname seen", () => {
    const merged: Room = {
      ...ROOM,
      id: "1-3",
      members: ROOM.members.filter((member) => member.memberKey !== "m1"),
    };
    const seen = rememberNicknames(after(renamed("Last Seen")), merged, [
      "1-7",
    ]);
    expect(senderNickname(message, seen)).toBe("Last Seen");
  });

  it("starts again at a room reached other than by a merge out of the room seen", () => {
    const other: Room = { ...renamed("Elsewhere"), id: "1-3" };
    const seen = rememberNicknames(after(ROOM), other, ["1-5"]);
    expect(senderNickname(message, seen)).toBe("Old Name");
  });

  it("shows a member's message under their nickname as it is now", () => {
    const seen = after(ROOM, renamed("New Name"));
    expect(senderNickname(message, seen)).toBe("New Name");
    expect(senderNickname({ ...message, memberKey: "m10" }, seen)).toBe(
      "Kind Owl",
    );
  });

  it("shows a sender who changed and then left under the last nickname seen, whatever each message arrived with", () => {
    const gone: Room = {
      ...ROOM,
      members: ROOM.members.filter((member) => member.memberKey !== "m1"),
    };
    const seen = after(ROOM, renamed("Second"), renamed("Third"), gone);
    for (const nickname of ["Kind Owl", "Second", "Third"]) {
      expect(senderNickname({ ...message, nickname }, seen)).toBe("Third");
    }
  });

  it("shows a sender who left and came back under their new nickname", () => {
    const gone: Room = {
      ...ROOM,
      members: ROOM.members.filter((member) => member.memberKey !== "m1"),
    };
    const seen = after(ROOM, gone, renamed("Back Again"));
    expect(senderNickname(message, seen)).toBe("Back Again");
  });

  it("shows a member key never seen in a room state under the nickname the message was delivered with", () => {
    expect(senderNickname({ ...message, memberKey: "m4" }, after(ROOM))).toBe(
      "Old Name",
    );
  });

  it("forgets the old room's nicknames after a change of room: a key the new room's states never held shows the nickname its message was delivered with", () => {
    // m1 was seen in 1-7; the new room 1-8 has never held m1.
    const newRoom: Room = {
      ...ROOM,
      id: "1-8",
      members: ROOM.members.filter((member) => member.memberKey !== "m1"),
    };
    expect(
      senderNickname({ ...message, roomId: "1-8" }, after(ROOM, newRoom)),
    ).toBe("Old Name");
    // A member the new room does hold shows the nickname seen there.
    expect(
      senderNickname(
        { ...message, roomId: "1-8" },
        after(renamed("Elsewhere"), { ...ROOM, id: "1-8" }),
      ),
    ).toBe("Kind Owl");
  });

  it("keeps the delivered nickname with no room, or for a message of a room other than the one seen", () => {
    expect(senderNickname(message, after(ROOM, null))).toBe("Old Name");
    expect(senderNickname(message, after(ROOM, { ...ROOM, id: "1-8" }))).toBe(
      "Old Name",
    );
  });
});

describe("readerFirst", () => {
  it("puts the reader before everyone, and keeps the others' order", () => {
    const people = ["a", "b", "you", "c"].map((name) => ({
      name,
      isReader: name === "you",
    }));
    expect(readerFirst(people).map(({ name }) => name)).toEqual([
      "you",
      "a",
      "b",
      "c",
    ]);
  });
});
