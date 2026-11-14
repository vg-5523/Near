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
 * - `DEV_SLOT`: the worktree's slot number, reported by `/whoami`. Optional.
 * - `LOG_LEVEL`: one of `LOG_LEVELS`. Optional, `info` when unset.
 * - The room settings of `docs/specs/001-room-clustering.md` and
 *   `docs/specs/002-core-loop.md`, each optional with the spec's starting value:
 *   `RECALC_INTERVAL_MS`, `ROOM_HOLD_MS`, `LIVE_WINDOW_MS`, `ACTIVE_WINDOW_MS`,
 *   `MAX_MESSAGE_LENGTH`, `MIN_ROOM_SIZE`, `LINK_DISTANCE_M`, `REACH_LIMIT_M` and
 *   `WIDEN_FACTOR`. They are checked here, so a bad value stops the start
 *   instead of failing every calculation.
 *
 * Owns: the environment names and how each is validated.
 */

import {
  InvalidParameterError,
  STARTING_ROOM_SETTINGS,
  checkRoomSettings,
  type RoomSettings,
} from "@proximity/shared";
import { LOG_LEVELS, type LogLevel } from "./log.ts";

/** The rooms feature's settings: one calculation's, and the server's own around it. */
export interface RoomConfig extends RoomSettings {
  /** `RECALC_INTERVAL`: the tick on which rooms are recalculated. */
  readonly recalcIntervalMs: number;
  /** `MAX_MESSAGE_LENGTH`: the longest message, in code points. */
  readonly maxMessageLength: number;
}

/** The starting values of the room settings, from specs 001 and 002. */
export const STARTING_ROOM_CONFIG: RoomConfig = Object.freeze({
  ...STARTING_ROOM_SETTINGS,
  recalcIntervalMs: 5_000,
  maxMessageLength: 500,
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
    activeWindowMs: numberOr(env, "ACTIVE_WINDOW_MS", start.activeWindowMs),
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
 * Checks the room settings, as the server does before it starts.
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
  if (!Number.isInteger(rooms.maxMessageLength) || rooms.maxMessageLength < 1) {
    throw new ConfigError(
      `MAX_MESSAGE_LENGTH must be a whole number, 1 or more (got ${String(rooms.maxMessageLength)}).`,
    );
  }
  try {
    checkRoomSettings(rooms);
  } catch (error: unknown) {
    if (error instanceof InvalidParameterError) {
      throw new ConfigError(error.message, { cause: error });
    }
    throw error;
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
