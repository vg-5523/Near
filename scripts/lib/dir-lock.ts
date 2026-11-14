/**
 * A lock between processes on one machine: a directory made with `mkdir`, which
 * the file system creates for exactly one caller.
 *
 * The directory holds `owner.json`, naming the process that took it and when, so
 * a person who finds one left over can judge it. The tools never remove a lock
 * they did not take: a process that died holding one leaves it for a person to
 * remove by hand, and the failure message says so.
 *
 * Invariants: only the holder's `release` removes the directory, and only once.
 */

import {
  mkdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { ToolError } from "./git.ts";

const OWNER_FILE = "owner.json";
const RETRY_MS = 100;

/** How long to wait for a held lock, and what to say about it. */
export interface LockOptions {
  /** How long to keep retrying a held lock; 0 refuses at once. */
  readonly waitMs: number;
  /** One or more sentences the failure message ends with: what a person may do. */
  readonly advice: string;
  /** Called once, when the lock is first found held and the caller will wait. */
  readonly onWait?: (holder: string) => void;
}

/** A taken lock. */
export interface HeldLock {
  /** The lock directory. */
  readonly path: string;
  /** Removes the lock. Calling it again does nothing. */
  readonly release: () => void;
}

/** Blocks this thread for `ms` milliseconds without spinning. */
function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/**
 * Says who holds the lock at `path` and for how long, for a message.
 *
 * Reads the owner file without trusting it: a lock being taken may not have
 * written it yet, and a damaged one is reported as such.
 */
export function describeHolder(path: string, now: number = Date.now()): string {
  let raw: string;
  try {
    raw = readFileSync(join(path, OWNER_FILE), "utf8");
  } catch {
    return "an owner that has not written its owner file";
  }
  try {
    const owner: unknown = JSON.parse(raw);
    if (
      typeof owner === "object" &&
      owner !== null &&
      "pid" in owner &&
      "takenAt" in owner &&
      typeof owner.pid === "number" &&
      typeof owner.takenAt === "number"
    ) {
      const ageS = Math.round((now - owner.takenAt) / 1000);
      return `process ${String(owner.pid)}, taken ${String(ageS)} s ago (${new Date(owner.takenAt).toISOString()})`;
    }
  } catch {
    // An unreadable owner file is described below.
  }
  return `an owner whose ${OWNER_FILE} is unreadable`;
}

/**
 * Takes the lock at `path`, retrying while another process holds it.
 *
 * @throws ToolError when it is still held after `waitMs`, naming the path, the
 * holder and its age.
 */
export function takeLock(path: string, options: LockOptions): HeldLock {
  mkdirSync(dirname(path), { recursive: true });
  const deadline = Date.now() + options.waitMs;
  let announced = false;
  for (;;) {
    try {
      mkdirSync(path);
      break;
    } catch (error) {
      if (!(error instanceof Error) || !("code" in error)) {
        throw error;
      }
      if (error.code !== "EEXIST") {
        throw new ToolError(`Could not create the lock ${path}.`, {
          cause: error,
        });
      }
    }
    if (Date.now() >= deadline) {
      throw new ToolError(
        `The lock ${path} is held by ${describeHolder(path)}. ${options.advice}`,
      );
    }
    if (!announced && options.onWait !== undefined) {
      options.onWait(describeHolder(path));
    }
    announced = true;
    sleepSync(RETRY_MS);
  }
  writeFileSync(
    join(path, OWNER_FILE),
    `${JSON.stringify({ pid: process.pid, takenAt: Date.now() })}\n`,
  );
  let released = false;
  return {
    path,
    release: () => {
      if (!released) {
        released = true;
        rmSync(join(path, OWNER_FILE), { force: true });
        rmdirSync(path);
      }
    },
  };
}
