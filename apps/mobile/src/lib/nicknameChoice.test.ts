/**
 * Tests of whether the reader may ask for another nickname, and what each
 * answer becomes.
 */

import { describe, expect, it } from "vitest";
import {
  NO_REQUEST,
  afterAnother,
  anotherResult,
  canAskAnother,
} from "./nicknameChoice";

describe("canAskAnother", () => {
  const base = {
    roomId: "1-7",
    connectionState: "connected" as const,
    state: NO_REQUEST,
  };

  it("may ask in a room over a usable connection", () => {
    expect(canAskAnother(base)).toBe(true);
    expect(canAskAnother({ ...base, connectionState: "reconnecting" })).toBe(
      true,
    );
    expect(canAskAnother({ ...base, connectionState: "offline" })).toBe(true);
  });

  it.each([
    ["with no room", { roomId: null }],
    ["with no server", { connectionState: null }],
    [
      "when the connection is replaced",
      { connectionState: "replaced" as const },
    ],
    ["when the connection is stopped", { connectionState: "stopped" as const }],
    [
      "while a request is on its way",
      { state: { isAsking: true, noMoreRoomId: null } },
    ],
    [
      "after NO_MORE for this room",
      { state: { isAsking: false, noMoreRoomId: "1-7" } },
    ],
  ])("may not ask %s", (_label, change) => {
    expect(canAskAnother({ ...base, ...change })).toBe(false);
  });

  it("may ask again in another room after NO_MORE in one", () => {
    expect(
      canAskAnother({
        ...base,
        roomId: "1-8",
        state: { isAsking: false, noMoreRoomId: "1-7" },
      }),
    ).toBe(true);
  });
});

describe("anotherResult", () => {
  it("is changed when the server gave another", () => {
    expect(
      anotherResult({ isDelivered: true, reply: { ok: true, data: {} } }),
    ).toBe("changed");
  });

  it("is the code when refused", () => {
    for (const code of [
      "NO_ROOM",
      "WRONG_ROOM",
      "NO_MORE",
      "INVALID_PAYLOAD",
      "INTERNAL",
      "UNKNOWN_REQUEST",
    ] as const) {
      expect(
        anotherResult({ isDelivered: true, reply: { ok: false, code } }),
      ).toBe(code);
    }
  });

  it("is not delivered when no answer came in time", () => {
    expect(anotherResult({ isDelivered: false })).toBe("notDelivered");
  });
});

describe("afterAnother", () => {
  const asking = { isAsking: true, noMoreRoomId: null };

  it("ends the request whatever its result, and keeps no room as used up but on NO_MORE", () => {
    for (const result of [
      "changed",
      "notDelivered",
      "NO_ROOM",
      "WRONG_ROOM",
      "INTERNAL",
    ] as const) {
      expect(afterAnother(asking, "1-7", result)).toEqual(NO_REQUEST);
    }
  });

  it("keeps the room NO_MORE was answered for", () => {
    expect(afterAnother(asking, "1-7", "NO_MORE")).toEqual({
      isAsking: false,
      noMoreRoomId: "1-7",
    });
  });

  it("keeps an earlier NO_MORE through a later result for another room", () => {
    expect(
      afterAnother({ isAsking: true, noMoreRoomId: "1-7" }, "1-8", "changed"),
    ).toEqual({ isAsking: false, noMoreRoomId: "1-7" });
  });
});
