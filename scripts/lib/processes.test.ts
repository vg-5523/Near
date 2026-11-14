/**
 * Tests of the process records, the alive decision, the descendant walk and the
 * stop call. The real ones act only on processes this test starts, and end
 * them by the ids the test holds if an assertion fails first.
 */

import { spawn, type ChildProcess } from "node:child_process";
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
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ToolError } from "./git.ts";
import { recordsPath } from "./paths.ts";
import {
  dropRecord,
  processEndedSince,
  processState,
  queryCreationTimes,
  readRecords,
  selectTreeFromTable,
  spawnRecorded,
  stopRecorded,
  waitUntilGone,
  writeRecords,
  type ProcessRecord,
} from "./processes.ts";

const RECORD: ProcessRecord = {
  service: "x",
  pid: 100,
  spawnStartMs: 1_000_000,
  spawnEndMs: 1_000_050,
};

/** Epoch µs for an epoch ms. */
const us = (ms: number) => ms * 1000;

let base: string;

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), "processes-test-"));
});

afterEach(() => {
  rmSync(base, { recursive: true, force: true });
});

/** Resolves when `child` has exited. */
function exited(child: ChildProcess): Promise<void> {
  return new Promise((resolve) => {
    if (child.exitCode !== null || child.signalCode !== null) {
      resolve();
    } else {
      child.once("exit", () => {
        resolve();
      });
    }
  });
}

describe("queryCreationTimes", () => {
  it("reads this process's creation time the same twice, near its start", () => {
    const startedUs = us(Date.now() - process.uptime() * 1000);
    const first = queryCreationTimes([process.pid]);
    const second = queryCreationTimes([process.pid]);
    expect(first).not.toBe("unknown");
    expect(second).toEqual(first);
    const created = first === "unknown" ? null : first.get(process.pid);
    expect(Number.isSafeInteger(created)).toBe(true);
    expect(Math.abs(Number(created) - startedUs)).toBeLessThan(us(3000));
  });

  it("leaves out an id no process has", () => {
    const times = queryCreationTimes([process.pid, 4_000_000_000]);
    expect(times === "unknown" ? null : [...times.keys()]).toEqual([
      process.pid,
    ]);
  });
});

describe("processEndedSince", () => {
  it("says this process has not ended since it started", () => {
    expect(processEndedSince(process.pid, Date.now())).toBe(false);
  });

  it("says a process created after the time asked about is not the one meant", () => {
    expect(processEndedSince(process.pid, 1_000_000)).toBe(true);
  });

  it("says an id no process has has ended", () => {
    expect(processEndedSince(4_000_000_000, Date.now())).toBe(true);
  });
});

describe("processState", () => {
  it("is alive when the id exists and was created in the window", () => {
    expect(processState(RECORD, new Map([[100, us(1_000_020)]]))).toBe("alive");
    expect(processState(RECORD, new Map([[100, us(999_000)]]))).toBe("alive");
    expect(processState(RECORD, new Map([[100, us(1_001_050)]]))).toBe("alive");
  });

  it("is gone when no process has the id", () => {
    expect(processState(RECORD, new Map([[101, us(1_000_020)]]))).toBe("gone");
  });

  it("is reused when the id's process was created outside the window", () => {
    expect(processState(RECORD, new Map([[100, us(999_000) - 1]]))).toBe(
      "reused",
    );
    expect(processState(RECORD, new Map([[100, us(1_001_050) + 1]]))).toBe(
      "reused",
    );
  });

  it("is unknown when the system could not be asked or gave no time", () => {
    expect(processState(RECORD, "unknown")).toBe("unknown");
    expect(processState(RECORD, new Map([[100, null]]))).toBe("unknown");
  });
});

describe("the descendant walk", () => {
  const table = [
    { pid: 100, parent: 1, createdUs: us(1_000_020) },
    { pid: 200, parent: 100, createdUs: us(1_000_500) },
    { pid: 300, parent: 200, createdUs: us(1_000_900) },
    // Its parent id matches the root, but it is older than the root: its
    // parent was another process that had id 100 before.
    { pid: 400, parent: 100, createdUs: us(999_000) },
    { pid: 500, parent: 400, createdUs: us(1_000_800) },
    { pid: 600, parent: 7, createdUs: us(1_000_600) },
    { pid: 700, parent: 100, createdUs: null },
    // Created at the same instant as the root: not after it.
    { pid: 800, parent: 100, createdUs: us(1_000_020) },
  ];

  it("accepts the root and each child created after its parent", () => {
    const selection = selectTreeFromTable(table, RECORD);
    expect(selection?.verdict).toBe("alive");
    expect(selection?.accepted.map(({ pid }) => pid)).toEqual([100, 200, 300]);
  });

  it("stops nothing when the root's id was reused", () => {
    const reused = table.map((row) =>
      row.pid === 100 ? { ...row, createdUs: us(990_000) } : row,
    );
    expect(selectTreeFromTable(reused, RECORD)).toEqual({
      verdict: "reused",
      accepted: [],
    });
  });

  it("stops nothing when the root is gone", () => {
    expect(
      selectTreeFromTable(
        table.filter(({ pid }) => pid !== 100),
        RECORD,
      ),
    ).toEqual({ verdict: "gone", accepted: [] });
  });

  it("is unknown, never reused, when the root has no creation time", () => {
    const timeless = table.map((row) =>
      row.pid === 100 ? { ...row, createdUs: null } : row,
    );
    expect(selectTreeFromTable(timeless, RECORD)).toEqual({
      verdict: "unknown",
      accepted: [],
    });
  });
});

