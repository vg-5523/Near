/**
 * Tests of the directory lock: when a held lock is called left over, and when
 * it is not; what `release` removes; and what a failure says.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { takeLock, type LockOwner } from "./dir-lock.ts";

let base: string;
let lock: string;

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), "dir-lock-test-"));
  lock = join(base, "the.lock");
});

afterEach(() => {
  rmSync(base, { recursive: true, force: true });
});

/** Leaves the lock as another process would have, with `token`. */
function holdAs(token: string, pid = 4242): void {
  mkdirSync(lock, { recursive: true });
  writeFileSync(
    join(lock, "owner.json"),
    JSON.stringify({ pid, takenAt: Date.now(), token }),
  );
}

const ADVICE = "Remove it by hand if no process holds it.";

describe("takeLock on a held lock", () => {
  it("takes the lock when its holder released it while being asked about", () => {
    holdAs("theirs");
    const asked: string[] = [];
    const taken = takeLock(lock, {
      waitMs: 5000,
      advice: ADVICE,
      ownerGone: (owner: LockOwner) => {
        asked.push(owner.token);
        rmSync(lock, { recursive: true });
        return true;
      },
    });
    expect(asked).toEqual(["theirs"]);
    expect(readdirSync(lock)).toEqual(["owner.json"]);
    taken.release();
    expect(existsSync(lock)).toBe(false);
  });

  it("fails at once when the holder has ended and its token is still there", () => {
    holdAs("theirs");
    const started = Date.now();
    expect(() =>
      takeLock(lock, {
        waitMs: 60_000,
        advice: ADVICE,
        ownerGone: () => true,
      }),
    ).toThrow(
      /held by process 4242, .*which is no longer running, so the folder is left over\. Remove it by hand/u,
    );
    expect(Date.now() - started).toBeLessThan(5000);
    expect(readdirSync(lock)).toEqual(["owner.json"]);
  });

  it("asks about each holder once, not on every retry", () => {
    holdAs("theirs");
    let asked = 0;
    expect(() =>
      takeLock(lock, {
        waitMs: 500,
        advice: ADVICE,
        ownerGone: () => {
          asked++;
          return false;
        },
      }),
    ).toThrow(/held by process 4242/u);
    expect(asked).toBe(1);
  });

  it("fails at once on a directory left with no owner file", () => {
    mkdirSync(lock);
    const old = new Date(Date.now() - 60_000);
    utimesSync(lock, old, old);
    const started = Date.now();
    expect(() => takeLock(lock, { waitMs: 60_000, advice: ADVICE })).toThrow(
      /has had no owner file for [0-9]+ s, so the process that made it died before naming itself and the folder is left over\. Remove it by hand/u,
    );
    expect(Date.now() - started).toBeLessThan(5000);
    expect(existsSync(lock)).toBe(true);
  });

  it("waits on a directory whose owner file may still be being written", () => {
    mkdirSync(lock);
    expect(() => takeLock(lock, { waitMs: 300, advice: ADVICE })).toThrow(
      /is held by an owner that has not written its owner file\./u,
    );
  });

  it("names the error code when the lock cannot be created", () => {
    expect(() =>
      takeLock(join(base, "bad<name"), { waitMs: 0, advice: ADVICE }),
    ).toThrow(/Could not create the lock .*bad<name \(error code E[A-Z]+\)\./u);
  });
});

describe("release", () => {
  it("leaves a lock that names another holder", () => {
    const taken = takeLock(lock, { waitMs: 0, advice: ADVICE });
    rmSync(lock, { recursive: true });
    holdAs("theirs");
    taken.release();
    expect(readdirSync(lock)).toEqual(["owner.json"]);
  });

  it("does nothing when the lock is gone", () => {
    const taken = takeLock(lock, { waitMs: 0, advice: ADVICE });
    rmSync(lock, { recursive: true });
    expect(() => {
      taken.release();
    }).not.toThrow();
  });

  it("throws, naming the path, when the owner file cannot be read", () => {
    const taken = takeLock(lock, { waitMs: 0, advice: ADVICE });
    rmSync(join(lock, "owner.json"));
    expect(() => {
      taken.release();
    }).toThrow(
      /The lock .*the\.lock could not be released: its owner file is missing/u,
    );
    writeFileSync(join(lock, "owner.json"), "{ not json");
    const again = takeLock(join(base, "other.lock"), {
      waitMs: 0,
      advice: ADVICE,
    });
    writeFileSync(join(base, "other.lock", "owner.json"), "{ not json");
    expect(() => {
      again.release();
    }).toThrow(
      /other\.lock could not be released: its owner file is unreadable/u,
    );
  });
});
