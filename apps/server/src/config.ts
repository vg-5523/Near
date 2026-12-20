/**
 * The server's settings, read from the environment.
 *
 * This is the only module on the server that reads `process.env`, so every
 * environment name the server knows is spelled here once.
 *
 * - `SERVER_PORT`: the port to listen on, as `parseConfig` checks it. It, or
 *   `PORT`, is required: a default could answer for another worktree's server
 *   (`docs/PARALLEL.md`). `0` means a port the system picks, which only tests use.
 *   8780 is refused: another of the owner's projects needs it.
 * - `PORT`: the port a host gives its service, read only when `SERVER_PORT`
 *   is absent and checked the same way. The dev tools always set
 *   `SERVER_PORT`, so a slot never takes it.
 * - `SERVER_HOST`: the address to listen on: `127.0.0.1` for this machine
 *   only, which is what it is when unset, or `0.0.0.0` for every interface,
 *   which the dev tools set for phones and the hosted start sets for its
 *   host. A server started by hand is therefore not on the network.
 * - `WEB_DIR`: a folder holding the app's web export, served to every GET
 *   that is not the server's own (`webFiles.ts`). Optional: unset or empty,
 *   the server serves no page. A relative path is taken from the folder the
 *   server is started in, and the folder must hold `index.html`.
 * - `DEV_SLOT`: the worktree's slot number, reported by `/whoami`. Optional.
 * - `VOICE_NOTES`, `SHOUTS` and `LIGHT_UP`: `on` for a server that takes voice
 *   notes (spec 009) and shouts (spec 012), and lets a room light up (spec
 *   018); off when unset, as a published server is.
 * - `LOG_LEVEL`: one of `LOG_LEVELS`. Optional, `info` when unset.
 * - The room settings of `docs/specs/001-room-clustering.md` and
 *   `docs/specs/002-core-loop.md`, each optional with the spec's starting value:
 *   `RECALC_INTERVAL_MS`, `ROOM_HOLD_MS`, `LIVE_WINDOW_MS`, `ACTIVE_WINDOW_MS`,
 *   `MAX_MESSAGE_LENGTH`, `MIN_ROOM_SIZE`, `LINK_DISTANCE_M`, `REACH_LIMIT_M`,
 *   `WIDEN_FACTOR`, `ROOM_WIDTH_LIMIT_M` and `ROOM_WIDTH_MARGIN_M`. They are
 *   checked here, so a bad value stops the start instead of failing every
 *   calculation.
 * - The send limit's settings of `docs/specs/007-send-limit.md`, each
 *   optional with its starting value: `SEND_LIMIT` and `SEND_WINDOW_MS`.
 * - The nickname settings of spec 004, each optional with its
 *   starting value: `NICKNAME_CHANGES_PER_ROOM` and `NICKNAME_TRIES`.
 * - The limits that keep one client from knocking the server over
 *   (`docs/DEPLOY.md`, "Limits"), each optional with no limit when unset or
 *   `off` (`LIMIT_OFF`), so a host can switch one off without a new build:
 *   `MAX_SOCKETS`, `MAX_SOCKETS_PER_ADDRESS`,
 *   `MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE`, `MAX_IDS`, `MAX_IDS_PER_ADDRESS`,
 *   `MIN_REPORT_INTERVAL_MS` and `MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE`;
 *   and `CLIENT_ADDRESS_HEADER`, the header a proxy in front of the server
 *   names the client in, read only when set and not `off`
 *   (`limits/clientAddress.ts`).
 * - The reach settings of `docs/specs/003-room-welcome.md`, each optional
 *   with its starting value: `REACH_STEP_M` and `PRIVACY_CELL_M`, checked
 *   with the others. The reach's cap is the protocol's `REACH_CAP_M`, which
 *   has no environment name, so the app and the server agree on it.
 *
 * Owns: the environment names and how each is validated.
 */

import { statSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  InvalidParameterError,
  STARTING_PRIVACY_CELL_M,
  STARTING_REACH_STEP_M,
  STARTING_ROOM_SETTINGS,
  checkReachSettings,
  checkRoomSettings,
  type ReachSettings,
  type RoomSettings,
} from "@proximity/shared";
import {
  MAX_TEXT_TRANSPORT_LENGTH,
  REACH_CAP_M,
  REPORT_INTERVAL_MS,
} from "@proximity/shared/protocol";
import {
  CLIENT_ADDRESS_HEADERS,
  type ClientAddressHeader,
} from "./limits/clientAddress.ts";
import { LOG_LEVELS, type LogLevel } from "./log.ts";
import type { PollConfig } from "./polls/pollConfig.ts";