describe("the records file", () => {
  it("refuses a file that is not JSON, and one that is not a list of records", () => {
    mkdirSync(join(base, ".dev"));
    writeFileSync(recordsPath(base), "{ not json");
    expect(() => readRecords(base)).toThrow(/cannot be read/u);
    writeFileSync(recordsPath(base), JSON.stringify([{ pid: 1 }]));
    expect(() => readRecords(base)).toThrow(
      /is not a list of process records/u,
    );
    expect(() => readRecords(base)).toThrow(ToolError);
  });

  it("drops a record only when its id and its spawn times match", () => {
    const later = { ...RECORD, spawnStartMs: 2_000_000, spawnEndMs: 2_000_010 };
    writeRecords(base, [RECORD, later]);
    dropRecord(base, { ...RECORD, spawnStartMs: 5 });
    expect(readRecords(base)).toEqual([RECORD, later]);
    dropRecord(base, RECORD);
    expect(readRecords(base)).toEqual([later]);
  });

  it("loses no change when two processes change the records at once", async () => {
    const records = Array.from({ length: 40 }, (_, index) => ({
      ...RECORD,
      pid: 1000 + index,
    }));
    writeRecords(base, records);
    const script = join(base, "drop.ts");
    writeFileSync(
      script,
      [
        `import { dropRecord } from ${JSON.stringify(pathToFileURL(join(import.meta.dirname, "processes.ts")).href)};`,
        "const [root, first] = process.argv.slice(2);",
        "for (let index = Number(first); index < Number(first) + 20; index++) {",
        `  dropRecord(root, { ...${JSON.stringify(RECORD)}, pid: 1000 + index });`,
        "}",
      ].join("\n"),
    );
    const children = ["0", "20"].map((first) =>
      spawn(process.execPath, [script, base, first], { stdio: "ignore" }),
    );
    try {
      await Promise.all(children.map(exited));
      expect(children.map(({ exitCode }) => exitCode)).toEqual([0, 0]);
      expect(readRecords(base)).toEqual([]);
    } finally {
      for (const child of children) {
        child.kill();
      }
    }
  }, 30_000);

  it("ends the child and names its id when the record cannot be written", async () => {
    mkdirSync(`${recordsPath(base)}.${String(process.pid)}.tmp`, {
      recursive: true,
    });
    let error: unknown;
    try {
      spawnRecorded(
        base,
        "unrecordable",
        process.execPath,
        ["-e", "setInterval(() => {}, 1000)"],
        { stdio: "ignore", windowsHide: true },
      );
    } catch (thrown) {
      error = thrown;
    }
    expect(error).toBeInstanceOf(ToolError);
    const message = error instanceof Error ? error.message : "";
    expect(message).toMatch(
      /unrecordable \(pid ([0-9]+)\) was started but its record could not be written, so it was ended/u,
    );
    const pid = Number(/pid ([0-9]+)/u.exec(message)?.[1]);
    const deadline = Date.now() + 5000;
    let times = queryCreationTimes([pid]);
    try {
      while (times !== "unknown" && times.has(pid) && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        times = queryCreationTimes([pid]);
      }
      expect(times !== "unknown" && times.has(pid)).toBe(false);
    } finally {
      // The id the tool reported for the child this test made it start.
      if (times !== "unknown" && times.has(pid)) {
        process.kill(pid);
      }
    }
  }, 30_000);
});

describe("spawnRecorded and stopRecorded, on processes this test starts", () => {
  it("records in the same tick, then stops the tree and nothing else", async () => {
    const childPidFile = join(base, "child.pid");
    const parentScript = join(base, "parent.mjs");
    writeFileSync(
      parentScript,
      [
        'import { spawn } from "node:child_process";',
        'import { writeFileSync } from "node:fs";',
        'const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });',
        "writeFileSync(process.argv[2], String(child.pid));",
        "setInterval(() => {}, 1000);",
      ].join("\n"),
    );
    const bystander = spawn(
      process.execPath,
      ["-e", "setInterval(() => {}, 1000)"],
      { stdio: "ignore" },
    );
    let parent: ChildProcess | null = null;
    let childPid: number | null = null;
    let stopped = false;
    try {
      const spawned = spawnRecorded(
        base,
        "tree",
        process.execPath,
        [parentScript, childPidFile],
        { stdio: "ignore", windowsHide: true },
      );
      parent = spawned.child;
      const { record } = spawned;
      expect(readRecords(base)).toEqual([record]);
      const deadline = Date.now() + 10_000;
      while (!existsSync(childPidFile) && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      childPid = Number(readFileSync(childPidFile, "utf8"));
      expect(processState(record, queryCreationTimes([record.pid]))).toBe(
        "alive",
      );

      const report = stopRecorded(record);
      stopped = true;
      expect(report.verdict).toBe("stopped");
      // Windows may add a console host under a process: it is a descendant too.
      const ids = report.processes.map(({ pid }) => pid);
      expect(ids[0]).toBe(record.pid);
      expect(ids).toContain(childPid);
      expect(
        report.processes.filter(({ outcome }) => outcome === "failed"),
      ).toEqual([]);
      expect(report.processes[0]?.outcome).toBe("stopped");
      expect(report.unreadLines).toEqual([]);
      expect(await waitUntilGone(report.processes, 5000)).toEqual([]);

      const bystanderPid = bystander.pid ?? -1;
      const times = queryCreationTimes([bystanderPid]);
      expect(times !== "unknown" && times.has(bystanderPid)).toBe(true);
      expect(stopRecorded(record).verdict).toBe("gone");
    } finally {
      bystander.kill();
      if (!stopped) {
        parent?.kill();
        if (childPid !== null && Number.isSafeInteger(childPid)) {
          process.kill(childPid);
        }
      }
    }
  }, 30_000);
});
