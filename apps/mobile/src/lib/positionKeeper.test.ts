/**
 * Tests of when the app reports its position (rule 1): on open, on
 * reconnect, on return to the front and on each interval; never two at once;
 * none while the connection is stopped or replaced, and none with no position.
 */

import { describe, expect, it } from "vitest";
import type { Position } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import {
  createPositionKeeper,
  type PositionKeeper,
  type ReportStatus,
} from "./positionKeeper";
import type { PositionChoice } from "./positionSource";
import type { ConnectionState, RequestOutcome } from "./socketClient";

const HERE: Position = { lat: 48.8566, lng: 2.3522 };

const NO_ROOM: RoomState = {
  reason: "reply",
  room: null,
  arrived: [],
  left: [],
  roomsEndedInto: 0,
};

/** A keeper over fakes that record what it did, with replies answered when the test says. */
function harness(
  options: {
    readonly choice?: PositionChoice;
    readonly state?: ConnectionState | null;
  } = {},
) {
  let state: ConnectionState | null =
    options.state === undefined ? "connected" : options.state;
  const asked: ("asking" | "without asking")[] = [];
  const sent: Position[] = [];
  const statuses: ReportStatus["kind"][] = [];
  const replied: number[] = [];
  const answers: ((outcome: RequestOutcome<"position:report">) => void)[] = [];
  let tickTask: (() => void) | null = null;
  let cancelled = false;
  let tickets = 0;
  const choice: PositionChoice = options.choice ?? {
    kind: "position",
    position: HERE,
    source: "address",
    isMadeUp: true,
  };

  const keeper: PositionKeeper = createPositionKeeper({
    chooseAsking: () => {
      asked.push("asking");
      return Promise.resolve(choice);
    },
    chooseWithoutAsking: () => {
      asked.push("without asking");
      return Promise.resolve(choice);
    },
    send: (position) => {
      sent.push(position);
      return new Promise((resolve) => {
        answers.push(resolve);
      });
    },
    connectionState: () => state,
    requestSent: () => tickets++,
    replied: (ticket) => {
      replied.push(ticket);
    },
    every: (_intervalMs, task) => {
      tickTask = task;
      return () => {
        cancelled = true;
      };
    },
    intervalMs: 30_000,
    onStatus: (status) => {
      statuses.push(status.kind);
    },
    onFailure: () => undefined,
  });

  return {
    keeper,
    asked,
    sent,
    statuses,
    replied,
    setState(next: ConnectionState | null) {
      state = next;
      keeper.connectionChanged();
    },
    /** Answers the oldest report still waiting. */
    async answer(): Promise<void> {
      answers.shift()?.({
        isDelivered: true,
        reply: { ok: true, data: NO_ROOM },
      });
      await settle();
    },
    tick() {
      tickTask?.();
    },
    isCancelled: () => cancelled,
  };
}

/** Lets every promise already resolved run its continuations. */
async function settle(): Promise<void> {
  for (let i = 0; i < 5; i++) {
    await Promise.resolve();
  }
}

describe("createPositionKeeper", () => {
  it("reports once on open, asking, and hands on the reply", async () => {
    const h = harness();
    h.keeper.open();
    await settle();
    expect(h.asked).toEqual(["asking"]);
    expect(h.sent).toEqual([HERE]);
    await h.answer();
    expect(h.replied).toEqual([0]);
    expect(h.statuses).toEqual(["reported"]);
  });

  it("drops a trigger while a report is in flight", async () => {
    const h = harness();
    h.keeper.open();
    await settle();
    h.keeper.returnedToFront();
    h.tick();
    await settle();
    expect(h.sent).toHaveLength(1);
    await h.answer();
    h.keeper.returnedToFront();
    await settle();
    expect(h.sent).toHaveLength(2);
  });

  it("reports without asking on reconnect, on return to the front and on each interval", async () => {
    const h = harness();
    h.keeper.open();
    await settle();
    await h.answer();

    h.setState("reconnecting");
    await settle();
    expect(h.sent).toHaveLength(1);
    h.setState("connected");
    await settle();
    expect(h.sent).toHaveLength(2);
    await h.answer();

    h.keeper.returnedToFront();
    await settle();
    expect(h.sent).toHaveLength(3);
    await h.answer();

    h.tick();
    await settle();
    expect(h.sent).toHaveLength(4);
    await h.answer();
    expect(h.asked).toEqual([
      "asking",
      "without asking",
      "without asking",
      "without asking",
    ]);
  });

  it.each(["replaced", "stopped"] as const)(
    "attempts no report while the connection is %s, and says so",
    async (state) => {
      const h = harness({ state });
      h.keeper.open();
      h.keeper.returnedToFront();
      h.tick();
      await settle();
      expect(h.asked).toEqual([]);
      expect(h.sent).toEqual([]);
      expect(h.statuses.at(-1)).toBe("stopped");
    },
  );

  it("stops reporting when the connection is replaced", async () => {
    const h = harness();
    h.keeper.open();
    await settle();
    await h.answer();
    h.setState("replaced");
    h.tick();
    h.keeper.returnedToFront();
    await settle();
    expect(h.sent).toHaveLength(1);
    expect(h.statuses).toEqual(["reported", "stopped", "stopped", "stopped"]);
  });

  it("sends nothing with no position, and says why", async () => {
    const h = harness({ choice: { kind: "permissionRefused" } });
    h.keeper.open();
    await settle();
    h.tick();
    await settle();
    expect(h.asked).toEqual(["asking", "without asking"]);
    expect(h.sent).toEqual([]);
    expect(h.statuses).toEqual(["permissionRefused", "permissionRefused"]);
  });

  it("says there is no server when the app has none", async () => {
    const h = harness({ state: null });
    h.keeper.open();
    await settle();
    expect(h.sent).toEqual([]);
    expect(h.statuses).toEqual(["notConfigured"]);
  });

  it("hands on no reply and no status once closed, and stops the interval", async () => {
    const h = harness();
    h.keeper.open();
    await settle();
    h.keeper.close();
    await h.answer();
    expect(h.replied).toEqual([]);
    expect(h.statuses).toEqual([]);
    expect(h.isCancelled()).toBe(true);
    h.keeper.returnedToFront();
    await settle();
    expect(h.sent).toHaveLength(1);
  });
});
