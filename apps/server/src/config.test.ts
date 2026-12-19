/**
 * Tests of reading the server's settings from the environment.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  ConfigError,
  STARTING_ROOM_CONFIG,
  STARTING_SHOUT_CONFIG,
  STARTING_VOICE_CONFIG,
  checkRoomConfig,
  parseConfig,
} from "./config.ts";

describe("parseConfig", () => {
  it("reads the port, the slot and the log level", () => {
    expect(
      parseConfig({ SERVER_PORT: "3101", DEV_SLOT: "1", LOG_LEVEL: "debug" }),
    ).toEqual({
      port: 3101,
      host: "127.0.0.1",
      slot: 1,
      logLevel: "debug",
      rooms: STARTING_ROOM_CONFIG,
    });
  });

  it("allows port 0 and leaves the slot null and the level info when unset", () => {
    expect(parseConfig({ SERVER_PORT: "0" })).toEqual({
      port: 0,
      host: "127.0.0.1",
      slot: null,
      logLevel: "info",
      rooms: STARTING_ROOM_CONFIG,
    });
  });

  it("takes voice notes only when VOICE_NOTES is on, and refuses a value it does not know", () => {
    const voiceFor = (value: string) =>
      parseConfig({ SERVER_PORT: "0", VOICE_NOTES: value }).voice;
    expect(voiceFor("on")).toEqual(STARTING_VOICE_CONFIG);
    expect(voiceFor("off")).toBe(undefined);
    expect(voiceFor("")).toBe(undefined);
    expect(() => voiceFor("yes")).toThrow(ConfigError);
  });

  it("takes shouts only when SHOUTS is on, and refuses a value it does not know", () => {
    const shoutFor = (value: string) =>
      parseConfig({ SERVER_PORT: "0", SHOUTS: value }).shout;
    expect(shoutFor("on")).toEqual(STARTING_SHOUT_CONFIG);
    expect(shoutFor("off")).toBe(undefined);
    expect(shoutFor("")).toBe(undefined);
    expect(() => shoutFor("yes")).toThrow(ConfigError);
  });

  it("starts the room settings at the specs' starting values", () => {
    expect(STARTING_ROOM_CONFIG).toEqual({
      recalcIntervalMs: 5_000,
      maxMessageLength: 500,
      nicknameChangesPerRoom: 3,
      nicknameTries: 20,
      sendLimit: 10,
      sendWindowMs: 30_000,
      evenSplitSeed: null,
      reachStepM: 50,
      privacyCellM: 100,
      reachCapM: 1_000,
      activeWindowMs: 1_800_000,
      liveWindowMs: 60_000,
      roomHoldMs: 60_000,
      groupParameters: {
        minRoomSize: 2,
        linkDistanceM: 50,
        reachLimitM: 1_000,
        widenFactor: 2,
        roomWidthLimitM: 1_000,
        roomWidthMarginM: 100,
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
        SEND_LIMIT: "3",
        SEND_WINDOW_MS: "7000",
        MIN_ROOM_SIZE: "3",
        LINK_DISTANCE_M: "75.5",
        REACH_LIMIT_M: "1500",
        WIDEN_FACTOR: "1.5",
        ROOM_WIDTH_LIMIT_M: "1200",
        ROOM_WIDTH_MARGIN_M: "150.5",
        REACH_STEP_M: "25",
        PRIVACY_CELL_M: "250",
      }).rooms,
    ).toEqual({
      recalcIntervalMs: 1_000,
      reachStepM: 25,
      privacyCellM: 250,
      reachCapM: 1_000,
      roomHoldMs: 30_000,
      liveWindowMs: 45_000,
      activeWindowMs: 600_000,
      maxMessageLength: 280,
      nicknameChangesPerRoom: 0,
      nicknameTries: 1,
      sendLimit: 3,
      sendWindowMs: 7_000,
      evenSplitSeed: null,
      groupParameters: {
        minRoomSize: 3,
        linkDistanceM: 75.5,
        reachLimitM: 1_500,
        widenFactor: 1.5,
        roomWidthLimitM: 1_200,
        roomWidthMarginM: 150.5,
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
    [
      "a send limit of 0",
      { SERVER_PORT: "0", SEND_LIMIT: "0" },
      ["SEND_LIMIT", "0"],
    ],
    [
      "a fractional send limit",
      { SERVER_PORT: "0", SEND_LIMIT: "2.5" },
      ["SEND_LIMIT", "2.5"],
    ],
    [
      "a send limit above the most times kept for one user",
      { SERVER_PORT: "0", SEND_LIMIT: "1001" },
      ["SEND_LIMIT", "1001", "1000"],
    ],
    [
      "a send window of 0",
      { SERVER_PORT: "0", SEND_WINDOW_MS: "0" },
      ["SEND_WINDOW_MS", "0"],
    ],
    [
      "a fractional send window",
      { SERVER_PORT: "0", SEND_WINDOW_MS: "1.5" },
      ["SEND_WINDOW_MS", "1.5"],
    ],
    [
      "a send window above an hour",
      { SERVER_PORT: "0", SEND_WINDOW_MS: "3600001" },
      ["SEND_WINDOW_MS", "3600001", "3600000"],
    ],
    [
      "a reach step of 0",
      { SERVER_PORT: "0", REACH_STEP_M: "0" },
      ["REACH_STEP_M", "0"],
    ],
    [
      "a fractional reach step",
      { SERVER_PORT: "0", REACH_STEP_M: "2.5" },
      ["REACH_STEP_M", "2.5"],
    ],
    [
      "a privacy square of 0",
      { SERVER_PORT: "0", PRIVACY_CELL_M: "0" },
      ["PRIVACY_CELL_M", "0"],
    ],
    [
      "a fractional privacy square",
      { SERVER_PORT: "0", PRIVACY_CELL_M: "12.5" },
      ["PRIVACY_CELL_M", "12.5"],
    ],
    [
      "a reach step above the largest safe whole number",
      { SERVER_PORT: "0", REACH_STEP_M: "9007199254740993" },
      ["REACH_STEP_M", "9007199254740992"],
    ],
    [
      "a privacy square above the largest safe whole number",
      { SERVER_PORT: "0", PRIVACY_CELL_M: "9007199254740993" },
      ["PRIVACY_CELL_M", "9007199254740992"],
    ],
    [
      "a reach step that does not divide the cap",
      { SERVER_PORT: "0", REACH_STEP_M: "300" },
      ["REACH_STEP_M", "300", "1000"],
    ],
    [
      "a privacy square larger than the cap",
      { SERVER_PORT: "0", PRIVACY_CELL_M: "1001" },
      ["PRIVACY_CELL_M", "1001", "1000"],
    ],
  ])("refuses %s, naming the values", (_label, env, values) => {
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
        SEND_LIMIT: "1000",
        SEND_WINDOW_MS: "1",
      }).rooms,
    ).toMatchObject({
      recalcIntervalMs: 2_147_483_647,
      liveWindowMs: 2_147_513_647,
      maxMessageLength: 2_500,
      nicknameChangesPerRoom: 100,
      nicknameTries: 1_000,
      sendLimit: 1_000,
      sendWindowMs: 1,
    });
    expect(
      parseConfig({ SERVER_PORT: "0", SEND_LIMIT: "1" }).rooms.sendLimit,
    ).toBe(1);
    expect(
      parseConfig({ SERVER_PORT: "0", SEND_WINDOW_MS: "3600000" }).rooms
        .sendWindowMs,
    ).toBe(3_600_000);
    expect(
      parseConfig({ SERVER_PORT: "0", LIVE_WINDOW_MS: "35000" }).rooms
        .liveWindowMs,
    ).toBe(35_000);
    expect(
      parseConfig({ SERVER_PORT: "0", REACH_STEP_M: "1", PRIVACY_CELL_M: "1" })
        .rooms,
    ).toMatchObject({ reachStepM: 1, privacyCellM: 1 });
    expect(
      parseConfig({
        SERVER_PORT: "0",
        REACH_STEP_M: "1000",
        PRIVACY_CELL_M: "1000",
      }).rooms,
    ).toMatchObject({ reachStepM: 1_000, privacyCellM: 1_000 });
  });

  it("refuses a room config whose reach cap is not the protocol's, naming both", () => {
    expect(() => {
      checkRoomConfig({ ...STARTING_ROOM_CONFIG, reachCapM: 2_000 });
    }).toThrow(ConfigError);
    expect(() => {
      checkRoomConfig({ ...STARTING_ROOM_CONFIG, reachCapM: 2_000 });
    }).toThrow(/2000.*REACH_CAP_M, 1000/u);
    expect(() => {
      checkRoomConfig(STARTING_ROOM_CONFIG);
    }).not.toThrow();
  });

  it("takes the even split's seed as null or a whole number, 0 or more, and never from the environment", () => {
    for (const seed of [null, 0, 7, 2 ** 32 - 1]) {
      expect(() => {
        checkRoomConfig({ ...STARTING_ROOM_CONFIG, evenSplitSeed: seed });
      }).not.toThrow();
    }
    for (const seed of [-1, 1.5, Number.NaN]) {
      expect(() => {
        checkRoomConfig({ ...STARTING_ROOM_CONFIG, evenSplitSeed: seed });
      }).toThrow(/even split's seed/u);
    }
    expect(
      parseConfig({ SERVER_PORT: "0", EVEN_SPLIT_SEED: "5" }).rooms
        .evenSplitSeed,
    ).toBeNull();
  });

  it("takes the reach cap from the protocol, never from the environment", () => {
    expect(
      parseConfig({ SERVER_PORT: "0", REACH_CAP_M: "2000" }).rooms.reachCapM,
    ).toBe(1_000);
  });

  it.each([
    ["a missing port", {}],
    ["an empty port", { SERVER_PORT: "" }],
    ["a port with a sign", { SERVER_PORT: "-1" }],
    ["a fractional port", { SERVER_PORT: "3101.5" }],
    ["a port above 65535", { SERVER_PORT: "65536" }],
    ["port 8780", { SERVER_PORT: "8780" }],
    ["a host's port 8780", { PORT: "8780" }],
    ["a host's port that is not a number", { PORT: "eighty" }],
    ["a host's port above 65535", { PORT: "65536" }],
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
    [
      "a reach limit below the room width limit",
      { SERVER_PORT: "0", REACH_LIMIT_M: "999" },
    ],
    [
      "a room width limit that is not a number",
      { SERVER_PORT: "0", ROOM_WIDTH_LIMIT_M: "wide" },
    ],
    [
      "a room width margin that leaves less than the link distance",
      { SERVER_PORT: "0", ROOM_WIDTH_MARGIN_M: "951" },
    ],
  ])("refuses %s", (_label, env) => {
    expect(() => parseConfig(env)).toThrow(ConfigError);
  });
});

describe("a host's port", () => {
  it("takes PORT when SERVER_PORT is absent", () => {
    expect(parseConfig({ PORT: "8080" })).toEqual({
      port: 8080,
      host: "127.0.0.1",
      slot: null,
      logLevel: "info",
      rooms: STARTING_ROOM_CONFIG,
    });
  });

  it("takes SERVER_PORT over PORT, as a slot's server does", () => {
    expect(parseConfig({ SERVER_PORT: "3104", PORT: "8080" }).port).toBe(3104);
  });

  it("names both settings when neither is set", () => {
    expect(() => parseConfig({})).toThrow(
      /SERVER_PORT, or PORT when SERVER_PORT is absent, must be set/u,
    );
  });

  it("names the setting it read when the port is refused", () => {
    expect(() => parseConfig({ PORT: "8780" })).toThrow(/^PORT is 8780/u);
    expect(() => parseConfig({ SERVER_PORT: "8780", PORT: "8080" })).toThrow(
      /^SERVER_PORT is 8780/u,
    );
  });
});

describe("the web export's folder", () => {
  let base = "";

  beforeEach(() => {
    base = mkdtempSync(join(tmpdir(), "web-dir-config-"));
  });

  afterEach(() => {
    rmSync(base, { recursive: true, force: true });
  });

  it("serves no folder when WEB_DIR is unset or empty", () => {
    expect(parseConfig({ SERVER_PORT: "0" })).not.toHaveProperty("webDir");
    expect(parseConfig({ SERVER_PORT: "0", WEB_DIR: "" })).not.toHaveProperty(
      "webDir",
    );
  });

  it("takes a folder holding index.html as a full path, a relative one from where the server starts", () => {
    writeFileSync(join(base, "index.html"), "<!doctype html>");
    expect(parseConfig({ SERVER_PORT: "0", WEB_DIR: base }).webDir).toBe(
      resolve(base),
    );
    expect(
      parseConfig({ SERVER_PORT: "0", WEB_DIR: relative(process.cwd(), base) })
        .webDir,
    ).toBe(resolve(base));
  });

  it("refuses a folder that does not exist, or holds no index.html file", () => {
    expect(() =>
      parseConfig({ SERVER_PORT: "0", WEB_DIR: join(base, "missing") }),
    ).toThrow(/WEB_DIR must name a folder/u);
    expect(() => parseConfig({ SERVER_PORT: "0", WEB_DIR: base })).toThrow(
      /WEB_DIR must name a folder/u,
    );
    mkdirSync(join(base, "index.html"));
    expect(() => parseConfig({ SERVER_PORT: "0", WEB_DIR: base })).toThrow(
      /WEB_DIR's index\.html is not a file/u,
    );
  });
});

describe("the address the server listens on", () => {
  it("listens on this machine only when SERVER_HOST is unset or empty", () => {
    expect(parseConfig({ SERVER_PORT: "3101" }).host).toBe("127.0.0.1");
    expect(parseConfig({ SERVER_PORT: "3101", SERVER_HOST: "" }).host).toBe(
      "127.0.0.1",
    );
  });

  it("reads this machine only and every interface", () => {
    expect(
      parseConfig({ SERVER_PORT: "3101", SERVER_HOST: "127.0.0.1" }).host,
    ).toBe("127.0.0.1");
    expect(
      parseConfig({ SERVER_PORT: "3101", SERVER_HOST: "0.0.0.0" }).host,
    ).toBe("0.0.0.0");
  });

  it("refuses any other address, naming the setting", () => {
    expect(() =>
      parseConfig({ SERVER_PORT: "3101", SERVER_HOST: "192.168.1.5" }),
    ).toThrow(/SERVER_HOST must be one of/u);
    expect(() =>
      parseConfig({ SERVER_PORT: "3101", SERVER_HOST: "localhost" }),
    ).toThrow(ConfigError);
  });
});

describe("the limits on clients", () => {
  const LIMIT_NAMES = [
    ["MAX_SOCKETS", "maxSockets"],
    ["MAX_SOCKETS_PER_ADDRESS", "maxSocketsPerAddress"],
    [
      "MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE",
      "maxNewSocketsPerAddressPerMinute",
    ],
    ["MAX_IDS", "maxIds"],
    ["MAX_IDS_PER_ADDRESS", "maxIdsPerAddress"],
    ["MIN_REPORT_INTERVAL_MS", "minReportIntervalMs"],
    [
      "MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE",
      "maxFileRequestsPerAddressPerMinute",
    ],
  ] as const;

  it("sets no limits at all when none is given", () => {
    expect(parseConfig({ SERVER_PORT: "0" }).limits).toBeUndefined();
  });

  it.each(LIMIT_NAMES)("reads %s as a whole number", (name, field) => {
    expect(
      parseConfig({ SERVER_PORT: "0", [name]: "42" }).limits?.[field],
    ).toBe(42);
  });

  it.each(LIMIT_NAMES)(
    "takes %s=off as no limit, so a host can switch it off over hosted.env",
    (name, field) => {
      const env = {
        SERVER_PORT: "0",
        MAX_SOCKETS: "5",
        CLIENT_ADDRESS_HEADER: "x-real-ip",
        [name]: "off",
      };
      expect(parseConfig(env).limits?.[field]).toBeNull();
    },
  );

  it("takes CLIENT_ADDRESS_HEADER=off as the socket's own address", () => {
    const limits = parseConfig({
      SERVER_PORT: "0",
      MAX_SOCKETS: "5",
      CLIENT_ADDRESS_HEADER: "off",
    }).limits;
    expect(limits?.clientAddressHeader).toBeNull();
    expect(limits?.maxSockets).toBe(5);
  });

  it("sets no limits when every one is off", () => {
    const env: Record<string, string> = {
      SERVER_PORT: "0",
      CLIENT_ADDRESS_HEADER: "off",
    };
    for (const [name] of LIMIT_NAMES) {
      env[name] = "off";
    }
    expect(parseConfig(env).limits).toBeUndefined();
  });

  it.each(["0", "-1", "1.5", "OFF", "none", "10000001"])(
    "refuses %s, naming the setting",
    (value) => {
      expect(() =>
        parseConfig({ SERVER_PORT: "0", MAX_SOCKETS: value }),
      ).toThrow(/MAX_SOCKETS/u);
    },
  );

  it("refuses a header it does not know, naming the setting", () => {
    expect(() =>
      parseConfig({
        SERVER_PORT: "0",
        CLIENT_ADDRESS_HEADER: "x-forwarded-for",
      }),
    ).toThrow(/CLIENT_ADDRESS_HEADER/u);
  });
});
