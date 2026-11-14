/**
 * The app's logging module: a level, a constant message and fields beside it,
 * written to the console.
 *
 * It is the only module in the app that writes to the console. Every field
 * named in the protocol's `NEVER_LOGGED_FIELDS` is dropped wherever it appears,
 * at any depth, as a second guard behind the rule that a line never carries a
 * secret, a position or a message's text.
 *
 * Owns: the line format and which levels are written.
 */

import { NEVER_LOGGED_FIELDS } from "@proximity/shared/protocol";

/** The levels, from the most to the least severe. */
type LogLevel = "error" | "warn" | "info" | "debug";

/** The fields written beside a message. */
export type LogFields = Readonly<Record<string, unknown>>;

/** Writes log lines. A child carries its parent's fields on every line. */
export interface Logger {
  error(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  info(message: string, fields?: LogFields): void;
  debug(message: string, fields?: LogFields): void;
  /** A logger that adds `fields` to every line it writes. */
  child(fields: LogFields): Logger;
}

const MAX_DEPTH = 8;

function clean(value: unknown, depth: number): unknown {
  if (depth > MAX_DEPTH) {
    return "[too deep]";
  }
  if (value instanceof Error) {
    return {
      name: value.name,
      message: value.message,
      stack: value.stack ?? null,
      cause: value.cause === undefined ? null : clean(value.cause, depth + 1),
    };
  }
  if (Array.isArray(value)) {
    return value.map((item: unknown) => clean(item, depth + 1));
  }
  if (typeof value === "object" && value !== null) {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (!NEVER_LOGGED_FIELDS.has(key)) {
        out[key] = clean(item, depth + 1);
      }
    }
    return out;
  }
  return value;
}

function write(level: LogLevel, message: string, fields: LogFields): void {
  const cleaned = clean(fields, 0);
  switch (level) {
    case "error":
      console.error(message, cleaned);
      return;
    case "warn":
      console.warn(message, cleaned);
      return;
    case "info":
      console.info(message, cleaned);
      return;
    case "debug":
      console.debug(message, cleaned);
      return;
  }
}

function make(base: LogFields): Logger {
  return {
    error: (message, fields) => {
      write("error", message, { ...base, ...fields });
    },
    warn: (message, fields) => {
      write("warn", message, { ...base, ...fields });
    },
    info: (message, fields) => {
      write("info", message, { ...base, ...fields });
    },
    debug: (message, fields) => {
      write("debug", message, { ...base, ...fields });
    },
    child: (fields) => make({ ...base, ...fields }),
  };
}

/** The app's root logger. Each module takes a child of it. */
export const log: Logger = make({});
