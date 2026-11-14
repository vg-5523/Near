/**
 * Tests of the order in which a request for another nickname is refused.
 */

import { describe, expect, it } from "vitest";
import { nicknameRefusal } from "./nicknameRefusal.ts";

describe("nicknameRefusal", () => {
  const refusal = (
    askerRoomId: string | null,
    roomId: string,
    changesMade: number,
  ) => nicknameRefusal({ askerRoomId, roomId, changesMade, changesAllowed: 3 });

  it("refuses in order: NO_ROOM, WRONG_ROOM, NO_MORE", () => {
    expect(refusal(null, "1-1", 3)).toBe("NO_ROOM");
    expect(refusal(null, "1-2", 0)).toBe("NO_ROOM");
    expect(refusal("1-1", "1-2", 3)).toBe("WRONG_ROOM");
    expect(refusal("1-1", "1-2", 0)).toBe("WRONG_ROOM");
    expect(refusal("1-1", "1-1", 3)).toBe("NO_MORE");
    expect(refusal("1-1", "1-1", 4)).toBe("NO_MORE");
    expect(refusal("1-1", "1-1", 2)).toBeNull();
  });

  it("allows as many changes as NICKNAME_CHANGES_PER_ROOM says", () => {
    const at = (changesMade: number, changesAllowed: number) =>
      nicknameRefusal({
        askerRoomId: "1-1",
        roomId: "1-1",
        changesMade,
        changesAllowed,
      });
    expect(at(0, 0)).toBe("NO_MORE");
    expect(at(0, 1)).toBeNull();
    expect(at(1, 1)).toBe("NO_MORE");
    expect(at(4, 5)).toBeNull();
  });
});
