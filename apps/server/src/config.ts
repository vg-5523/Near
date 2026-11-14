/**
 * The server's settings, read from the environment.
 *
 * This is the only module on the server that reads `process.env`, so every
 * environment name the server knows is spelled here once.
 *
 * - `SERVER_PORT`: the port to listen on, as `parseConfig` checks it. It is
 *   required: a default could answer for another worktree's server
 *   (`docs/PARALLEL.md`). `0` means a port the system picks, which only tests use.
 *   8780 is refused: another of the owner's projects needs it.
 * - `SERVER_HOST`: the address to listen on, as `parseListenHost` checks it:
 *   `127.0.0.1` for this machine only, or `0.0.0.0` for every interface, which
 *   is what it is when unset. The dev tools always set it.
 * - `DEV_SLOT`: the worktree's slot number, reported by `/whoami`. Optional.
 * - `LOG_LEVEL`: one of `LOG_LEVELS`. Optional, `info` when unset.
 * - The room settings of `docs/specs/001-room-clustering.md` and
 *   `docs/specs/002-core-loop.md`, each optional with the spec's starting value:
 *   `RECALC_INTERVAL_MS`, `ROOM_HOLD_MS`, `LIVE_WINDOW_MS`, `ACTIVE_WINDOW_MS`,
 *   `MAX_MESSAGE_LENGTH`, `MIN_ROOM_SIZE`, `LINK_DISTANCE_M`, `REACH_LIMIT_M` and
 *   `WIDEN_FACTOR`. They are checked here, so a bad value stops the start
 *   instead of failing every calculation.
 * - The nickname settings of spec 004, each optional with its
 *   starting value: `NICKNAME_CHANGES_PER_ROOM` and `NICKNAME_TRIES`.
 * - The reach settings of `docs/specs/003-room-welcome.md`, each optional
 *   with its starting value: `REACH_STEP_M` and `PRIVACY_CELL_M`, checked
 *   with the others. The reach's cap is the protocol's `REACH_CAP_M`, which
 *   has no environment name, so the app and the server agree on it.
 *
 * Owns: the environment names and how each is validated.
 */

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
import { LOG_LEVELS, type LogLevel } from "./log.ts";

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
}

/** The starting values of the room settings, from specs 001, 002, 003 and 004. */
export const STARTING_ROOM_CONFIG: RoomConfig = Object.freeze({
  ...STARTING_ROOM_SETTINGS,
  recalcIntervalMs: 5_000,
  maxMessageLength: 500,
  nicknameChangesPerRoom: 3,
  nicknameTries: 20,
  reachStepM: STARTING_REACH_STEP_M,
  privacyCellM: STARTING_PRIVACY_CELL_M,
  reachCapM: REACH_CAP_M,
});

/** The server's settings. */
export interface ServerConfig {
  readonly port: number;
  readonly slot: number | null;
  readonly logLevel: LogLevel;
  readonly rooms: RoomConfig;
}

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
  const rawPort = env["SERVER_PORT"];
  if (rawPort === undefined || !/^[0-9]+$/u.test(rawPort)) {
    throw new ConfigError(
      `SERVER_PORT must be set to this worktree's server port, digits only (got ${JSON.stringify(rawPort ?? null)}). The server never picks a port of its own.`,
    );
  }
  const port = Number(rawPort);
  if (port > MAX_PORT) {
    throw new ConfigError(
      `SERVER_PORT must be at most ${String(MAX_PORT)} (got ${rawPort}).`,
    );
  }
  if (port === RESERVED_PORT) {
    throw new ConfigError(
      `SERVER_PORT is ${String(RESERVED_PORT)}, which another of the owner's projects needs (docs/PARALLEL.md). Use this worktree's slot port.`,
    );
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

  return { port, slot, logLevel: rawLevel, rooms: parseRoomConfig(env) };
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

/** The addresses `SERVER_HOST` may name. */
const LISTEN_HOSTS = ["127.0.0.1", "0.0.0.0"] as const;

/** An address the server may listen on. */
export type ListenHost = (typeof LISTEN_HOSTS)[number];

function isListenHost(value: string): value is ListenHost {
  return (LISTEN_HOSTS as readonly string[]).includes(value);
}

/**
 * The address to listen on, from `SERVER_HOST`: every interface when unset.
 *
 * @throws ConfigError when it is set to anything but one of `LISTEN_HOSTS`.
 */
export function parseListenHost(
  env: Readonly<Record<string, string | undefined>>,
): ListenHost {
  const raw = env["SERVER_HOST"];
  if (raw === undefined || raw === "") {
    return "0.0.0.0";
  }
  if (!isListenHost(raw)) {
    throw new ConfigError(
      `SERVER_HOST must be one of ${LISTEN_HOSTS.join(", ")} (got ${JSON.stringify(raw)}).`,
    );
  }
  return raw;
}

/**
 * Reads the address to listen on from this process's environment.
 *
 * @throws ConfigError as `parseListenHost` does.
 */
export function loadListenHost(): ListenHost {
  return parseListenHost(process.env);
}

/**
 * Reads the settings from this process's environment.
 *
 * @throws ConfigError as `parseConfig` does.
 */
export function loadConfig(): ServerConfig {
  return parseConfig(process.env);
}
