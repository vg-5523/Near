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
 * A waiter calls a lock left over only on evidence: its owner process has
 * ended and the owner file still names the same token afterwards (a holder
 * that releases while it is being asked about is not left over), or the
 * directory has had no owner file for longer than a taker needs to write one.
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
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { ToolError } from "./git.ts";

const OWNER_FILE = "owner.json";
const RETRY_MS = 100;
const MS_PER_S = 1000;

/**
 * How long a lock directory may be without a readable owner file before it is
 * taken for one left by a taker that died between making it and writing the
 * file, which takes it milliseconds.
 */
const OWNERLESS_AGE_MS = 5000;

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
   * Says whether the owner named in the lock has certainly ended, so the caller
   * can fail at once instead of waiting; null when it cannot tell. Asked once
   * per owner token.
   */
  readonly ownerGone?: (owner: LockOwner) => boolean | null;
}

/** A taken lock. */
interface HeldLock {
  /** The lock directory. */
  readonly path: string;
  /**
   * Removes the lock if it is still this holder's; does nothing when the
   * directory is gone or names another holder, or when called again.
   *
   * @throws ToolError naming the path, when the directory is there but its
   * owner file cannot be read, since the lock would then stay for ever.
   */
  readonly release: () => void;
}

/** Blocks this thread for `ms` milliseconds without spinning. */
function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Whether `error` is a file-system error with code `code`. */
function hasCode(error: unknown, code: string): boolean {
  return error instanceof Error && "code" in error && error.code === code;
}

/**
 * Reads a lock's owner file: the owner, "absent" when there is no file (or no
 * directory), or "unreadable" when the file is there but is not an owner.
 */
function readOwner(path: string): LockOwner | "absent" | "unreadable" {
  let text: string;
  try {
    text = readFileSync(join(path, OWNER_FILE), "utf8");
  } catch (error) {
    return hasCode(error, "ENOENT") ? "absent" : "unreadable";
  }
  try {
    const owner: unknown = JSON.parse(text);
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
    // Text that is not JSON is an unreadable owner file.
  }
  return "unreadable";
}

/** Says who holds a lock and for how long, for a message. */
function describeOwner(owner: LockOwner | "absent" | "unreadable"): string {
  if (owner === "absent") {
    return "an owner that has not written its owner file";
  }
  if (owner === "unreadable") {
    return "an owner whose owner file is unreadable";
  }
  const ageS = Math.round((Date.now() - owner.takenAt) / MS_PER_S);
  return `process ${String(owner.pid)}, taken ${String(ageS)} s ago (${new Date(owner.takenAt).toISOString()})`;
}

/** The age of the lock directory in ms, or null when it is gone. */
function directoryAgeMs(path: string): number | null {
  try {
    return Date.now() - statSync(path).mtimeMs;
  } catch {
    // The directory went away while it was looked at.
    return null;
  }
}

/** Makes the lock directory; false when it already exists. */
function tryCreate(path: string): boolean {
  try {
    mkdirSync(path);
    return true;
  } catch (error) {
    if (hasCode(error, "EEXIST")) {
      return false;
    }
    const code =
      error instanceof Error && "code" in error ? String(error.code) : "none";
    throw new ToolError(
      `Could not create the lock ${path} (error code ${code}).`,
      { cause: error },
    );
  }
}

/**
 * Takes the lock at `path`, retrying while another process holds it.
 *
 * @throws ToolError when it is still held after `waitMs`, or at once when it is
 * left over, naming the path, the holder and its age.
 */
export function takeLock(path: string, options: LockOptions): HeldLock {
  mkdirSync(dirname(path), { recursive: true });
  const deadline = Date.now() + options.waitMs;
  const askedTokens = new Set<string>();
  let announced = false;
  while (!tryCreate(path)) {
    const owner = readOwner(path);
    if (owner === "absent" || owner === "unreadable") {
      const age = directoryAgeMs(path);
      if (age !== null && age > OWNERLESS_AGE_MS) {
        throw new ToolError(
          `The lock ${path} has had ${owner === "absent" ? "no owner file" : "an unreadable owner file"} for ${String(Math.round(age / MS_PER_S))} s, so the process that made it died before naming itself and the folder is left over. ${options.advice}`,
        );
      }
    } else if (
      options.ownerGone !== undefined &&
      !askedTokens.has(owner.token)
    ) {
      askedTokens.add(owner.token);
      if (options.ownerGone(owner) === true) {
        const again = readOwner(path);
        if (typeof again === "object" && again.token === owner.token) {
          throw new ToolError(
            `The lock ${path} is held by ${describeOwner(owner)}, which is no longer running, so the folder is left over. ${options.advice}`,
          );
        }
        continue;
      }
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
      const owner = readOwner(path);
      if (owner === "absent" && directoryAgeMs(path) === null) {
        return;
      }
      if (typeof owner === "object" && owner.token !== token) {
        return;
      }
      if (typeof owner !== "object") {
        throw new ToolError(
          `The lock ${path} could not be released: its owner file is ${owner === "absent" ? "missing" : "unreadable"}, so it is not known whose it is. Look at it, and remove it by hand if no process holds it.`,
        );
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
