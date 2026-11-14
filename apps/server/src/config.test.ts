/**
 * Tests of reading the server's settings from the environment.
 */

import { describe, expect, it } from "vitest";
import { ConfigError, STARTING_ROOM_CONFIG, parseConfig } from "./config.ts";

describe("parseConfig", () => {
  it("reads the port, the slot and the log level", () => {
    expect(
      parseConfig({ SERVER_PORT: "3101", DEV_SLOT: "1", LOG_LEVEL: "debug" }),
    ).toEqual({
      port: 3101,
      slot: 1,
      logLevel: "debug",
      rooms: STARTING_ROOM_CONFIG,
    });
  });

  it("allows port 0 and leaves the slot null and the level info when unset", () => {
    expect(parseConfig({ SERVER_PORT: "0" })).toEqual({
      port: 0,
      slot: null,
      logLevel: "info",
      rooms: STARTING_ROOM_CONFIG,
    });
  });

  it("starts the room settings at the specs' starting values", () => {
    expect(STARTING_ROOM_CONFIG).toEqual({
      recalcIntervalMs: 5_000,
      maxMessageLength: 500,
      activeWindowMs: 1_800_000,
      liveWindowMs: 60_000,
      roomHoldMs: 60_000,
      groupParameters: {
        minRoomSize: 2,
        linkDistanceM: 50,
        reachLimitM: 1_000,
        widenFactor: 2,
      },
    });
  });

  it("reads every room setting from the environment", () => {
    expect(
      parseConfig({
        SERVER_PORT: "0",
        RECALC_INTERVAL_MS: "1000",
        ROOM_HOLD_MS: "30000",
        LIVE_WINDOW_MS: "45000",
        ACTIVE_WINDOW_MS: "600000",
        MAX_MESSAGE_LENGTH: "280",
        MIN_ROOM_SIZE: "3",
        LINK_DISTANCE_M: "75.5",
        REACH_LIMIT_M: "1500",
        WIDEN_FACTOR: "1.5",
      }).rooms,
    ).toEqual({
      recalcIntervalMs: 1_000,
      roomHoldMs: 30_000,
      liveWindowMs: 45_000,
      activeWindowMs: 600_000,
      maxMessageLength: 280,
      groupParameters: {
        minRoomSize: 3,
        linkDistanceM: 75.5,
        reachLimitM: 1_500,
        widenFactor: 1.5,
      },
    });
  });

  it.each([
    ["a missing port", {}],
    ["an empty port", { SERVER_PORT: "" }],
    ["a port with a sign", { SERVER_PORT: "-1" }],
    ["a fractional port", { SERVER_PORT: "3101.5" }],
    ["a port above 65535", { SERVER_PORT: "65536" }],
    ["port 8780", { SERVER_PORT: "8780" }],
    ["a slot that is not a number", { SERVER_PORT: "3101", DEV_SLOT: "one" }],
    ["an unknown log level", { SERVER_PORT: "3101", LOG_LEVEL: "loud" }],
    [
      "a recalculation interval of 0",
      { SERVER_PORT: "0", RECALC_INTERVAL_MS: "0" },
    ],
    [
      "a fractional recalculation interval",
      { SERVER_PORT: "0", RECALC_INTERVAL_MS: "2.5" },
    ],
    ["a message length of 0", { SERVER_PORT: "0", MAX_MESSAGE_LENGTH: "0" }],
    [
      "a live window that is not a number",
      { SERVER_PORT: "0", LIVE_WINDOW_MS: "soon" },
    ],
    ["a live window of 0", { SERVER_PORT: "0", LIVE_WINDOW_MS: "0" }],
    ["an active window of 0", { SERVER_PORT: "0", ACTIVE_WINDOW_MS: "0" }],
    ["a negative hold", { SERVER_PORT: "0", ROOM_HOLD_MS: "-1" }],
    ["a minimum room size of 1", { SERVER_PORT: "0", MIN_ROOM_SIZE: "1" }],
    ["a widen factor of 1", { SERVER_PORT: "0", WIDEN_FACTOR: "1" }],
    [
      "a reach limit below the link distance",
      { SERVER_PORT: "0", REACH_LIMIT_M: "10" },
    ],
  ])("refuses %s", (_label, env) => {
    expect(() => parseConfig(env)).toThrow(ConfigError);
  });
});
