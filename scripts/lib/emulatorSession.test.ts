/**
 * Tests of what the dev tools leave on an emulator: the record `dev:start`
 * keeps of the ports it reversed, and the close `dev:stop` and a failed open
 * run, against a made-up `adb` in this test's own temporary folder, and the
 * real server check against a made-up `adb` server.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { adbLimitMs, type AdbResult, type AdbRunner } from "./emulator.ts";
import {
  removeEmulatorRules,
  forgetEmulatorSessions,
  openRecorded,
  readEmulatorSessions,
  realSessionDeps,
  stopWithEmulators,
  type SessionDeps,
} from "./emulatorSession.ts";
import { emulatorSessionsPath } from "./paths.ts";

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
const log = (line: string) => {
  lines.push(line);
};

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
    log,
    asked,
  };
}

const ADB_PATH = "C:\\Sdk\\platform-tools\\adb.exe";

function openInput(adb: AdbRunner) {
  return {
    target: { serial: "emulator-5554", hasExpoGo: true },
    appPort: 8101,
    serverPort: 3101,
    expoGoApk: null,
    adb,
    log: () => undefined,
  };
}

/** Opens the app with a made-up adb that answers everything, and forgets its calls. */
async function opened(): Promise<void> {
  const { adb } = fakeAdb();
  await openRecorded(root, openInput(adb), ADB_PATH, deps(adb));
}

function writeRecord(text: string): void {
  mkdirSync(join(root, ".dev"), { recursive: true });
  writeFileSync(emulatorSessionsPath(root), text);
}

