/**
 * Tests of the process records, the alive decision, the descendant walk and the
 * stop call. The real ones act only on processes this test starts.
 */

import { spawn } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  processState,
  queryCreationTimes,
  readRecords,
  recordsPath,
  selectTreeFromTable,
  spawnRecorded,
  stopRecorded,
  waitUntilGone,
  type ProcessRecord,
} from "./processes.ts";

const RECORD: ProcessRecord = {
  service: "x",
  pid: 100,
  spawnStartMs: 1_000_000,
  spawnEndMs: 1_000_050,
};

let base: string;

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), "processes-test-"));
});

afterEach(() => {
  rmSync(base, { recursive: true, force: true });
});

describe("queryCreationTimes", () => {
  it("reads this process's creation time the same twice, near its start", () => {
    const startedMs = Date.now() - process.uptime() * 1000;
    const first = queryCreationTimes([process.pid]);
    const second = queryCreationTimes([process.pid]);
    expect(first).not.toBe("unknown");
    expect(second).toEqual(first);
    const created = first === "unknown" ? null : first.get(process.pid);
    expect(typeof created).toBe("number");
    expect(Math.abs(Number(created) - startedMs)).toBeLessThan(3000);
  });

  it("leaves out an id no process has", () => {
    const times = queryCreationTimes([process.pid, 4_000_000_000]);
    expect(times === "unknown" ? null : [...times.keys()]).toEqual([
      process.pid,
    ]);
  });
});

describe("processState", () => {
  it("is alive when the id exists and was created in the window", () => {
    expect(processState(RECORD, new Map([[100, 1_000_020]]))).toBe("alive");
    expect(processState(RECORD, new Map([[100, 999_100]]))).toBe("alive");
    expect(processState(RECORD, new Map([[100, 1_001_040]]))).toBe("alive");
  });

  it("is gone when no process has the id", () => {
    expect(processState(RECORD, new Map([[101, 1_000_020]]))).toBe("gone");
  });

  it("is reused when the id's process was created outside the window", () => {
    expect(processState(RECORD, new Map([[100, 998_900]]))).toBe("reused");
    expect(processState(RECORD, new Map([[100, 1_001_100]]))).toBe("reused");
  });

  it("is unknown when the system could not be asked or gave no time", () => {
    expect(processState(RECORD, "unknown")).toBe("unknown");
    expect(processState(RECORD, new Map([[100, null]]))).toBe("unknown");
  });
});

describe("the descendant walk", () => {
  const us = (ms: number) => ms * 1000;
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
    try {
      const { record } = spawnRecorded(
        base,
        "tree",
        process.execPath,
        [parentScript, childPidFile],
        { stdio: "ignore", windowsHide: true },
      );
      expect(readRecords(base)).toEqual([record]);
      const deadline = Date.now() + 10_000;
      while (!existsSync(childPidFile) && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      const childPid = Number(readFileSync(childPidFile, "utf8"));
      expect(processState(record, queryCreationTimes([record.pid]))).toBe(
        "alive",
      );

      const report = stopRecorded(record);
      expect(report.verdict).toBe("stopped");
      // Windows may add a console host under a process: it is a descendant too.
      const stopped = report.processes.map(({ pid }) => pid);
      expect(stopped[0]).toBe(record.pid);
      expect(stopped).toContain(childPid);
      expect(
        report.processes.filter(({ outcome }) => outcome === "failed"),
      ).toEqual([]);
      expect(report.processes[0]?.outcome).toBe("stopped");
      expect(await waitUntilGone(report.processes, 5000)).toEqual([]);

      const bystanderPid = bystander.pid ?? -1;
      const times = queryCreationTimes([bystanderPid]);
      expect(times !== "unknown" && times.has(bystanderPid)).toBe(true);
      expect(stopRecorded(record).verdict).toBe("gone");
      expect(existsSync(recordsPath(base))).toBe(true);
    } finally {
      bystander.kill();
    }
  }, 30_000);
});