/** The rooms feature's settings: one calculation's, and the server's own around it. */
export interface RoomConfig extends RoomSettings, ReachSettings {
  /** `RECALC_INTERVAL`: the tick on which rooms are recalculated. */
  readonly recalcIntervalMs: number;
  /** `MAX_MESSAGE_LENGTH`: the longest message, in code points. */
  readonly maxMessageLength: number;
  /** `NICKNAME_CHANGES_PER_ROOM`: how many times a member may ask for another nickname in one room. */
  readonly nicknameChangesPerRoom: number;
  /** `NICKNAME_TRIES`: how many pairs of words are drawn for a nickname before a number is added. */
  readonly nicknameTries: number;
  /** `SEND_LIMIT`: the most messages of one user delivered within `SEND_WINDOW` (spec 007). */
  readonly sendLimit: number;
  /** `SEND_WINDOW`: the time over which a user's delivered messages are counted (spec 007). */
  readonly sendWindowMs: number;
  /**
   * The seed that decides which half keeps an evenly split room, a whole
   * number, 0 or more; `null` means the rooms feature draws one as it starts.
   * Only a test gives a number: the environment has no name for it, since a
   * seed that is known lets anyone work out which half keeps a room.
   */
  readonly evenSplitSeed: number | null;
}

/** The starting values of the room settings, from specs 001, 002, 003, 004 and 007. */
export const STARTING_ROOM_CONFIG: RoomConfig = Object.freeze({
  ...STARTING_ROOM_SETTINGS,
  recalcIntervalMs: 5_000,
  maxMessageLength: 500,
  nicknameChangesPerRoom: 3,
  nicknameTries: 20,
  sendLimit: 10,
  sendWindowMs: 30_000,
  evenSplitSeed: null,
  reachStepM: STARTING_REACH_STEP_M,
  privacyCellM: STARTING_PRIVACY_CELL_M,
  reachCapM: REACH_CAP_M,
});

/** The settings of voice memos (spec 009), checked by `voice/voiceConfig.ts`. */
export interface VoiceConfig {
  /** Maximum memo length. */
  readonly maxDurationMs: number;
  /** Memos per member, within `sendWindowMs`. */
  readonly sendLimit: number;
  /** Memo send window. */
  readonly sendWindowMs: number;
  /** Memo playback period: how long after it is sent a memo's audio is kept. */
  readonly playableMs: number;
  /** The most bytes of audio one memo may have. */
  readonly maxBytes: number;
  /** The most bytes of audio the whole server holds, uploads included. */
  readonly maxTotalBytes: number;
  /** How long an upload may stay open. */
  readonly uploadMs: number;
}

/**
 * The spec's starting values, with the server's own three after them.
 * `maxBytes` holds 30 seconds at 128 kbit/s, the highest rate the app records
 * at, with room for the file around it.
 */
export const STARTING_VOICE_CONFIG: VoiceConfig = Object.freeze({
  maxDurationMs: 30_000,
  sendLimit: 4,
  sendWindowMs: 5 * 60_000,
  playableMs: 15 * 60_000,
  maxBytes: 600_000,
  maxTotalBytes: 100_000_000,
  uploadMs: 60_000,
});

/** The settings of Shout (spec 012), checked by `shout/shoutConfig.ts`. */
export interface ShoutConfig {
  /** How far from its sender a shout is heard, in metres, between the centres of privacy squares. */
  readonly radiusM: number;
  /** How long a shout is still told to whoever joins a room it reached. */
  readonly lifeMs: number;
  /** How long a member waits between two shouts. */
  readonly cooldownMs: number;
  /** The longest shout, in code points. */
  readonly maxLength: number;
  /** The most shouts from other rooms one room is told within `roomWindowMs`. */
  readonly roomLimit: number;
  readonly roomWindowMs: number;
}

/** The spec's starting values. */
export const STARTING_SHOUT_CONFIG: ShoutConfig = Object.freeze({
  radiusM: 1_000,
  lifeMs: 3 * 60_000,
  cooldownMs: 10 * 60_000,
  maxLength: 140,
  roomLimit: 6,
  roomWindowMs: 60_000,
});

