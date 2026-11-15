/**
 * Tests of what the chat screen says about the report and the room, for
 * every report status, with no room state, a room state with no room, and a
 * room.
 */

import { describe, expect, it } from "vitest";
import { say } from "../wording";
import { reportSentence, roomSummary } from "./chatSummary";
import type { ReportStatus } from "./positionKeeper";

const STATUSES: readonly ReportStatus[] = [
  { kind: "starting" },
  { kind: "reported" },
  { kind: "permissionRefused" },
  { kind: "unavailable" },
  { kind: "tooRough" },
  { kind: "needsPrecise" },
  { kind: "notDelivered" },
  { kind: "refused", code: "INVALID_PAYLOAD" },
  { kind: "notConfigured" },
  { kind: "stopped" },
];

const ROOM = { id: "r1" };

describe("roomSummary", () => {
  it("says what stands for the room, for every status and room state", () => {
    const table = STATUSES.map((status) => [
      status.kind,
      roomSummary({ roomState: null, status, isStopped: false }),
      roomSummary({ roomState: { room: null }, status, isStopped: false }),
      roomSummary({ roomState: { room: ROOM }, status, isStopped: false }),
    ]);
    const waiting = { kind: "sentence", code: "chat.waiting" };
    const unknown = { kind: "sentence", code: "chat.unknownRoom" };
    const noRoom = { kind: "sentence", code: "chat.noRoom" };
    const room = { kind: "room", room: ROOM };
    expect(table).toEqual([
      ["starting", waiting, noRoom, room],
      ["reported", waiting, noRoom, room],
      ["permissionRefused", unknown, noRoom, room],
      ["unavailable", unknown, noRoom, room],
      ["tooRough", unknown, unknown, room],
      ["needsPrecise", unknown, unknown, room],
      ["notDelivered", waiting, noRoom, room],
      ["refused", unknown, noRoom, room],
      ["notConfigured", unknown, noRoom, room],
      ["stopped", unknown, noRoom, room],
    ]);
  });

  it("spec 008 case 6, must not happen: a reader whose reading is too rough, with no room, is not told that nobody is near", () => {
    for (const status of [
      { kind: "tooRough" },
      { kind: "needsPrecise" },
    ] as const) {
      const summary = roomSummary({
        roomState: { room: null },
        status,
        isStopped: false,
      });
      expect(summary).toEqual({ kind: "sentence", code: "chat.unknownRoom" });
      if (summary.kind === "sentence") {
        expect(say(summary.code)).not.toBe(say("chat.noRoom"));
      }
    }
  });

  it("says the room is not known with no room state once the connection is stopped", () => {
    for (const status of STATUSES) {
      expect(roomSummary({ roomState: null, status, isStopped: true })).toEqual(
        { kind: "sentence", code: "chat.unknownRoom" },
      );
    }
  });
});

describe("reportSentence", () => {
  it("gives each status its own sentence, and none when it went well or the connection says why", () => {
    expect(
      STATUSES.map((status) => [status.kind, reportSentence(status)]),
    ).toEqual([
      ["starting", "report.starting"],
      ["reported", null],
      ["permissionRefused", "report.permissionRefused"],
      ["unavailable", "report.unavailable"],
      ["tooRough", "report.tooRough"],
      ["needsPrecise", "report.needsPrecise"],
      ["notDelivered", "report.notDelivered"],
      ["refused", "report.refused"],
      ["notConfigured", "report.notConfigured"],
      ["stopped", null],
    ]);
  });

  it("spec 008 rules 4 and 5: the rough sentences are their own, not those of a refused permission or of no position found", () => {
    const rough = say("report.tooRough");
    const precise = say("report.needsPrecise");
    for (const other of [
      say("report.permissionRefused"),
      say("report.unavailable"),
    ]) {
      expect(rough).not.toBe(other);
      expect(precise).not.toBe(other);
    }
    expect(rough).toMatch(/too rough/u);
    expect(precise).toMatch(/precise location/u);
  });
});
