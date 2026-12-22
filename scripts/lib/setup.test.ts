/**
 * Tests of the setup steps, in a temporary folder, with npm and the slot claim
 * replaced, and of its lock and its interrupts.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { liveRecords } from "./live-records.ts";
import { npmCommand } from "./npm.ts";
import { installMarkerPath, setupLockPath } from "./paths.ts";
import { queryCreationTimes, writeRecords } from "./processes.ts";
import { REAL_SETUP_STEPS, runSetup, type SetupSteps } from "./setup.ts";
import { slotEnv } from "./slots.ts";

let root: string;
let lines: string[];
let installs: number;

function steps(overrides: Partial<SetupSteps> = {}): SetupSteps {
  return {
    liveRecords: () => [],
    npmCi: (cwd) => {
      installs++;
      mkdirSync(join(cwd, "node_modules"), { recursive: true });
      return true;
    },
    claimSlot: () => slotEnv(4),
    lockOwnerGone: () => false,
    lockWaitMs: 300,
    log: (line) => {
      lines.push(line);
    },
    interrupts: () => () => undefined,
    ...overrides,
  };
}

/** Leaves the setup lock as a process `pid` would have, taken at `takenAt`. */
function holdLock(pid: number, takenAt: number): void {
  mkdirSync(setupLockPath(root), { recursive: true });
  writeFileSync(
    join(setupLockPath(root), "owner.json"),
    JSON.stringify({ pid, takenAt, token: "someone-else" }),
  );
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "setup-test-"));
  lines = [];
  installs = 0;
  writeFileSync(join(root, "package-lock.json"), '{ "v": 1 }\n');
  writeFileSync(join(root, ".env.example"), "# comments only\n");
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("runSetup", () => {
  it("installs, makes .env and claims a slot, then does nothing again", async () => {
    expect(await runSetup(root, steps())).toEqual(slotEnv(4));
    expect(installs).toBe(1);
    expect(readFileSync(join(root, ".env"), "utf8")).toBe("# comments only\n");
    expect(existsSync(installMarkerPath(root))).toBe(true);

    writeFileSync(join(root, ".env"), "KEEP=1\n");
    await runSetup(root, steps());
    expect(installs).toBe(1);
    expect(readFileSync(join(root, ".env"), "utf8")).toBe("KEEP=1\n");
    expect(lines.join("\n")).toMatch(/skipped/u);
    expect(existsSync(setupLockPath(root))).toBe(false);
  });

  it("installs again when the lockfile changed or node_modules is gone", async () => {
    await runSetup(root, steps());
    writeFileSync(join(root, "package-lock.json"), '{ "v": 2 }\n');
    await runSetup(root, steps());
    expect(installs).toBe(2);
    rmSync(join(root, "node_modules"), { recursive: true });
    await runSetup(root, steps());
    expect(installs).toBe(3);
  });

  it("names the failing step and leaves no install marker after a failed npm ci", async () => {
    await runSetup(root, steps());
    writeFileSync(join(root, "package-lock.json"), '{ "v": 2 }\n');
    await expect(runSetup(root, steps({ npmCi: () => false }))).rejects.toThrow(
      /step "install" failed: npm ci failed/u,
    );
    expect(existsSync(installMarkerPath(root))).toBe(false);
    expect(existsSync(setupLockPath(root))).toBe(false);
  });

  it("refuses while a recorded process may be running, before installing", async () => {
    await expect(
      runSetup(root, steps({ liveRecords: () => ["sandbox (pid 1, alive)"] })),
    ).rejects.toThrow(/step "processes" failed: .*sandbox \(pid 1, alive\)/u);
    expect(installs).toBe(0);
  });

  it("names the slot step when the claim fails", async () => {
    await expect(
      runSetup(
        root,
        steps({
          claimSlot: () => {
            throw new Error("no slot");
          },
        }),
      ),
    ).rejects.toThrow(/step "slot" failed: no slot/u);
  });

  it("names the env step when there is no .env.example", async () => {
    rmSync(join(root, ".env.example"));
    await expect(runSetup(root, steps())).rejects.toThrow(/step "env" failed/u);
  });

  it("stops at the next step when interrupted, and releases its lock", async () => {
    let interrupt = (): void => undefined;
    let unsubscribed = false;
    await expect(
      runSetup(
        root,
        steps({
          interrupts: (handler) => {
            interrupt = handler;
            return () => {
              unsubscribed = true;
            };
          },
          npmCi: (cwd) => {
            installs++;
            mkdirSync(join(cwd, "node_modules"), { recursive: true });
            interrupt();
            return true;
          },
        }),
      ),
    ).rejects.toThrow(/interrupted before step "env"; it was not run/u);
    expect(installs).toBe(1);
    expect(existsSync(join(root, ".env"))).toBe(false);
    expect(existsSync(setupLockPath(root))).toBe(false);
    expect(unsubscribed).toBe(true);
  });
});

