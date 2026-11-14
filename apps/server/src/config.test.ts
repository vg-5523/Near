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
      nicknameChangesPerRoom: 3,
      nicknameTries: 20,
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
        NICKNAME_CHANGES_PER_ROOM: "0",
        NICKNAME_TRIES: "1",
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
      nicknameChangesPerRoom: 0,
      nicknameTries: 1,
      groupParameters: {
        minRoomSize: 3,
        linkDistanceM: 75.5,
        reachLimitM: 1_500,
        widenFactor: 1.5,
      },
    });
  });

  it.each([
    [
      "a recalculation interval above the longest a timer takes",
      { SERVER_PORT: "0", RECALC_INTERVAL_MS: "2147483648" },
      ["2147483648", "2147483647"],
    ],
    [
      "a message length above the transport bound",
      { SERVER_PORT: "0", MAX_MESSAGE_LENGTH: "2501" },
      ["2501", "2500"],
    ],
    [
      "a live window shorter than a report interval and a tick",
      { SERVER_PORT: "0", LIVE_WINDOW_MS: "34999" },
      ["34999", "30000", "5000", "35000"],
    ],
    [
      "more nickname changes than a room may send",
      { SERVER_PORT: "0", NICKNAME_CHANGES_PER_ROOM: "101" },
      ["101", "100"],
    ],
    [
      "more nickname tries than a calculation may draw",
      { SERVER_PORT: "0", NICKNAME_TRIES: "1001" },
      ["1001", "1000"],
    ],
    [
      "a live window that a longer tick makes too short",
      {
        SERVER_PORT: "0",
        LIVE_WINDOW_MS: "60000",
        RECALC_INTERVAL_MS: "31000",
      },
      ["60000", "30000", "31000", "61000"],
    ],
  ])("refuses %s, naming both values", (_label, env, values) => {
    expect(() => parseConfig(env)).toThrow(ConfigError);
    try {
      parseConfig(env);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "";
      for (const value of values) {
        expect(message).toContain(value);
      }
    }
  });

  it("takes each setting at the bound it is checked against", () => {
    expect(
      parseConfig({
        SERVER_PORT: "0",
        RECALC_INTERVAL_MS: "2147483647",
        LIVE_WINDOW_MS: "2147513647",
        MAX_MESSAGE_LENGTH: "2500",
        NICKNAME_CHANGES_PER_ROOM: "100",
        NICKNAME_TRIES: "1000",
      }).rooms,
    ).toMatchObject({
      recalcIntervalMs: 2_147_483_647,
      liveWindowMs: 2_147_513_647,
      maxMessageLength: 2_500,
      nicknameChangesPerRoom: 100,
      nicknameTries: 1_000,
    });
    expect(
      parseConfig({ SERVER_PORT: "0", LIVE_WINDOW_MS: "35000" }).rooms
        .liveWindowMs,
    ).toBe(35_000);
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
      "a fractional number of nickname changes",
      { SERVER_PORT: "0", NICKNAME_CHANGES_PER_ROOM: "1.5" },
    ],
    [
      "a negative number of nickname changes",
      { SERVER_PORT: "0", NICKNAME_CHANGES_PER_ROOM: "-1" },
    ],
    ["no nickname tries", { SERVER_PORT: "0", NICKNAME_TRIES: "0" }],
    [
      "a fractional number of nickname tries",
      { SERVER_PORT: "0", NICKNAME_TRIES: "2.5" },
    ],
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
