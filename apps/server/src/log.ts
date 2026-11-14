/**
 * The server's logging module: one JSON object per line, with a level, the
 * time, a constant message and fields beside it.
 *
 * It is the only module on the server that writes to the console. Every field
 * named in `NEVER_PRINTED` is dropped wherever it appears, at any depth, as a
 * second guard behind the rule that a line never carries a secret, a position or
 * a message's text. An `Error` in a field is written with its name, message,
 * stack and cause.
 *
 * Owns: the line format, the level threshold and the list of fields never printed.
 */

import type { Clock } from "./clock.ts";

/** The levels, from the most to the least severe. */
export const LOG_LEVELS = ["error", "warn", "info", "debug", "trace"] as const;

/** One of `LOG_LEVELS`. */
export type LogLevel = (typeof LOG_LEVELS)[number];

/** Field names dropped from every line, at any depth. */
export const NEVER_PRINTED: ReadonlySet<string> = new Set([
  "userId",
  "position",
  "lat",
  "lng",
  "text",
  "nickname",
  "auth",
  "token",
]);

/** The fields written beside a message. */
export type LogFields = Readonly<Record<string, unknown>>;

/** Writes log lines. A child carries its parent's fields on every line. */
export interface Logger {
  error(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  info(message: string, fields?: LogFields): void;
  debug(message: string, fields?: LogFields): void;
  trace(message: string, fields?: LogFields): void;
  /** A logger that adds `fields` to every line it writes. */
  child(fields: LogFields): Logger;
}

/** Receives each finished line, without its newline. */
export type LogSink = (line: string) => void;

/** Writes each line to standard output. */
export const stdoutSink: LogSink = (line) => {
  console.log(line);
};

const MAX_DEPTH = 8;

function cleanObject(value: object, depth: number): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (!NEVER_PRINTED.has(key)) {
      out[key] = clean(item, depth + 1);
    }
  }
  return out;
}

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
    return cleanObject(value, depth);
  }
  if (typeof value === "bigint") {
    return value.toString();
  }
  return value;
}

/**
 * Makes the root logger.
 *
 * Lines below `level` are not written. The time on each line comes from `clock`.
 */
export function createLogger(options: {
  readonly clock: Clock;
  readonly level: LogLevel;
  readonly sink: LogSink;
}): Logger {
  const threshold = LOG_LEVELS.indexOf(options.level);

  function make(base: LogFields): Logger {
    function write(level: LogLevel, message: string, fields?: LogFields): void {
      if (LOG_LEVELS.indexOf(level) > threshold) {
        return;
      }
      const cleaned = cleanObject({ ...base, ...fields }, 0);
      options.sink(
        JSON.stringify({
          level,
          time: options.clock.now(),
          msg: message,
          ...cleaned,
        }),
      );
    }
    return {
      error: (message, fields) => {
        write("error", message, fields);
      },
      warn: (message, fields) => {
        write("warn", message, fields);
      },
      info: (message, fields) => {
        write("info", message, fields);
      },
      debug: (message, fields) => {
        write("debug", message, fields);
      },
      trace: (message, fields) => {
        write("trace", message, fields);
      },
      child: (fields) => make({ ...base, ...fields }),
    };
  }

  return make({});
}
