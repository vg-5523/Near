/**
 * Tests of the setup steps, in a temporary folder, with npm and the slot claim
 * replaced.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { queryCreationTimes, writeRecords } from "./processes.ts";
import {
  installMarkerPath,
  liveRecords,
  npmCommand,
  runSetup,
  type SetupSteps,
} from "./setup.ts";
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
    log: (line) => {
      lines.push(line);
    },
    ...overrides,
  };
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
  it("installs, makes .env and claims a slot, then does nothing again", () => {
    expect(runSetup(root, steps())).toEqual(slotEnv(4));
    expect(installs).toBe(1);
    expect(readFileSync(join(root, ".env"), "utf8")).toBe("# comments only\n");
    expect(existsSync(installMarkerPath(root))).toBe(true);

    writeFileSync(join(root, ".env"), "KEEP=1\n");
    runSetup(root, steps());
    expect(installs).toBe(1);
    expect(readFileSync(join(root, ".env"), "utf8")).toBe("KEEP=1\n");
    expect(lines.join("\n")).toMatch(/skipped/u);
    expect(existsSync(join(root, ".dev", "setup.lock"))).toBe(false);
  });

  it("installs again when the lockfile changed or node_modules is gone", () => {
    runSetup(root, steps());
    writeFileSync(join(root, "package-lock.json"), '{ "v": 2 }\n');
    runSetup(root, steps());
    expect(installs).toBe(2);
    rmSync(join(root, "node_modules"), { recursive: true });
    runSetup(root, steps());
    expect(installs).toBe(3);
  });

  it("names the failing step and leaves no install marker after a failed npm ci", () => {
    runSetup(root, steps());
    writeFileSync(join(root, "package-lock.json"), '{ "v": 2 }\n');
    expect(() => runSetup(root, steps({ npmCi: () => false }))).toThrow(
      /step "install" failed: npm ci failed/u,
    );
    expect(existsSync(installMarkerPath(root))).toBe(false);
    expect(existsSync(join(root, ".dev", "setup.lock"))).toBe(false);
  });

  it("refuses while a recorded process may be running, before installing", () => {
    expect(() =>
      runSetup(root, steps({ liveRecords: () => ["sandbox (pid 1, alive)"] })),
    ).toThrow(/step "processes" failed: .*sandbox \(pid 1, alive\)/u);
    expect(installs).toBe(0);
  });

  it("names the slot step when the claim fails", () => {
    expect(() =>
      runSetup(
        root,
        steps({
          claimSlot: () => {
            throw new Error("no slot");
          },
        }),
      ),
    ).toThrow(/step "slot" failed: no slot/u);
  });

  it("names the env step when there is no .env.example", () => {
    rmSync(join(root, ".env.example"));
    expect(() => runSetup(root, steps())).toThrow(/step "env" failed/u);
  });
});

describe("liveRecords", () => {
  it("finds a recorded process that is running, here this test's own", () => {
    const times = queryCreationTimes([process.pid]);
    const created = times === "unknown" ? null : times.get(process.pid);
    expect(typeof created).toBe("number");
    const ms = Number(created);
    writeRecords(root, [
      { service: "self", pid: process.pid, spawnStartMs: ms, spawnEndMs: ms },
    ]);
    expect(liveRecords(root)).toEqual([
      `self (pid ${String(process.pid)}, alive)`,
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
