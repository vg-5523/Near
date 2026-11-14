/**
 * Tests of the order in which a member's message is refused.
 */

import { describe, expect, it } from "vitest";
import { messageRefusal } from "./messageRefusal.ts";

const EMOJI = String.fromCodePoint(0x1f600);

describe("messageRefusal", () => {
  it("refuses in the spec's order after NO_ROOM: WRONG_ROOM, EMPTY, TOO_LONG", () => {
    const long = "a".repeat(11);
    const refusal = (roomId: string, text: string) =>
      messageRefusal({ senderRoomId: "1-1", roomId, text, maxLength: 10 });
    expect(refusal("1-2", "")).toBe("WRONG_ROOM");
    expect(refusal("1-2", long)).toBe("WRONG_ROOM");
    expect(refusal("1-1", "")).toBe("EMPTY");
    expect(refusal("1-1", long)).toBe("TOO_LONG");
    expect(refusal("1-1", "hi")).toBeNull();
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
