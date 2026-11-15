/**
 * Tests of whether the reader may ask for another nickname, where each answer
 * is filed, and what is shown in which stay.
 */

import { describe, expect, it } from "vitest";
import {
  FIRST_STAY,
  NO_REQUEST,
  afterAnother,
  anotherResult,
  canAskAnother,
  followRoom,
  isAskingIn,
  resultTone,
  shownResult,
  startAsking,
  type AnotherResult,
  type Stay,
} from "./nicknameChoice";

/** The stays of entering room A, leaving for B, and coming back to A. */
const IN_A = followRoom(FIRST_STAY, "1-7");
const IN_B = followRoom(IN_A, "1-8");
const BACK_IN_A = followRoom(IN_B, "1-7");

/** The state after one request sent in `stay` ended with `result`. */
function answered(stay: Stay, result: AnotherResult) {
  return afterAnother(startAsking(NO_REQUEST, stay), stay, result);
}

describe("followRoom", () => {
  it("keeps the stay while the room id is unchanged, and starts a new one when it changes, coming back included", () => {
    expect(followRoom(IN_A, "1-7")).toBe(IN_A);
    expect(IN_A).toEqual({ roomId: "1-7", number: 1 });
    expect(BACK_IN_A.roomId).toBe("1-7");
    expect(BACK_IN_A.number).not.toBe(IN_A.number);
    expect(followRoom(IN_A, null)).toEqual({ roomId: null, number: 2 });
  });
});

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
      "while a request is on its way, whatever room it was sent in",
      { roomId: "1-8", state: startAsking(NO_REQUEST, IN_A) },
    ],
    ["after NO_MORE for this room", { state: answered(IN_A, "NO_MORE") }],
  ])("may not ask %s", (_label, change) => {
    expect(canAskAnother({ ...base, ...change })).toBe(false);
  });

  it("keeps every room NO_MORE was answered for: A, then B, then back to A is still no", () => {
    const afterA = answered(IN_A, "NO_MORE");
    expect(canAskAnother({ ...base, roomId: "1-8", state: afterA })).toBe(true);
    const afterB = afterAnother(startAsking(afterA, IN_B), IN_B, "NO_MORE");
    expect(canAskAnother({ ...base, roomId: "1-7", state: afterB })).toBe(
      false,
    );
    expect(canAskAnother({ ...base, roomId: "1-8", state: afterB })).toBe(
      false,
    );
    expect(canAskAnother({ ...base, roomId: "1-9", state: afterB })).toBe(true);
  });

  it("may ask again once an answer other than NO_MORE has come", () => {
    for (const result of ["changed", "notDelivered", "INTERNAL"] as const) {
      expect(canAskAnother({ ...base, state: answered(IN_A, result) })).toBe(
        true,
      );
    }
  });
});

describe("startAsking", () => {
  it("marks a request as on its way, in the stay it is sent in", () => {
    expect(startAsking(NO_REQUEST, IN_A).asking).toBe(IN_A);
  });
});

describe("isAskingIn", () => {
  it("is on in the stay a request was sent in, until its answer", () => {
    const asking = startAsking(NO_REQUEST, IN_A);
    expect(isAskingIn(NO_REQUEST, IN_A)).toBe(false);
    expect(isAskingIn(asking, IN_A)).toBe(true);
    expect(isAskingIn(afterAnother(asking, IN_A, "NO_MORE"), IN_A)).toBe(false);
  });

  it("is off in another stay, back in the same room included, while the control stays off", () => {
    const asking = startAsking(NO_REQUEST, IN_A);
    expect(isAskingIn(asking, IN_B)).toBe(false);
    expect(isAskingIn(asking, BACK_IN_A)).toBe(false);
    expect(
      canAskAnother({
        roomId: "1-8",
        connectionState: "connected",
        state: asking,
      }),
    ).toBe(false);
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
  it("ends the request and files the answer under the room it was sent for, not the room held now", () => {
    // Sent in A; the reader is in B when NO_MORE comes.
    const state = afterAnother(startAsking(NO_REQUEST, IN_A), IN_A, "NO_MORE");
    expect(state.asking).toBeNull();
    expect([...state.noMoreRoomIds]).toEqual(["1-7"]);
    expect(shownResult(state, IN_B)).toBeNull();
    expect(shownResult(state, BACK_IN_A)).toBe("NO_MORE");
  });
});

describe("shownResult", () => {
  it("shows nothing after changed: the room state shows the new nickname", () => {
    expect(shownResult(answered(IN_A, "changed"), IN_A)).toBeNull();
  });

  it.each(["notDelivered", "WRONG_ROOM", "NO_ROOM", "INTERNAL"] as const)(
    "shows %s in the stay it was made in, and not after leaving and coming back",
    (result) => {
      const state = answered(IN_A, result);
      expect(shownResult(state, IN_A)).toBe(result);
      expect(shownResult(state, IN_B)).toBeNull();
      expect(shownResult(state, BACK_IN_A)).toBeNull();
    },
  );

  it("shows NO_MORE in every stay in that room, and in no other room", () => {
    const state = answered(IN_A, "NO_MORE");
    expect(shownResult(state, IN_A)).toBe("NO_MORE");
    expect(shownResult(state, BACK_IN_A)).toBe("NO_MORE");
    expect(shownResult(state, IN_B)).toBeNull();
  });

  it("shows nothing before any answer, or with no room", () => {
    expect(shownResult(NO_REQUEST, IN_A)).toBeNull();
    expect(shownResult(NO_REQUEST, FIRST_STAY)).toBeNull();
  });
});

describe("resultTone", () => {
  it("reads not delivered as a warning, since it may have worked, and every refusal as a refusal", () => {
    expect(resultTone("notDelivered")).toBe("warning");
    for (const code of [
      "NO_ROOM",
      "WRONG_ROOM",
      "NO_MORE",
      "INVALID_PAYLOAD",
      "INTERNAL",
      "UNKNOWN_REQUEST",
    ] as const) {
      expect(resultTone(code)).toBe("refusal");
    }
  });
});
