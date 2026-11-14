/**
 * Tests of the order in which a message's refusals apply.
 */

import { describe, expect, it } from "vitest";
import { messageRefusal } from "./messageRefusal.ts";

const EMOJI = String.fromCodePoint(0x1f600);

describe("messageRefusal", () => {
  it("refuses in the spec's order: NO_ROOM, WRONG_ROOM, EMPTY, TOO_LONG", () => {
    const long = "a".repeat(11);
    expect(
      messageRefusal({
        senderRoomId: null,
        roomId: "x",
        text: "",
        maxLength: 10,
      }),
    ).toBe("NO_ROOM");
    expect(
      messageRefusal({
        senderRoomId: "1-1",
        roomId: "1-2",
        text: "",
        maxLength: 10,
      }),
    ).toBe("WRONG_ROOM");
    expect(
      messageRefusal({
        senderRoomId: "1-1",
        roomId: "1-1",
        text: "",
        maxLength: 10,
      }),
    ).toBe("EMPTY");
    expect(
      messageRefusal({
        senderRoomId: "1-1",
        roomId: "1-1",
        text: long,
        maxLength: 10,
      }),
    ).toBe("TOO_LONG");
    expect(
      messageRefusal({
        senderRoomId: "1-1",
        roomId: "1-1",
        text: "hi",
        maxLength: 10,
      }),
    ).toBeNull();
  });

  it("counts the length in code points", () => {
    const base = { senderRoomId: "1-1", roomId: "1-1" };
    expect(
      messageRefusal({ ...base, text: EMOJI.repeat(10), maxLength: 10 }),
    ).toBeNull();
    expect(
      messageRefusal({ ...base, text: EMOJI.repeat(11), maxLength: 10 }),
    ).toBe("TOO_LONG");
    expect(
      messageRefusal({ ...base, text: "a".repeat(20), maxLength: 20 }),
    ).toBeNull();
  });
});