/** The addresses `SERVER_HOST` may name. */
const LISTEN_HOSTS = ["127.0.0.1", "0.0.0.0"] as const;

/** An address the server may listen on. */
export type ListenHost = (typeof LISTEN_HOSTS)[number];

function isListenHost(value: string): value is ListenHost {
  return (LISTEN_HOSTS as readonly string[]).includes(value);
}

/** The server's settings. */
export interface ServerConfig {
  readonly port: number;
  /** `SERVER_HOST`: the address it listens on. */
  readonly host: ListenHost;
  readonly slot: number | null;
  readonly logLevel: LogLevel;
  readonly rooms: RoomConfig;
  /** Room polls' settings (spec 005), their starting values when not given. */
  readonly polls?: PollConfig;
  /** Voice memos' settings (spec 009), the starting values when `VOICE_NOTES` is `on`. Absent: the server takes no memos, which is how a published server runs while nobody can silence or report a person. */
  readonly voice?: VoiceConfig;
  /** Shout's settings (spec 012), the starting values when `SHOUTS` is `on`. Absent: the server takes no shouts, which is how a published server runs while nobody can report one. */
  readonly shout?: ShoutConfig;
  /** Whether a room may light up (spec 018), when `LIGHT_UP` is `on`. Absent: none does, which is how a published server runs while nobody can report a person. */
  readonly isLightOn?: boolean;
  /** The limits on clients; absent, nothing is limited, as when every limit is unset. */
  readonly limits?: LimitConfig;
  /** `WEB_DIR`, as a full path to a folder holding `index.html`: the app's web export to serve. Absent: no page is served. */
  readonly webDir?: string;
}

/**
 * The limits on clients (`docs/DEPLOY.md`, "Limits"). Each is `null` when its
 * setting is unset, and then nothing is limited by it.
 */
export interface LimitConfig {
  /** `MAX_SOCKETS`: the most sockets open on the whole server. */
  readonly maxSockets: number | null;
  /** `MAX_SOCKETS_PER_ADDRESS`: the most sockets open from one address. */
  readonly maxSocketsPerAddress: number | null;
  /** `MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE`: the most sockets one address may open in a minute. */
  readonly maxNewSocketsPerAddressPerMinute: number | null;
  /** `MAX_IDS`: the most user ids present, reported within `ACTIVE_WINDOW`, on the whole server. */
  readonly maxIds: number | null;
  /** `MAX_IDS_PER_ADDRESS`: the most user ids present from one address. */
  readonly maxIdsPerAddress: number | null;
  /** `MIN_REPORT_INTERVAL_MS`: the shortest time between two reports one socket has stored. */
  readonly minReportIntervalMs: number | null;
  /** `MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE`: the most requests for the page's files from one address in a minute. */
  readonly maxFileRequestsPerAddressPerMinute: number | null;
  /** `CLIENT_ADDRESS_HEADER`: the header a proxy in front of the server names the client in; `null` reads the socket's own address. */
  readonly clientAddressHeader: ClientAddressHeader | null;
}

/** No limit at all: what the server runs with when no limit is set. */
export const NO_LIMITS: LimitConfig = Object.freeze({
  maxSockets: null,
  maxSocketsPerAddress: null,
  maxNewSocketsPerAddressPerMinute: null,
  maxIds: null,
  maxIdsPerAddress: null,
  minReportIntervalMs: null,
  maxFileRequestsPerAddressPerMinute: null,
  clientAddressHeader: null,
});

/**
 * The highest value a limit takes: a count or a time in milliseconds. Each is
 * a bound on what one client may do, so a larger one is a typing mistake.
 */
const MAX_LIMIT = 10_000_000;

/** A setting in the environment is missing or malformed. */
export class ConfigError extends Error {
  override name = "ConfigError";
}

const MAX_PORT = 65_535;

/**
 * The most nickname changes a member may be allowed in one room: each one
 * sends the whole room to every member of it.
 */
const MAX_NICKNAME_CHANGES_PER_ROOM = 100;

/**
 * The most pairs drawn for one nickname: a calculation names its members
 * without an `await`, so each draw holds up every request.
 */
const MAX_NICKNAME_TRIES = 1_000;

