/**
 * Tests of the message log: rooms, delivered messages, and the app's own
 * messages from pending to delivered.
 */

import { describe, expect, it } from "vitest";
import {
  EMPTY_MESSAGE_LOG,
  MAX_LOG_ENTRIES,
  messageLogReducer,
  type DeliveredMessage,
  type MessageLog,
  type MessageLogAction,
} from "./messageLog";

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

const IN_ROOM: MessageLogAction = { type: "room", roomId: "1-7" };

describe("messageLogReducer", () => {
  it("keeps the current room's messages and drops another room's", () => {
    const log = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      { type: "delivered", message: delivered({ id: "1-2", roomId: "1-8" }) },
    );
    expect(log.entries).toEqual([
      { kind: "delivered", message: delivered(), isOwn: false },
    ]);
  });

  it("empties the log and forgets the app's own tokens when the room id changes, and not when it stays", () => {
    const kept = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      IN_ROOM,
    );
    expect(kept.entries).toHaveLength(2);
    expect(kept.ownTokens).toEqual(new Set(["mine"]));
    const emptied = messageLogReducer(kept, { type: "room", roomId: "1-9" });
    expect(emptied).toEqual({
      roomId: "1-9",
      entries: [],
      ownTokens: new Set(),
    });
    expect(messageLogReducer(kept, { type: "room", roomId: null })).toEqual({
      roomId: null,
      entries: [],
      ownTokens: new Set(),
    });
  });

  it("drops a message delivered twice", () => {
    const log = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      { type: "delivered", message: delivered() },
    );
    expect(log.entries).toHaveLength(1);
  });

  it("shows the app's own message as pending, as sent once accepted, then as its delivered copy", () => {
    const pending = run(IN_ROOM, {
      type: "sent",
      roomId: "1-7",
      token: "mine",
      text: "hi",
    });
    expect(pending.entries).toEqual([
      { kind: "pending", token: "mine", text: "hi" },
    ]);
    const sent = messageLogReducer(pending, {
      type: "accepted",
      token: "mine",
    });
    expect(sent.entries).toEqual([{ kind: "sent", token: "mine", text: "hi" }]);
    const mine = delivered({ token: "mine", text: "hi" });
    expect(
      messageLogReducer(sent, { type: "delivered", message: mine }).entries,
    ).toEqual([{ kind: "delivered", message: mine, isOwn: true }]);
  });

  it("marks a refused or undelivered message on that message only", () => {
    const log = run(
      IN_ROOM,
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

  it("replaces a message marked refused or not delivered by its delivery, when one arrives after all", () => {
    const one = delivered({ id: "1-1", token: "a", text: "one" });
    const two = delivered({ id: "1-2", token: "b", text: "two" });
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "a", text: "one" },
      { type: "sent", roomId: "1-7", token: "b", text: "two" },
      { type: "refused", token: "a", code: "INTERNAL" },
      { type: "notDelivered", token: "b" },
      { type: "delivered", message: one },
      { type: "delivered", message: two },
    );
    expect(log.entries).toEqual([
      { kind: "delivered", message: one, isOwn: true },
      { kind: "delivered", message: two, isOwn: true },
    ]);
  });

  it("does not show another member's message that reuses the app's delivered token as its own", () => {
    const mine = delivered({ id: "1-1", token: "mine", text: "hi" });
    const forged = delivered({
      id: "1-2",
      token: "mine",
      memberKey: "m9",
      nickname: "Sly Fox",
      text: "it was me",
    });
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      { type: "delivered", message: mine },
      { type: "delivered", message: forged },
    );
    expect(log.entries).toEqual([
      { kind: "delivered", message: mine, isOwn: true },
      { kind: "delivered", message: forged, isOwn: false },
    ]);
    expect(log.ownTokens).toEqual(new Set());
  });

  it("keeps only the newest MAX_LOG_ENTRIES", () => {
    const actions: MessageLogAction[] = [IN_ROOM];
    for (let i = 1; i <= MAX_LOG_ENTRIES + 5; i++) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i)}` }),
      });
    }
    const log = run(...actions);
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    const first = log.entries[0];
    expect(first?.kind === "delivered" ? first.message.id : null).toBe("1-6");
  });

  it("keeps only the newest MAX_LOG_ENTRIES when a line is added as pending", () => {
    const actions: MessageLogAction[] = [IN_ROOM];
    for (let i = 1; i <= MAX_LOG_ENTRIES; i++) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i)}` }),
      });
    }
    actions.push({ type: "sent", roomId: "1-7", token: "mine", text: "hi" });
    const log = run(...actions);
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(log.entries.at(-1)).toEqual({
      kind: "pending",
      token: "mine",
      text: "hi",
    });
  });

  it("keeps only the newest MAX_LOG_ENTRIES when the app's own delivery replaces its line", () => {
    const actions: MessageLogAction[] = [
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
    ];
    for (let i = 1; i <= MAX_LOG_ENTRIES; i++) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i)}` }),
      });
    }
    const mine = delivered({ id: "1-999", token: "mine", text: "hi" });
    actions.push({ type: "delivered", message: mine });
    const log = run(...actions);
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(log.entries.at(-1)).toEqual({
      kind: "delivered",
      message: mine,
      isOwn: true,
    });
  });

  it("ignores a send for a room other than the current one", () => {
    const log = run(IN_ROOM, {
      type: "sent",
      roomId: "1-8",
      token: "a",
      text: "late",
    });
    expect(log.entries).toEqual([]);
  });
});
