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
 *
 * Owns: the environment names and how each is validated.
 */

import { LOG_LEVELS, type LogLevel } from "./log.ts";

/** The server's settings. */
export interface ServerConfig {
  readonly port: number;
  readonly slot: number | null;
  readonly logLevel: LogLevel;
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

  return { port, slot, logLevel: rawLevel };
}

/**
 * Reads the settings from this process's environment.
 *
 * @throws ConfigError as `parseConfig` does.
 */
export function loadConfig(): ServerConfig {
  return parseConfig(process.env);
}
