/**
 * Tests of the chat screen's plain logic: the nickname, the message log, and
 * dropping a reply that is older than a pushed room state.
 */

import { describe, expect, it } from "vitest";
import { nicknameSchema } from "@proximity/shared/protocol";
import {
  EMPTY_MESSAGE_LOG,
  messageLogReducer,
  type DeliveredMessage,
  type MessageLog,
  type MessageLogAction,
} from "./messageLog";
import { makeNickname, storedOrNewNickname } from "./nickname";
import type { FillRandom } from "./randomString";
import { createReplyOrder } from "./replyOrder";

function bytes(...values: number[]): FillRandom {
  return (out) => {
    out.set(values.slice(0, out.length));
  };
}

describe("makeNickname", () => {
  it("makes two words, each picked by a byte's low 5 bits", () => {
    expect(makeNickname(bytes(0, 0))).toBe("Amber Badger");
    expect(makeNickname(bytes(31, 31))).toBe("Zesty Wren");
    expect(makeNickname(bytes(32 + 24, 19))).toBe("Quiet Otter");
  });

  it("always makes a nickname the protocol accepts", () => {
    for (let first = 0; first < 32; first++) {
      for (let second = 0; second < 32; second++) {
        const nickname = makeNickname(bytes(first, second));
        expect(nicknameSchema.safeParse(nickname).success).toBe(true);
      }
    }
  });
});

describe("storedOrNewNickname", () => {
  it("keeps a valid stored nickname, and replaces a missing or invalid one", () => {
    expect(storedOrNewNickname("Kind Owl", bytes(0, 0))).toEqual({
      nickname: "Kind Owl",
      isNew: false,
    });
    expect(storedOrNewNickname(null, bytes(0, 0))).toEqual({
      nickname: "Amber Badger",
      isNew: true,
    });
    expect(storedOrNewNickname("", bytes(0, 0)).isNew).toBe(true);
    expect(storedOrNewNickname("x".repeat(41), bytes(0, 0)).isNew).toBe(true);
  });
});

function delivered(
  overrides: Partial<DeliveredMessage> = {},
): DeliveredMessage {
  return {
    id: "1-1",
    sentAtMs: 5,
    roomId: "1-7",
    memberKey: "m2",
    nickname: "Kind Owl",
    text: "hello",
    token: "theirToken",
    ...overrides,
  };
}

function run(...actions: MessageLogAction[]): MessageLog {
  return actions.reduce(messageLogReducer, EMPTY_MESSAGE_LOG);
}

describe("messageLogReducer", () => {
  it("keeps the current room's messages and drops another room's", () => {
    const log = run(
      { type: "room", roomId: "1-7" },
      { type: "delivered", message: delivered() },
      { type: "delivered", message: delivered({ id: "1-2", roomId: "1-8" }) },
    );
    expect(log.entries).toEqual([
      { kind: "delivered", message: delivered(), isOwn: false },
    ]);
  });

  it("empties the log when the room id changes, and not when it stays", () => {
    const kept = run(
      { type: "room", roomId: "1-7" },
      { type: "delivered", message: delivered() },
      { type: "room", roomId: "1-7" },
    );
    expect(kept.entries).toHaveLength(1);
    const emptied = messageLogReducer(kept, { type: "room", roomId: "1-9" });
    expect(emptied).toEqual({
      roomId: "1-9",
      entries: [],
      ownTokens: new Set(),
    });
    expect(
      messageLogReducer(kept, { type: "room", roomId: null }).entries,
    ).toEqual([]);
  });

  it("drops a message delivered twice", () => {
    const log = run(
      { type: "room", roomId: "1-7" },
      { type: "delivered", message: delivered() },
      { type: "delivered", message: delivered() },
    );
    expect(log.entries).toHaveLength(1);
  });

  it("shows the app's own message as pending, then replaces it by its delivered copy", () => {
    const pending = run(
      { type: "room", roomId: "1-7" },
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
    );
    expect(pending.entries).toEqual([
      { kind: "pending", token: "mine", text: "hi" },
    ]);
    const mine = delivered({ token: "mine", text: "hi" });
    expect(
      messageLogReducer(pending, { type: "delivered", message: mine }).entries,
    ).toEqual([{ kind: "delivered", message: mine, isOwn: true }]);
  });

  it("marks a refused or undelivered message on that message only", () => {
    const log = run(
      { type: "room", roomId: "1-7" },
      { type: "sent", roomId: "1-7", token: "a", text: "one" },
      { type: "sent", roomId: "1-7", token: "b", text: "two" },
      { type: "sent", roomId: "1-7", token: "c", text: "three" },
      { type: "refused", token: "a", code: "TOO_LONG" },
      { type: "notDelivered", token: "b" },
    );
    expect(log.entries).toEqual([
      { kind: "refused", token: "a", text: "one", code: "TOO_LONG" },
      { kind: "notDelivered", token: "b", text: "two" },
      { kind: "pending", token: "c", text: "three" },
    ]);
  });

  it("ignores a send for a room other than the current one", () => {
    const log = run(
      { type: "room", roomId: "1-7" },
      { type: "sent", roomId: "1-8", token: "a", text: "late" },
    );
    expect(log.entries).toEqual([]);
  });
});

describe("createReplyOrder", () => {
  it("takes a reply only when no room state arrived since its request went out", () => {
    const order = createReplyOrder();
    const first = order.requestSent();
    expect(order.isReplyCurrent(first)).toBe(true);
    order.eventArrived();
    expect(order.isReplyCurrent(first)).toBe(false);
    const second = order.requestSent();
    expect(order.isReplyCurrent(second)).toBe(true);
  });
});
