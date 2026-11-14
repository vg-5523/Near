/**
 * A lock between processes on one machine: a directory made with `mkdir`, which
 * the file system creates for exactly one caller.
 *
 * The directory holds `owner.json`, naming the process that took it, when, and a
 * token only that taker knows, so a person who finds one left over can judge it
 * and `release` removes only a lock that is its own. The tools never remove a
 * lock they did not take: a process that died holding one leaves it for a person
 * to remove by hand, and the failure message says so.
 *
 * Invariants: only the holder's `release` removes the directory, and only once,
 * and only while the owner file still holds the holder's token.
 */

import { randomUUID } from "node:crypto";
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
const MS_PER_S = 1000;

/** What a lock's owner file says. */
export interface LockOwner {
  readonly pid: number;
  /** When it was taken, epoch ms, by the taker's clock. */
  readonly takenAt: number;
  readonly token: string;
}

/** How long to wait for a held lock, and what to say about it. */
interface LockOptions {
  /** How long to keep retrying a held lock; 0 refuses at once. */
  readonly waitMs: number;
  /** One or more sentences every message about a held lock ends with. */
  readonly advice: string;
  /** Called once, with the whole line to show, when the caller will wait. */
  readonly onWait?: (line: string) => void;
  /**
   * Says whether the owner named in the lock is certainly gone, so the caller
   * can fail at once instead of waiting; null when it cannot tell.
   */
  readonly ownerGone?: (owner: LockOwner) => boolean | null;
}

/** A taken lock. */
interface HeldLock {
  /** The lock directory. */
  readonly path: string;
  /** Removes the lock if it is still this holder's. Calling it again does nothing. */
  readonly release: () => void;
}

/** Blocks this thread for `ms` milliseconds without spinning. */
function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Reads a lock's owner file; null when it is absent or unreadable. */
function readOwner(path: string): LockOwner | null {
  try {
    const owner: unknown = JSON.parse(
      readFileSync(join(path, OWNER_FILE), "utf8"),
    );
    if (
      typeof owner === "object" &&
      owner !== null &&
      "pid" in owner &&
      "takenAt" in owner &&
      "token" in owner &&
      typeof owner.pid === "number" &&
      typeof owner.takenAt === "number" &&
      typeof owner.token === "string"
    ) {
      return { pid: owner.pid, takenAt: owner.takenAt, token: owner.token };
    }
  } catch {
    // An absent or damaged owner file is described as such by the caller.
  }
  return null;
}

/** Says who holds a lock and for how long, for a message. */
function describeOwner(owner: LockOwner | null): string {
  if (owner === null) {
    return "an owner whose owner file is absent or unreadable";
  }
  const ageS = Math.round((Date.now() - owner.takenAt) / MS_PER_S);
  return `process ${String(owner.pid)}, taken ${String(ageS)} s ago (${new Date(owner.takenAt).toISOString()})`;
}

/** Makes the lock directory; false when it already exists. */
function tryCreate(path: string): boolean {
  try {
    mkdirSync(path);
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "EEXIST") {
      return false;
    }
    throw new ToolError(`Could not create the lock ${path}.`, {
      cause: error,
    });
  }
}

/**
 * Takes the lock at `path`, retrying while another process holds it.
 *
 * @throws ToolError when it is still held after `waitMs`, or at once when its
 * owner is certainly gone, naming the path, the holder and its age.
 */
export function takeLock(path: string, options: LockOptions): HeldLock {
  mkdirSync(dirname(path), { recursive: true });
  const deadline = Date.now() + options.waitMs;
  let announced = false;
  while (!tryCreate(path)) {
    const owner = readOwner(path);
    if (owner !== null && options.ownerGone?.(owner) === true) {
      throw new ToolError(
        `The lock ${path} is held by ${describeOwner(owner)}, which is no longer running, so the folder is left over. ${options.advice}`,
      );
    }
    if (Date.now() >= deadline) {
      throw new ToolError(
        `The lock ${path} is held by ${describeOwner(owner)}. ${options.advice}`,
      );
    }
    if (!announced && options.onWait !== undefined) {
      options.onWait(
        `The lock ${path} is held by ${describeOwner(owner)}; waiting. ${options.advice}`,
      );
    }
    announced = true;
    sleepSync(RETRY_MS);
  }
  const token = randomUUID();
  try {
    writeFileSync(
      join(path, OWNER_FILE),
      `${JSON.stringify({ pid: process.pid, takenAt: Date.now(), token })}\n`,
    );
  } catch (error) {
    rmSync(join(path, OWNER_FILE), { force: true });
    rmdirSync(path);
    throw new ToolError(`Could not write the owner of the lock ${path}.`, {
      cause: error,
    });
  }
  let released = false;
  return {
    path,
    release: () => {
      if (released) {
        return;
      }
      released = true;
      if (readOwner(path)?.token !== token) {
        return;
      }
      rmSync(join(path, OWNER_FILE), { force: true });
      rmdirSync(path);
    },
  };
}

/**
 * Runs `work` while holding the lock at `path`, and releases it on every exit.
 *
 * @throws ToolError as `takeLock` does; whatever `work` throws.
 */
export function withLock<T>(
  path: string,
  options: LockOptions,
  work: () => T,
): T {
  const lock = takeLock(path, options);
  try {
    return work();
  } finally {
    lock.release();
  }
}
