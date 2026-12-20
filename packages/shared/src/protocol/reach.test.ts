/**
 * Tests of the reach on the wire: the `reachM` field of a room state.
 */

import { describe, expect, it } from "vitest";
import { roomStateSchema } from "./rooms.ts";

/** A room state of two members, told a reach of 150 m. */
const STATE = {
  reason: "entered",
  you: "m1",
  room: {
    id: "1767225600000-3",
    callSign: "Kilo 7",
    beganAtMs: 1_767_225_605_000,
    members: [
      { memberKey: "m1", nickname: "Quiet Otter", isLive: true },
      { memberKey: "m2", nickname: "Bold Lynx", isLive: true },
    ],
  },
  reachM: 150,
  renames: { left: 3, allowed: 3 },
  arrived: [],
  left: [],
  joined: [],
  mergedFrom: [],
  nearby: null,
  silenced: [],
};

describe("reachM in a room state", () => {
  it.each([
    ["a whole number", 150],
    ["null", null],
  ])("takes %s", (_label, reachM) => {
    expect(roomStateSchema.safeParse({ ...STATE, reachM }).success).toBe(true);
  });

  it.each([
    ["a fraction", 150.5],
    ["a negative number", -50],
    ["zero", 0],
    ["a missing field", undefined],
    ["a string", "150"],
  ])("refuses %s", (_label, reachM) => {
    expect(roomStateSchema.safeParse({ ...STATE, reachM }).success).toBe(false);
  });
});