/** The highest send limit: the server keeps that many delivery times for each user who sends. */
const MAX_SEND_LIMIT = 1_000;

/** The longest send window: a person's delivery times are kept for at least a window after their last delivery. */
const MAX_SEND_WINDOW_MS = 3_600_000;
const RESERVED_PORT = 8780;

function isLogLevel(value: string): value is LogLevel {
  return (LOG_LEVELS as readonly string[]).includes(value);
}

/**
 * Builds the settings from the given environment.
 *
 * @throws ConfigError when a setting is missing or malformed; its message names
 *   the setting and what it must be.
 */
export function parseConfig(
  env: Readonly<Record<string, string | undefined>>,
): ServerConfig {
  const portName =
    env["SERVER_PORT"] === undefined && env["PORT"] !== undefined
      ? "PORT"
      : "SERVER_PORT";
  const rawPort = env[portName];
  if (rawPort === undefined || !/^[0-9]+$/u.test(rawPort)) {
    throw new ConfigError(
      `SERVER_PORT, or PORT when SERVER_PORT is absent, must be set to this worktree's server port or the host's, digits only (got ${portName} ${JSON.stringify(rawPort ?? null)}). The server never picks a port of its own.`,
    );
  }
  const port = Number(rawPort);
  if (port > MAX_PORT) {
    throw new ConfigError(
      `${portName} must be at most ${String(MAX_PORT)} (got ${rawPort}).`,
    );
  }
  if (port === RESERVED_PORT) {
    throw new ConfigError(
      `${portName} is ${String(RESERVED_PORT)}, which another of the owner's projects needs (docs/PARALLEL.md). Use this worktree's slot port.`,
    );
  }

  const rawHost = env["SERVER_HOST"] ?? "";
  let host: ListenHost = "127.0.0.1";
  if (rawHost !== "") {
    if (!isListenHost(rawHost)) {
      throw new ConfigError(
        `SERVER_HOST must be one of ${LISTEN_HOSTS.join(", ")} (got ${JSON.stringify(rawHost)}).`,
      );
    }
    host = rawHost;
  }

  const rawSlot = env["DEV_SLOT"];
  let slot: number | null = null;
  if (rawSlot !== undefined && rawSlot !== "") {
    if (!/^[0-9]+$/u.test(rawSlot)) {
      throw new ConfigError(
        `DEV_SLOT must be the worktree's slot number, digits only (got ${JSON.stringify(rawSlot)}).`,
      );
    }
    slot = Number(rawSlot);
  }

  const rawLevel = env["LOG_LEVEL"] ?? "info";
  if (!isLogLevel(rawLevel)) {
    throw new ConfigError(
      `LOG_LEVEL must be one of ${LOG_LEVELS.join(", ")} (got ${JSON.stringify(rawLevel)}).`,
    );
  }

  const rawVoice = env["VOICE_NOTES"] ?? "";
  if (!["", "on", "off"].includes(rawVoice)) {
    throw new ConfigError(
      `VOICE_NOTES must be on, or off or unset to take no voice notes (got ${JSON.stringify(rawVoice)}).`,
    );
  }

  const rawShouts = env["SHOUTS"] ?? "";
  if (!["", "on", "off"].includes(rawShouts)) {
    throw new ConfigError(
      `SHOUTS must be on, or off or unset to take no shouts (got ${JSON.stringify(rawShouts)}).`,
    );
  }
  const rawLight = env["LIGHT_UP"] ?? "";
  if (!["", "on", "off"].includes(rawLight)) {
    throw new ConfigError(
      `LIGHT_UP must be on, or off or unset to let no room light up (got ${JSON.stringify(rawLight)}).`,
    );
  }
  const webDir = parseWebDir(env["WEB_DIR"]);
  const limits = parseLimitConfig(env);
  return {
    port,
    host,
    slot,
    logLevel: rawLevel,
    rooms: parseRoomConfig(env),
    ...(Object.values(limits).every((value) => value === null)
      ? {}
      : { limits }),
    ...(rawVoice === "on" ? { voice: STARTING_VOICE_CONFIG } : {}),
    ...(rawShouts === "on" ? { shout: STARTING_SHOUT_CONFIG } : {}),
    ...(rawLight === "on" ? { isLightOn: true } : {}),
    ...(webDir === null ? {} : { webDir }),
  };
}

/** The page every path the folder has no file for is answered with. */
export const WEB_INDEX_FILE = "index.html";

