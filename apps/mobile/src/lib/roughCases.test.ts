/**
 * Spec 008's cases 6, 7 and 8 on the phone (`docs/specs/008-rough-positions.md`):
 * the real position keeper choosing through the real position source, with a
 * fake device whose readings each test scripts, a fake interval the test
 * ticks, and a fake send that records every position that leaves the phone.
 *
 * What the server does with a person who sends nothing (away after a minute,
 * out after 30 minutes, a hold that never starts) is spec 002's, unchanged
 * here; these tests hold that a rough reading sends nothing for it to act on.
 */

import { describe, expect, it } from "vitest";
import type { Position } from "@proximity/shared";
import { roomStateOf, type RoomState } from "@proximity/shared/protocol";
import { roomSummary } from "./chatSummary";
import { createPositionKeeper, type ReportStatus } from "./positionKeeper";
import {
  choosePosition,
  choosePositionWithoutAsking,
  type DeviceSource,
} from "./positionSource";

/** The spec's `MAX_POSITION_ERROR`. */
const LIMIT_M = 500;

/** The app's report interval, as spec 002 sets it. */
const INTERVAL_MS = 30_000;

const NO_ROOM: RoomState = roomStateOf({
  reason: "reply",
  you: "m1",
  room: null,
  reachM: null,
});

interface Reading {
  readonly position: Position;
  readonly accuracyM: number | null;
}

/** One phone: a keeper over the real source, a device answering `readings` in turn (the last repeated), and what it sent. */
function phone(readings: readonly Reading[]) {
  let next = 0;
  const fix = () => {
    const reading = readings[Math.min(next, readings.length - 1)] ?? null;
    next += 1;
    return Promise.resolve(reading);
  };
  const granted = Promise.resolve({
    isGranted: true,
    precision: "precise" as const,
  });
  const device: DeviceSource = {
    hasPermission: () => granted,
    requestPermission: () => granted,
    wouldAsk: () => Promise.resolve(false),
    readFix: fix,
    readFixWithoutDialog: fix,
  };
  const sources = {
    address: null,
    saved: null,
    device,
    maxPositionErrorM: LIMIT_M,
  };
  const sent: Position[] = [];
  const statuses: ReportStatus[] = [];
  let tickTask: () => void = () => undefined;
  const keeper = createPositionKeeper({
    chooseAsking: () => choosePosition(sources),
    chooseWithoutAsking: () => choosePositionWithoutAsking(sources),
    send: (position) => {
      sent.push(position);
      return Promise.resolve({
        isDelivered: true,
        reply: { ok: true, data: NO_ROOM },
      });
    },
    connectionState: () => "connected",
    requestSent: () => 0,
    replied: () => undefined,
    every: (_intervalMs, task) => {
      tickTask = task;
      return () => undefined;
    },
    intervalMs: INTERVAL_MS,
    onStatus: (status) => {
      statuses.push(status);
    },
    onFailure: () => undefined,
  });
  return {
    keeper,
    sent,
    statuses,
    /** Runs `count` report intervals, each to its end. */
    async tick(count: number) {
      for (let i = 0; i < count; i++) {
        tickTask();
        await settle();
      }
    },
  };
}

async function settle(): Promise<void> {
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

const CROWD: Position = { lat: 48.8566, lng: 2.3522 };
/** About 400 m north of the crowd. */
const NORTH_400_M: Position = { lat: 48.8602, lng: 2.3522 };
/** About 20 m from the crowd. */
const NEAR_20_M: Position = { lat: 48.85678, lng: 2.3522 };

describe("spec 008, rough readings over time", () => {
  it("spec 008 case 6: every reading rougher than 500 m, with the app open, sends nothing for 31 minutes, and the room is then not known rather than empty", async () => {
    const ben = phone([{ position: CROWD, accuracyM: 800 }]);
    ben.keeper.open();
    await settle();
    // 31 minutes of intervals, with returns to the front between them.
    for (let minute = 0; minute < 31; minute++) {
      await ben.tick(2);
      ben.keeper.returnedToFront();
      await settle();
    }
    expect(ben.sent).toEqual([]);
    expect(new Set(ben.statuses.map((status) => status.kind))).toEqual(
      new Set(["tooRough"]),
    );
    // The server then pushes that Ben has no room.
    const last = ben.statuses.at(-1);
    expect(last).toBeDefined();
    if (last !== undefined) {
      expect(
        roomSummary({
          roomState: { room: null },
          status: last,
          isStopped: false,
        }),
      ).toEqual({ kind: "sentence", code: "chat.unknownRoom" });
    }
  });

  it("spec 008 case 7: twenty members each with a reading rougher than 500 m, 400 m from the crowd, send nothing", async () => {
    const members = Array.from({ length: 20 }, () =>
      phone([{ position: NORTH_400_M, accuracyM: 900 }]),
    );
    for (const member of members) {
      member.keeper.open();
    }
    await settle();
    for (const member of members) {
      await member.tick(1);
    }
    expect(members.flatMap((member) => member.sent)).toEqual([]);
    for (const member of members) {
      expect(member.statuses.map((status) => status.kind)).toEqual([
        "tooRough",
        "tooRough",
      ]);
    }
  });

  it("spec 008 case 8: after a reading 20 m from her room, two minutes of rough readings toward another room send nothing, so her last sent position stays with her room", async () => {
    const dee = phone([
      { position: NEAR_20_M, accuracyM: 25 },
      { position: NORTH_400_M, accuracyM: 700 },
    ]);
    dee.keeper.open();
    await settle();
    // Two minutes of intervals.
    await dee.tick(4);
    expect(dee.sent).toEqual([NEAR_20_M]);
    expect(dee.statuses.map((status) => status.kind)).toEqual([
      "reported",
      "tooRough",
      "tooRough",
      "tooRough",
      "tooRough",
    ]);
  });
});