describe("what dev:start leaves on an emulator, and dev:stop closes", () => {
  it("writes the record before the first reverse, and keeps it after a good open", async () => {
    let recordAtReverse: unknown = "not reached";
    const { adb } = fakeAdb();
    const watching: AdbRunner = (args) => {
      if (args.includes("reverse") && recordAtReverse === "not reached") {
        recordAtReverse = readEmulatorSessions(root);
      }
      return adb(args);
    };
    await openRecorded(root, openInput(watching), ADB_PATH, deps(watching));
    const expected = [
      { serial: "emulator-5554", adbPath: ADB_PATH, ports: [8101, 3101] },
    ];
    expect(recordAtReverse).toEqual(expected);
    expect(readEmulatorSessions(root)).toEqual(expected);
  });

  it("asks the adb server again before the open, and opens nothing when it no longer answers", async () => {
    const { adb, calls } = fakeAdb();
    await expect(
      openRecorded(
        root,
        openInput(adb),
        ADB_PATH,
        deps(adb, "the adb server accepts connections but does not answer"),
      ),
    ).rejects.toThrow(
      /emulator-5554: the app was not opened, since the adb server accepts connections but does not answer\./u,
    );
    expect(calls).toEqual([]);
    expect(readEmulatorSessions(root)).toEqual([]);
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
      openRecorded(root, openInput(adb), ADB_PATH, deps(adb)),
    ).rejects.toThrow(/Opening the app on emulator-5554 failed/u);
    const reversed = calls.indexOf(
      "-s emulator-5554 reverse tcp:3101 tcp:3101",
    );
    expect(reversed).toBeGreaterThanOrEqual(0);
    for (const port of [8101, 3101]) {
      expect(
        calls.indexOf(`-s emulator-5554 reverse --remove tcp:${String(port)}`),
      ).toBeGreaterThan(reversed);
    }
    expect(readEmulatorSessions(root)).toEqual([]);
  });

  it("removes exactly its own two rules and leaves the app on the emulator alone", async () => {
    await opened();
    const { adb, calls } = fakeAdb();
    const using = deps(adb);
    expect(await removeEmulatorRules(root, using)).toBe(true);
    expect(calls).toEqual([
      "-s emulator-5554 reverse --remove tcp:8101",
      "-s emulator-5554 reverse --remove tcp:3101",
    ]);
    expect(using.asked).toEqual([ADB_PATH]);
    expect(readEmulatorSessions(root)).toEqual([]);
    expect(lines.join("\n")).toMatch(
      /emulator-5554: the reverse rules for ports 8101 and 3101 removed; the app on it is left as it is/u,
    );
  });

  it("takes a rule that is already gone as removed", async () => {
    await opened();
    const { adb } = fakeAdb({
      "-s emulator-5554 reverse --remove tcp:8101": {
        status: 1,
        stdout: "",
        stderr: "adb: error: listener 'tcp:8101' not found",
      },
    });
    expect(await removeEmulatorRules(root, deps(adb))).toBe(true);
    expect(readEmulatorSessions(root)).toEqual([]);
  });

  it("keeps the record of an emulator adb calls offline, which still runs and keeps its rules", async () => {
    await opened();
    const { adb } = fakeAdb({
      "-s emulator-5554 reverse --remove": {
        status: 1,
        stdout: "",
        stderr: "adb: device offline",
      },
    });
    expect(await removeEmulatorRules(root, deps(adb))).toBe(false);
    expect(readEmulatorSessions(root).length).toBe(1);
    expect(lines.join("\n")).not.toMatch(/is not running/u);
  });

  it("keeps the record, says what to run, and still stops the services when a removal fails or times out", async () => {
    for (const failure of [
      { status: 1, stdout: "", stderr: "adb: error: protocol fault" },
      { status: null, stdout: "", stderr: "adb gave no answer within 30 s" },
    ]) {
      rmSync(join(root, ".dev"), { recursive: true, force: true });
      lines = [];
      await opened();
      const { adb } = fakeAdb({ "-s emulator-5554 reverse --remove": failure });
      let stopped = false;
      const result = await stopWithEmulators(
        [],
        () => removeEmulatorRules(root, deps(adb)),
        () => {
          stopped = true;
          return Promise.resolve(true);
        },
        log,
      );
      expect(stopped).toBe(true);
      expect(result).toBe(false);
      expect(readEmulatorSessions(root).length).toBe(1);
      expect(lines.join("\n")).toMatch(
        new RegExp(
          `the reverse rule for port 8101 could not be removed: ${failure.stderr}[\\s\\S]*adb -s emulator-5554 reverse --remove tcp:8101`,
          "u",
        ),
      );
    }
  });

  it("drops the record of an emulator that is no longer running, whose rules went with it", async () => {
    await opened();
    const { adb } = fakeAdb({
      "-s emulator-5554 reverse --remove": {
        status: 1,
        stdout: "",
        stderr: "adb: device 'emulator-5554' not found",
      },
    });
    expect(await removeEmulatorRules(root, deps(adb))).toBe(true);
    expect(readEmulatorSessions(root)).toEqual([]);
    expect(lines.join("\n")).toMatch(/emulator-5554 is not running/u);
  });

  it("runs no adb command when nothing was opened on an emulator, as for a phone", async () => {
    const { adb, calls } = fakeAdb();
    const using = deps(adb);
    expect(await removeEmulatorRules(root, using)).toBe(true);
    expect(calls).toEqual([]);
    expect(using.asked).toEqual([]);
  });

  it("refuses a record that names anything but an emulator's serial and real ports", () => {
    for (const bad of [
      [{ serial: "R58N12ABCDE", adbPath: ADB_PATH, ports: [8101, 3101] }],
      [{ serial: "emulator-5554", adbPath: ADB_PATH, ports: [0, 3101] }],
      [{ serial: "emulator-5554", adbPath: ADB_PATH, ports: [70000] }],
    ]) {
      writeRecord(JSON.stringify(bad));
      expect(() => readEmulatorSessions(root)).toThrow(
        /is not a list of emulator records/u,
      );
    }
  });

  it("leaves no partly written record behind it", async () => {
    await opened();
    const { readdirSync } = await import("node:fs");
    expect(readdirSync(join(root, ".dev")).sort()).toEqual(["emulators.json"]);
  });
});