/**
 * The web export's folder as a full path, taken from the folder the server is
 * started in when relative. Returns `null` when `WEB_DIR` is unset or empty.
 *
 * @throws ConfigError when the folder holds no `index.html`.
 */
function parseWebDir(raw: string | undefined): string | null {
  if (raw === undefined || raw === "") {
    return null;
  }
  const folder = resolve(raw);
  let hasIndex: boolean;
  try {
    hasIndex = statSync(join(folder, WEB_INDEX_FILE)).isFile();
  } catch (error: unknown) {
    throw new ConfigError(
      `WEB_DIR must name a folder holding the app's web export, with ${WEB_INDEX_FILE} in it (got ${JSON.stringify(raw)}, read as ${folder}).`,
      { cause: error },
    );
  }
  if (!hasIndex) {
    throw new ConfigError(
      `WEB_DIR's ${WEB_INDEX_FILE} is not a file (got ${JSON.stringify(raw)}, read as ${folder}).`,
    );
  }
  return folder;
}

/** The longest interval a Node timer takes, in milliseconds. */
const MAX_TIMER_MS = 2_147_483_647;

/** A number given in the environment: digits, with an optional fraction. */
const NUMBER_PATTERN = /^[0-9]+(\.[0-9]+)?$/u;

function numberOr(
  env: Readonly<Record<string, string | undefined>>,
  name: string,
  fallback: number,
): number {
  const raw = env[name];
  if (raw === undefined || raw === "") {
    return fallback;
  }
  if (!NUMBER_PATTERN.test(raw)) {
    throw new ConfigError(
      `${name} must be a number, digits with an optional fraction (got ${JSON.stringify(raw)}).`,
    );
  }
  return Number(raw);
}

/**
 * The value that switches a limit off, or `CLIENT_ADDRESS_HEADER` back to the
 * socket's own address: a variable set on the host wins over a line of
 * `hosted.env`, and an unset one cannot say so.
 */
export const LIMIT_OFF = "off";

/**
 * A limit's setting: `null` when unset, empty or `LIMIT_OFF`, else a whole
 * number from 1 to `MAX_LIMIT`.
 *
 * @throws ConfigError when it is anything else.
 */
function limitOf(
  env: Readonly<Record<string, string | undefined>>,
  name: string,
): number | null {
  const raw = env[name];
  if (raw === undefined || raw === "" || raw === LIMIT_OFF) {
    return null;
  }
  if (!/^[0-9]+$/u.test(raw) || Number(raw) < 1 || Number(raw) > MAX_LIMIT) {
    throw new ConfigError(
      `${name} must be a whole number from 1 to ${String(MAX_LIMIT)}, or ${LIMIT_OFF} or unset for no limit (got ${JSON.stringify(raw)}).`,
    );
  }
  return Number(raw);
}

function isClientAddressHeader(value: string): value is ClientAddressHeader {
  return (CLIENT_ADDRESS_HEADERS as readonly string[]).includes(value);
}

/**
 * Reads and checks the limits on clients.
 *
 * @throws ConfigError when one is malformed.
 */
function parseLimitConfig(
  env: Readonly<Record<string, string | undefined>>,
): LimitConfig {
  const rawHeader = (env["CLIENT_ADDRESS_HEADER"] ?? "").toLowerCase();
  let clientAddressHeader: ClientAddressHeader | null = null;
  if (rawHeader !== "" && rawHeader !== LIMIT_OFF) {
    if (!isClientAddressHeader(rawHeader)) {
      throw new ConfigError(
        `CLIENT_ADDRESS_HEADER must be one of ${CLIENT_ADDRESS_HEADERS.join(", ")}, or ${LIMIT_OFF} or unset to read the socket's own address (got ${JSON.stringify(env["CLIENT_ADDRESS_HEADER"])}). Set it only behind a proxy that writes the header itself: any client can send one.`,
      );
    }
    clientAddressHeader = rawHeader;
  }
  return {
    maxSockets: limitOf(env, "MAX_SOCKETS"),
    maxSocketsPerAddress: limitOf(env, "MAX_SOCKETS_PER_ADDRESS"),
    maxNewSocketsPerAddressPerMinute: limitOf(
      env,
      "MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE",
    ),
    maxIds: limitOf(env, "MAX_IDS"),
    maxIdsPerAddress: limitOf(env, "MAX_IDS_PER_ADDRESS"),
    minReportIntervalMs: limitOf(env, "MIN_REPORT_INTERVAL_MS"),
    maxFileRequestsPerAddressPerMinute: limitOf(
      env,
      "MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE",
    ),
    clientAddressHeader,
  };
}