describe("the setup lock", () => {
  it("waits for a live holder, naming the lock and the advice, then fails", async () => {
    holdLock(process.pid, Date.now());
    await expect(runSetup(root, steps())).rejects.toThrow(
      /step "lock" failed: The lock .*setup\.lock is held by process [0-9]+.*may be removed by hand/u,
    );
    expect(lines[0]).toMatch(
      /^The lock .*setup\.lock is held by process [0-9]+, taken [0-9]+ s ago .*; waiting\. .*may be removed by hand/u,
    );
    expect(installs).toBe(0);
  });

  it("listens for interrupts only once it holds the lock", async () => {
    holdLock(process.pid, Date.now());
    let subscribed = 0;
    await expect(
      runSetup(
        root,
        steps({
          interrupts: () => {
            subscribed++;
            return () => undefined;
          },
        }),
      ),
    ).rejects.toThrow(/step "lock" failed/u);
    expect(subscribed).toBe(0);
    rmSync(setupLockPath(root), { recursive: true });
    await runSetup(
      root,
      steps({
        interrupts: () => {
          subscribed++;
          return () => undefined;
        },
      }),
    );
    expect(subscribed).toBe(1);
  });

  it("fails at once when the holder no longer runs, and removes nothing", async () => {
    holdLock(4_000_000_000, Date.now());
    const started = Date.now();
    await expect(
      runSetup(
        root,
        steps({
          lockOwnerGone: REAL_SETUP_STEPS.lockOwnerGone,
          lockWaitMs: 60_000,
        }),
      ),
    ).rejects.toThrow(
      /which is no longer running, so the folder is left over/u,
    );
    expect(Date.now() - started).toBeLessThan(30_000);
    expect(readdirSync(setupLockPath(root))).toEqual(["owner.json"]);
    expect(installs).toBe(0);
  }, 60_000);

  it("leaves a lock alone that is not its own when it releases", async () => {
    await runSetup(
      root,
      steps({
        claimSlot: () => {
          rmSync(setupLockPath(root), { recursive: true });
          holdLock(4242, Date.now());
          return slotEnv(4);
        },
      }),
    );
    expect(readdirSync(setupLockPath(root))).toEqual(["owner.json"]);
    expect(
      readFileSync(join(setupLockPath(root), "owner.json"), "utf8"),
    ).toMatch(/someone-else/u);
  });
});

/** The limit for a test that starts PowerShell, which is slow on a busy machine. */
const POWERSHELL_TEST_TIMEOUT_MS = 30_000;

describe("liveRecords", () => {
  const record = (pid: number) => ({
    service: "s",
    pid,
    spawnStartMs: 1_000_000,
    spawnEndMs: 1_000_010,
  });

  it(
    "finds a recorded process that is running, here this test's own",
    () => {
      const times = queryCreationTimes([process.pid]);
      const createdUs = times === "unknown" ? null : times.get(process.pid);
      expect(Number.isSafeInteger(createdUs)).toBe(true);
      const ms = Number(createdUs) / 1000;
      writeRecords(root, [
        { service: "self", pid: process.pid, spawnStartMs: ms, spawnEndMs: ms },
      ]);
      expect(liveRecords(root)).toEqual([
        `self (pid ${String(process.pid)}, alive)`,
      ]);
    },
    POWERSHELL_TEST_TIMEOUT_MS,
  );

  it("reports every record when the system could not be asked", () => {
    writeRecords(root, [record(10), record(20)]);
    expect(liveRecords(root, () => "unknown")).toEqual([
      "s (pid 10, unknown)",
      "s (pid 20, unknown)",
    ]);
  });

  it("reports a record whose creation time the system did not give, and not one that is gone", () => {
    writeRecords(root, [record(10), record(20)]);
    expect(liveRecords(root, () => new Map([[10, null]]))).toEqual([
      "s (pid 10, unknown)",
    ]);
  });

  it("finds none when nothing is recorded", () => {
    expect(liveRecords(root)).toEqual([]);
  });
});

describe("npmCommand", () => {
  it("runs npm's JavaScript entry with this Node, not a .cmd wrapper", () => {
    const [node, npm] = npmCommand();
    expect(node).toBe(process.execPath);
    expect(npm).toMatch(/\.c?js$/u);
  });
});
