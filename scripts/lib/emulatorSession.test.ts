/**
 * Tests of what the dev tools leave on an emulator: the record `dev:start`
 * keeps of the ports it reversed, and the close `dev:stop` and a failed open
 * run, against a made-up `adb` in this test's own temporary folder.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { adbLimitMs, type AdbResult, type AdbRunner } from "./emulator.ts";
import {
  closeEmulatorSessions,
  openRecorded,
  readEmulatorSessions,
  stopWithEmulators,
  type SessionDeps,
} from "./emulatorSession.ts";

let root: string;
let lines: string[];

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "emulator-session-test-"));
  lines = [];
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

const ok = (stdout = ""): AdbResult => ({ status: 0, stdout, stderr: "" });

function fakeAdb(rules: Readonly<Record<string, AdbResult>> = {}): {
  readonly adb: AdbRunner;
  readonly calls: string[];
} {
  const calls: string[] = [];
  const adb: AdbRunner = (args) => {
    const joined = args.join(" ");
    calls.push(joined);
    const key = Object.keys(rules).find((k) => joined.startsWith(k));
    return key === undefined ? ok() : (rules[key] ?? ok());
  };
  return { adb, calls };
}

function deps(
  adb: AdbRunner,
  serverProblem: string | null = null,
): SessionDeps & { readonly asked: string[] } {
  const asked: string[] = [];
  return {
    adbAt: (path) => {
      asked.push(path);
      return adb;
    },
    serverProblem: () => Promise.resolve(serverProblem),
    log: (line) => {
      lines.push(line);
    },
    asked,
  };
}

const OPEN = {
  serial: "emulator-5554",
  adbPath: "C:\\Sdk\\platform-tools\\adb.exe",
  appPort: 8101,
  serverPort: 3101,
};

describe("what dev:start leaves on an emulator, and dev:stop closes", () => {
  it("records the serial and the ports before reversing, and keeps them after a good open", async () => {
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 shell dumpsys": ok("versionName=58.0.5\n"),
    });
    await openRecorded(
      root,
      {
        target: { serial: "emulator-5554", hasExpoGo: true },
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      },
      OPEN.adbPath,
      deps(adb),
    );
    expect(calls).toContain("-s emulator-5554 reverse tcp:8101 tcp:8101");
    expect(readEmulatorSessions(root)).toEqual([
      { serial: "emulator-5554", adbPath: OPEN.adbPath, ports: [8101, 3101] },
    ]);
  });

  it("leaves no rule and no record when the open fails after a reverse", async () => {
    const { adb, calls } = fakeAdb({
      "-s emulator-5554 shell am start -a": {
        status: 1,
        stdout: "",
        stderr: "Error: no activity",
      },
    });
    await expect(
      openRecorded(
        root,
        {
          target: { serial: "emulator-5554", hasExpoGo: true },
          appPort: 8101,
          serverPort: 3101,
          expoGoApk: null,
          adb,
          log: () => undefined,
        },
        OPEN.adbPath,
        deps(adb),
      ),
    ).rejects.toThrow(/Opening the app on emulator-5554 failed/u);
    const reversed = calls.indexOf(
      "-s emulator-5554 reverse tcp:3101 tcp:3101",
    );
    const removed = [
      "-s emulator-5554 reverse --remove tcp:8101",
      "-s emulator-5554 reverse --remove tcp:3101",
    ].map((call) => calls.indexOf(call));
    expect(reversed).toBeGreaterThanOrEqual(0);
    for (const index of removed) {
      expect(index).toBeGreaterThan(reversed);
    }
    expect(readEmulatorSessions(root)).toEqual([]);
  });

  it("closes the app and removes exactly its own two rules, never every rule", async () => {
    const { adb, calls } = fakeAdb();
    await openRecorded(
      root,
      {
        target: { serial: "emulator-5554", hasExpoGo: true },
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      },
      OPEN.adbPath,
      deps(adb),
    );
    calls.length = 0;
    const using = deps(adb);
    expect(await closeEmulatorSessions(root, using)).toBe(true);
    expect(calls).toEqual([
      "-s emulator-5554 shell am force-stop host.exp.exponent",
      "-s emulator-5554 reverse --remove tcp:8101",
      "-s emulator-5554 reverse --remove tcp:3101",
    ]);
    expect(using.asked).toEqual([OPEN.adbPath]);
    expect(readEmulatorSessions(root)).toEqual([]);
  });

  it("takes a rule that is already gone as removed", async () => {
    const { adb } = fakeAdb({
      "-s emulator-5554 reverse --remove tcp:8101": {
        status: 1,
        stdout: "",
        stderr: "adb: error: listener 'tcp:8101' not found",
      },
    });
    await openRecorded(
      root,
      {
        target: { serial: "emulator-5554", hasExpoGo: true },
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      },
      OPEN.adbPath,
      deps(adb),
    );
    expect(await closeEmulatorSessions(root, deps(adb))).toBe(true);
    expect(readEmulatorSessions(root)).toEqual([]);
  });

  it("runs no adb command when nothing was opened on an emulator, as for a phone", async () => {
    const { adb, calls } = fakeAdb();
    const using = deps(adb);
    expect(await closeEmulatorSessions(root, using)).toBe(true);
    expect(calls).toEqual([]);
    expect(using.asked).toEqual([]);
  });
});

describe("dev:stop with emulators", () => {
  it("closes on the emulator before the services stop", async () => {
    const order: string[] = [];
    expect(
      await stopWithEmulators(
        [],
        () => {
          order.push("close");
          return Promise.resolve(true);
        },
        () => {
          order.push("stop");
          return Promise.resolve(true);
        },
      ),
    ).toBe(true);
    expect(order).toEqual(["close", "stop"]);
  });

  it("does not close on the emulator for a stop of the sandbox alone", async () => {
    const order: string[] = [];
    await stopWithEmulators(
      ["sandbox"],
      () => {
        order.push("close");
        return Promise.resolve(true);
      },
      () => {
        order.push("stop");
        return Promise.resolve(true);
      },
    );
    expect(order).toEqual(["stop"]);
  });

  it("still stops the services when the emulator cannot be reached, says so, and keeps the record", async () => {
    const { adb, calls } = fakeAdb();
    await openRecorded(
      root,
      {
        target: { serial: "emulator-5554", hasExpoGo: true },
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb,
        log: () => undefined,
      },
      OPEN.adbPath,
      deps(adb),
    );
    calls.length = 0;
    let stopped = false;
    const result = await stopWithEmulators(
      [],
      () =>
        closeEmulatorSessions(
          root,
          deps(adb, "the adb server accepts connections but does not answer"),
        ),
      () => {
        stopped = true;
        return Promise.resolve(true);
      },
    );
    expect(stopped).toBe(true);
    expect(result).toBe(false);
    expect(calls).toEqual([]);
    expect(lines.join("\n")).toMatch(
      /emulator-5554: could not close what dev:start opened, since the adb server accepts connections but does not answer\. Its reverse rules for ports 8101 and 3101 may remain[\s\S]*adb -s emulator-5554 reverse --remove tcp:8101/u,
    );
    expect(readEmulatorSessions(root).length).toBe(1);
  });

  it("drops the record of an emulator that is no longer running, whose rules went with it", async () => {
    const { adb } = fakeAdb({
      "-s emulator-5554 shell am force-stop": {
        status: 1,
        stdout: "",
        stderr: "adb: device 'emulator-5554' not found",
      },
    });
    await openRecorded(
      root,
      {
        target: { serial: "emulator-5554", hasExpoGo: true },
        appPort: 8101,
        serverPort: 3101,
        expoGoApk: null,
        adb: fakeAdb().adb,
        log: () => undefined,
      },
      OPEN.adbPath,
      deps(fakeAdb().adb),
    );
    expect(await closeEmulatorSessions(root, deps(adb))).toBe(true);
    expect(readEmulatorSessions(root)).toEqual([]);
    expect(lines.join("\n")).toMatch(/emulator-5554 is not running/u);
  });
});

describe("the time limit on adb commands", () => {
  it("gives an install five minutes and every other command thirty seconds", () => {
    expect(adbLimitMs(["-s", "emulator-5554", "install", "go.apk"])).toBe(
      300_000,
    );
    expect(adbLimitMs(["devices"])).toBe(30_000);
    expect(
      adbLimitMs(["-s", "emulator-5554", "reverse", "tcp:8101", "tcp:8101"]),
    ).toBe(30_000);
  });
});