/**
 * Reads and checks the room settings.
 *
 * @throws ConfigError when one is malformed or outside its valid range.
 */
function parseRoomConfig(
  env: Readonly<Record<string, string | undefined>>,
): RoomConfig {
  const start = STARTING_ROOM_CONFIG;
  const rooms: RoomConfig = {
    recalcIntervalMs: numberOr(
      env,
      "RECALC_INTERVAL_MS",
      start.recalcIntervalMs,
    ),
    maxMessageLength: numberOr(
      env,
      "MAX_MESSAGE_LENGTH",
      start.maxMessageLength,
    ),
    nicknameChangesPerRoom: numberOr(
      env,
      "NICKNAME_CHANGES_PER_ROOM",
      start.nicknameChangesPerRoom,
    ),
    nicknameTries: numberOr(env, "NICKNAME_TRIES", start.nicknameTries),
    sendLimit: numberOr(env, "SEND_LIMIT", start.sendLimit),
    sendWindowMs: numberOr(env, "SEND_WINDOW_MS", start.sendWindowMs),
    evenSplitSeed: null,
    activeWindowMs: numberOr(env, "ACTIVE_WINDOW_MS", start.activeWindowMs),
    reachStepM: numberOr(env, "REACH_STEP_M", start.reachStepM),
    privacyCellM: numberOr(env, "PRIVACY_CELL_M", start.privacyCellM),
    reachCapM: REACH_CAP_M,
    liveWindowMs: numberOr(env, "LIVE_WINDOW_MS", start.liveWindowMs),
    roomHoldMs: numberOr(env, "ROOM_HOLD_MS", start.roomHoldMs),
    groupParameters: {
      minRoomSize: numberOr(
        env,
        "MIN_ROOM_SIZE",
        start.groupParameters.minRoomSize,
      ),
      linkDistanceM: numberOr(
        env,
        "LINK_DISTANCE_M",
        start.groupParameters.linkDistanceM,
      ),
      reachLimitM: numberOr(
        env,
        "REACH_LIMIT_M",
        start.groupParameters.reachLimitM,
      ),
      widenFactor: numberOr(
        env,
        "WIDEN_FACTOR",
        start.groupParameters.widenFactor,
      ),
      roomWidthLimitM: numberOr(
        env,
        "ROOM_WIDTH_LIMIT_M",
        start.groupParameters.roomWidthLimitM,
      ),
      roomWidthMarginM: numberOr(
        env,
        "ROOM_WIDTH_MARGIN_M",
        start.groupParameters.roomWidthMarginM,
      ),
    },
  };
  checkRoomConfig(rooms);
  return rooms;
}

/**
 * Checks the room settings, as the server does before it starts: each on its
 * own, and the ones that only work together.
 *
 * @throws ConfigError naming the first setting outside its valid range.
 */