describe("dev:stop with emulators", () => {
  it("removes the emulator rules before the services stop", async () => {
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
        log,
      ),
    ).toBe(true);
    expect(order).toEqual(["close", "stop"]);
  });

  it("does not touch emulator rules for a stop of the sandbox alone", async () => {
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
      log,
    );
    expect(order).toEqual(["stop"]);
  });

  it("still stops the services when the record is damaged, and says so", async () => {
    writeRecord('[{"serial": "emulator-55');
    let stopped = false;
    const result = await stopWithEmulators(
      [],
      () => removeEmulatorRules(root, deps(fakeAdb().adb)),
      () => {
        stopped = true;
        return Promise.resolve(true);
      },
      log,
    );
    expect(stopped).toBe(true);
    expect(result).toBe(false);
    expect(lines.join("\n")).toMatch(
      /emulators\.json cannot be read, so reverse rules it records may remain on an emulator\. Remove them by hand \(adb -s <serial> reverse --list, then adb -s <serial> reverse --remove tcp:<port> for this slot's ports\), then delete .*emulators\.json\./u,
    );
  });

  it("still stops the services when the emulator cannot be reached, says so, keeps the record, and names the way out", async () => {
    await opened();
    const { adb, calls } = fakeAdb();
    let stopped = false;
    const result = await stopWithEmulators(
      [],
      () =>
        removeEmulatorRules(
          root,
          deps(adb, "the adb server accepts connections but does not answer"),
        ),
      () => {
        stopped = true;
        return Promise.resolve(true);
      },
      log,
    );
    expect(stopped).toBe(true);
    expect(result).toBe(false);
    expect(calls).toEqual([]);
    expect(lines.join("\n")).toMatch(
      /emulator-5554: could not remove the reverse rules for ports 8101 and 3101, since the adb server accepts connections but does not answer\.[\s\S]*Start this slot's services again with npm run dev:start \(without --emulator, which would refuse\), which lets adb answer, then run npm run dev:stop, which removes the rules\. Or, once adb answers: adb -s emulator-5554 reverse --remove tcp:8101, adb -s emulator-5554 reverse --remove tcp:3101; only after that, drop the record: npm run dev:stop -- --forget emulators\./u,
    );
    expect(readEmulatorSessions(root).length).toBe(1);
  });

  it("refuses to forget a damaged record, and says what to do instead", () => {
    writeRecord('[{"serial": "emulator-55');
    expect(() => {
      forgetEmulatorSessions(root, log);
    }).toThrow(
      /cannot be read[\s\S]*Remove them by hand[\s\S]*then delete .*emulators\.json\./u,
    );
  });

  it("forgets a kept record without touching any emulator, and says what may remain", async () => {
    await opened();
    forgetEmulatorSessions(root, log);
    expect(readEmulatorSessions(root)).toEqual([]);
    expect(lines.join("\n")).toMatch(
      /emulator-5554: record dropped\. Nothing was done on the emulator: its reverse rules for ports 8101 and 3101 may remain/u,
    );
  });
});

/** A made-up `adb` server answering `host:version` with `reply`. */
async function fakeServer(
  reply: string,
): Promise<{ readonly server: Server; readonly port: number }> {
  const server = createServer((socket) => {
    socket.on("data", () => {
      socket.write(reply);
    });
    socket.on("error", () => undefined);
  });
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (address === null || typeof address === "string") {
    throw new Error("The made-up server has no port.");
  }
  return { server, port: address.port };
}

describe("the server check the stop uses", () => {
  it("passes a server of this adb's version, and names one of another", async () => {
    const version = fakeAdb({
      version: ok("Android Debug Bridge version 1.0.41\n"),
    });
    for (const [reply, expected] of [
      ["OKAY00040029", null],
      ["OKAY00040028", /is version 40 and this adb is version 41/u],
    ] as const) {
      const { server, port } = await fakeServer(reply);
      try {
        const problem = await realSessionDeps(
          { ANDROID_ADB_SERVER_PORT: String(port) },
          log,
        ).serverProblem(version.adb);
        if (expected === null) {
          expect(problem).toBeNull();
        } else {
          expect(problem).toMatch(expected);
        }
      } finally {
        await new Promise((resolve) => server.close(resolve));
      }
    }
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