export function checkRoomConfig(rooms: RoomConfig): void {
  if (
    !Number.isInteger(rooms.recalcIntervalMs) ||
    rooms.recalcIntervalMs <= 0
  ) {
    throw new ConfigError(
      `RECALC_INTERVAL_MS must be a whole number of milliseconds above 0 (got ${String(rooms.recalcIntervalMs)}).`,
    );
  }
  if (rooms.recalcIntervalMs > MAX_TIMER_MS) {
    throw new ConfigError(
      `RECALC_INTERVAL_MS is ${String(rooms.recalcIntervalMs)}, above ${String(MAX_TIMER_MS)}, the longest interval a Node timer takes; a longer one fires every millisecond.`,
    );
  }
  if (!Number.isInteger(rooms.maxMessageLength) || rooms.maxMessageLength < 1) {
    throw new ConfigError(
      `MAX_MESSAGE_LENGTH must be a whole number, 1 or more (got ${String(rooms.maxMessageLength)}).`,
    );
  }
  if (rooms.maxMessageLength > MAX_TEXT_TRANSPORT_LENGTH) {
    throw new ConfigError(
      `MAX_MESSAGE_LENGTH is ${String(rooms.maxMessageLength)}, above the protocol's transport bound for a text, ${String(MAX_TEXT_TRANSPORT_LENGTH)} code points; a text between the two would be refused as INVALID_PAYLOAD.`,
    );
  }
  if (
    !Number.isInteger(rooms.nicknameChangesPerRoom) ||
    rooms.nicknameChangesPerRoom < 0
  ) {
    throw new ConfigError(
      `NICKNAME_CHANGES_PER_ROOM must be a whole number, 0 or more (got ${String(rooms.nicknameChangesPerRoom)}).`,
    );
  }
  if (rooms.nicknameChangesPerRoom > MAX_NICKNAME_CHANGES_PER_ROOM) {
    throw new ConfigError(
      `NICKNAME_CHANGES_PER_ROOM is ${String(rooms.nicknameChangesPerRoom)}, above ${String(MAX_NICKNAME_CHANGES_PER_ROOM)}; each change sends the whole room to every member of it.`,
    );
  }
  if (!Number.isInteger(rooms.nicknameTries) || rooms.nicknameTries < 1) {
    throw new ConfigError(
      `NICKNAME_TRIES must be a whole number, 1 or more (got ${String(rooms.nicknameTries)}).`,
    );
  }
  if (rooms.nicknameTries > MAX_NICKNAME_TRIES) {
    throw new ConfigError(
      `NICKNAME_TRIES is ${String(rooms.nicknameTries)}, above ${String(MAX_NICKNAME_TRIES)}; the server answers nobody while it draws.`,
    );
  }
  checkSendLimit(rooms);
  if (
    rooms.evenSplitSeed !== null &&
    (!Number.isSafeInteger(rooms.evenSplitSeed) || rooms.evenSplitSeed < 0)
  ) {
    throw new ConfigError(
      `The even split's seed must be null or a whole number, 0 or more (got ${String(rooms.evenSplitSeed)}).`,
    );
  }
  if (rooms.reachCapM !== REACH_CAP_M) {
    throw new ConfigError(
      `The room config's reach cap is ${String(rooms.reachCapM)}, not the protocol's REACH_CAP_M, ${String(REACH_CAP_M)}; the app would describe the reach against another cap.`,
    );
  }
  try {
    checkReachSettings(rooms);
    checkRoomSettings(rooms);
  } catch (error: unknown) {
    if (error instanceof InvalidParameterError) {
      throw new ConfigError(error.message, { cause: error });
    }
    throw error;
  }
  const shortestLiveWindowMs = REPORT_INTERVAL_MS + rooms.recalcIntervalMs;
  if (rooms.liveWindowMs < shortestLiveWindowMs) {
    throw new ConfigError(
      `LIVE_WINDOW_MS is ${String(rooms.liveWindowMs)}, below REPORT_INTERVAL (${String(REPORT_INTERVAL_MS)}) plus RECALC_INTERVAL_MS (${String(rooms.recalcIntervalMs)}), ${String(shortestLiveWindowMs)}; an open app would keep turning not live between its reports.`,
    );
  }
}

/**
 * Checks the send limit's two settings.
 *
 * @throws ConfigError naming the first outside its valid range.
 */
function checkSendLimit(rooms: RoomConfig): void {
  if (
    !Number.isInteger(rooms.sendLimit) ||
    rooms.sendLimit < 1 ||
    rooms.sendLimit > MAX_SEND_LIMIT
  ) {
    throw new ConfigError(
      `SEND_LIMIT must be a whole number from 1 to ${String(MAX_SEND_LIMIT)}; the server keeps that many delivery times for each user who sends (got ${String(rooms.sendLimit)}).`,
    );
  }
  if (
    !Number.isInteger(rooms.sendWindowMs) ||
    rooms.sendWindowMs < 1 ||
    rooms.sendWindowMs > MAX_SEND_WINDOW_MS
  ) {
    throw new ConfigError(
      `SEND_WINDOW_MS must be a whole number of milliseconds from 1 to ${String(MAX_SEND_WINDOW_MS)}; the server keeps a person's delivery times for at least that long after their last (got ${String(rooms.sendWindowMs)}).`,
    );
  }
}

/**
 * Reads the settings from this process's environment.
 *
 * @throws ConfigError as `parseConfig` does.
 */
export function loadConfig(): ServerConfig {
  return parseConfig(process.env);
}
