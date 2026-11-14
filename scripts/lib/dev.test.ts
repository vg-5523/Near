/**
 * Tests of `dev:start` and `dev:stop`: their decisions against a made-up
 * process table and prober, and real runs of stand-in services, in this test's
 * own temporary folder, beside a bystander process that must survive. Every
 * real process is ended in a `finally` by the record or handle the test holds.
 */

import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { DevService, Proof } from "../dev-services.ts";
import {
  forgetService,
  portHolders,
  probeHosts,
  realSystem,
  servicesToStart,
  servicesToStop,
  startServices,
  stopServices,
  type DevSystem,
} from "./dev.ts";
import { ToolError } from "./git.ts";
import { recordsLockPath, setupLockPath } from "./paths.ts";
import {
  queryCreationTimes,
  readRecords,
  stopRecorded,
  waitUntilGone,
  writeRecords,
  type CreationTimes,
  type ProcessRecord,
  type StopReport,
} from "./processes.ts";
import { slotEnv } from "./slots.ts";

let root: string;
let lines: string[];

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "dev-test-"));
  lines = [];
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function service(
  name: string,
  overrides: Partial<DevService> = {},
): DevService {
  return {
    name,
    entry: join(root, "missing-entry.mjs"),
    args: () => [],
    cwd: root,
    env: () => ({}),
    portKey: "SERVER_PORT",
    proof: { kind: "answers" },
    proofTimeoutMs: 1000,
    startsByDefault: true,
    ...overrides,
  };
}

function record(name: string, pid: number): ProcessRecord {
  return {
    service: name,
    pid,
    spawnStartMs: 1_000_000,
    spawnEndMs: 1_000_010,
  };
}

/** A creation time inside `record`'s window, in µs. */
const INSIDE_US = 1_000_005_000;

interface FakeCalls {
  stopped: number[];
  probed: string[];
}

function stoppedReport(target: ProcessRecord): StopReport {
  return {
    verdict: "stopped",
    processes: [
      {
        pid: target.pid,
        createdUs: INSIDE_US,
        outcome: "stopped",
        failure: null,
      },
    ],
    unreadLines: [],
  };
}

function fakeSystem(
  times: CreationTimes,
  options: {
    accepting?: readonly string[];
    stopReport?: (record: ProcessRecord) => StopReport;
  } = {},
): { system: DevSystem; calls: FakeCalls } {
  const calls: FakeCalls = { stopped: [], probed: [] };
  const system: DevSystem = {
    queryTimes: () => times,
    probe: (host, port) => {
      calls.probed.push(`${host}:${String(port)}`);
      return Promise.resolve((options.accepting ?? []).includes(host));
    },
    hosts: ["127.0.0.1", "::1", "192.168.1.5"],
    stop: (target) => {
      calls.stopped.push(target.pid);
      return (options.stopReport ?? stoppedReport)(target);
    },
    waitGone: () => Promise.resolve([]),
    log: (line) => {
      lines.push(line);
    },
  };
  return { system, calls };
}

describe("the port probe", () => {
  it("probes loopback on both families and each own IPv4 address", () => {
    expect(
      probeHosts({
        eth: [
          {
            address: "192.168.1.5",
            family: "IPv4",
            internal: false,
            netmask: "255.255.255.0",
            mac: "00:00:00:00:00:00",
            cidr: null,
          },
          {
            address: "fe80::1",
            family: "IPv6",
            internal: false,
            netmask: "ffff:ffff:ffff:ffff::",
            mac: "00:00:00:00:00:00",
            cidr: null,
            scopeid: 1,
          },
        ],
      }),
    ).toEqual(["127.0.0.1", "::1", "192.168.1.5"]);
  });

  it("names every address at which something accepts", async () => {
    const { system } = fakeSystem(new Map(), {
      accepting: ["::1", "192.168.1.5"],
    });
    expect(await portHolders(3101, system)).toEqual(["::1", "192.168.1.5"]);
  });
});

describe("choosing services", () => {
  const services = () => [
    service("a"),
    service("b", { startsByDefault: false }),
  ];

  it("starts those marked by default, or those named once each", () => {
    expect(servicesToStart(services(), []).map(({ name }) => name)).toEqual([
      "a",
    ]);
    expect(
      servicesToStart(services(), ["b", "a", "b"]).map(({ name }) => name),
    ).toEqual(["b", "a"]);
  });

  it("stops all, or those named, and refuses an unknown name", () => {
    expect(servicesToStop(services(), []).map(({ name }) => name)).toEqual([
      "a",
      "b",
    ]);
    expect(() => servicesToStop(services(), ["zz"])).toThrow(
      /no service named zz\. The services are: a, b\./u,
    );
    expect(() => servicesToStart(services(), ["zz"])).toThrow(ToolError);
  });
});

describe("dev:start decisions", () => {
  const slot = slotEnv(1);

  it("fails for a service recorded as alive whose proof does not hold within a few seconds", async () => {
    writeRecords(root, [record("a", 50)]);
    const { system, calls } = fakeSystem(new Map([[50, INSIDE_US]]));
    expect(
      await startServices(
        { root, services: [service("a")], slot, names: [] },
        system,
      ),
    ).toBe(false);
    expect(calls.probed.length).toBeGreaterThan(1);
    expect(new Set(calls.probed)).toEqual(new Set(["127.0.0.1:3101"]));
    expect(lines.join("\n")).toMatch(
      /a: recorded as running, pid 50, started 1970-01-01T00:16:40\.005Z, but its proof \(answers\) does not hold on port 3101/u,
    );
    expect(readRecords(root)).toEqual([record("a", 50)]);
  }, 30_000);

  it("refuses to start anything while setup holds its lock", async () => {
    mkdirSync(setupLockPath(root), { recursive: true });
    const { system, calls } = fakeSystem(new Map());
    await expect(
      startServices(
        { root, services: [service("a")], slot, names: [] },
        system,
      ),
    ).rejects.toThrow(
      /A setup lock is present in this worktree, at .*setup\.lock: a setup may be running.*Nothing was started\. Run npm run setup here: it waits for a running setup, or says whether the lock is left over/u,
    );
    expect(calls.probed).toEqual([]);
  });

  it("waits a few seconds for the proof of a slow but healthy running service", async () => {
    writeRecords(root, [record("a", 50)]);
    const { system } = fakeSystem(new Map([[50, INSIDE_US]]));
    let probes = 0;
    const slow: DevSystem = {
      ...system,
      probe: () => Promise.resolve(++probes >= 3),
    };
    expect(
      await startServices(
        { root, services: [service("a")], slot, names: [] },
        slow,
      ),
    ).toBe(true);
    expect(probes).toBe(3);
    expect(lines.join("\n")).toMatch(/a: already running, pid 50/u);
  });

  it("says the system could not be asked, not that the proof fails, for a running service", async () => {
    writeRecords(root, [record("a", 50)]);
    const { system } = fakeSystem(new Map([[50, INSIDE_US]]), {
      accepting: ["127.0.0.1"],
    });
    let asked = 0;
    const unanswered: DevSystem = {
      ...system,
      queryTimes: () =>
        ++asked === 1 ? new Map([[50, INSIDE_US]]) : "unknown",
    };
    expect(
      await startServices(
        { root, services: [service("a")], slot, names: [] },
        unanswered,
      ),
    ).toBe(false);
    const text = lines.join("\n");
    expect(text).toMatch(
      /the system could not be asked whether that process is alive, so its proof \(answers\) could not be checked/u,
    );
    expect(text).not.toMatch(/does not hold/u);
  }, 30_000);

  it("leaves an alive service running when its proof holds", async () => {
    writeRecords(root, [record("a", 50)]);
    const { system } = fakeSystem(new Map([[50, INSIDE_US]]), {
      accepting: ["127.0.0.1"],
    });
    expect(
      await startServices(
        { root, services: [service("a")], slot, names: ["a", "a"] },
        system,
      ),
    ).toBe(true);
    expect(lines.join("\n")).toMatch(
      /a: already running, pid 50, .*proven by answers; left running/u,
    );
    expect(
      lines.filter((line) => line.includes("already running")),
    ).toHaveLength(1);
  });

  it("stops the run on a record whose state is unknown", async () => {
    writeRecords(root, [record("a", 50)]);
    const { system, calls } = fakeSystem("unknown");
    await expect(
      startServices(
        { root, services: [service("a")], slot, names: [] },
        system,
      ),
    ).rejects.toThrow(ToolError);
    expect(calls.probed).toEqual([]);
    expect(readRecords(root)).toEqual([record("a", 50)]);
  });

  it("drops gone and reused records, and refuses a port something holds", async () => {
    writeRecords(root, [record("a", 50), record("b", 60)]);
    const { system, calls } = fakeSystem(new Map([[60, 5]]), {
      accepting: ["192.168.1.5"],
    });
    expect(
      await startServices(
        { root, services: [service("a")], slot, names: ["a"] },
        system,
      ),
    ).toBe(false);
    expect(readRecords(root)).toEqual([]);
    expect(calls.stopped).toEqual([]);
    expect(calls.probed).toContain("192.168.1.5:3101");
    const text = lines.join("\n");
    expect(text).toMatch(/a \(pid 50\): had ended; record dropped/u);
    expect(text).toMatch(
      /b \(pid 60\): its id now belongs to another program/u,
    );
    expect(text).toMatch(
      /port 3101 is held, at 192\.168\.1\.5, by a process dev:start did not start and may not stop/u,
    );
  });

  it("starts nothing by default when no row is marked so", async () => {
    const { system, calls } = fakeSystem(new Map());
    expect(
      await startServices(
        {
          root,
          services: [service("a", { startsByDefault: false })],
          slot,
          names: [],
        },
        system,
      ),
    ).toBe(true);
    expect(calls.probed).toEqual([]);
    expect(lines.join("\n")).toMatch(/No service starts by default/u);
  });
});

describe("dev:stop decisions", () => {
  const services = () => [
    service("a"),
    service("b"),
    service("c"),
    service("d"),
  ];

  it("settles each record by the stop call's verdict", async () => {
    writeRecords(root, [
      record("a", 10),
      record("b", 20),
      record("c", 30),
      record("d", 40),
    ]);
    const verdicts = new Map<number, StopReport>([
      [20, { verdict: "gone", processes: [], unreadLines: [] }],
      [30, { verdict: "reused", processes: [], unreadLines: [] }],
      [40, { verdict: "unknown", processes: [], unreadLines: [] }],
    ]);
    const { system, calls } = fakeSystem(new Map(), {
      stopReport: (target) => verdicts.get(target.pid) ?? stoppedReport(target),
    });
    expect(await stopServices(root, services(), [], system)).toBe(false);
    expect(calls.stopped).toEqual([10, 20, 30, 40]);
    expect(readRecords(root)).toEqual([record("d", 40)]);
    const text = lines.join("\n");
    expect(text).toMatch(/a \(pid 10\): stopped/u);
    expect(text).toMatch(/b \(pid 20\): had already ended/u);
    expect(text).toMatch(
      /c \(pid 30\): its id now belongs to another program, which was left running/u,
    );
    expect(text).toMatch(
      /d \(pid 40\): .*it is not known what was stopped; record kept/u,
    );
  });

  it("keeps the record and reports what arrived when the stop did not finish", async () => {
    writeRecords(root, [record("a", 10)]);
    const { system } = fakeSystem(new Map(), {
      stopReport: () => ({
        verdict: "unknown",
        processes: [
          { pid: 10, createdUs: INSIDE_US, outcome: "stopped", failure: null },
        ],
        unreadLines: ["STOPPED 11"],
      }),
    });
    expect(await stopServices(root, services(), [], system)).toBe(false);
    expect(readRecords(root)).toEqual([record("a", 10)]);
    expect(lines.join("\n")).toMatch(
      /not known what was stopped \(it reported: stopped 10; STOPPED 11\); record kept/u,
    );
    expect(lines.join("\n")).not.toMatch(/nothing was stopped/u);
  });

  it("drops the record when a process that could not be stopped has since ended", async () => {
    writeRecords(root, [record("a", 10)]);
    const { system } = fakeSystem(new Map(), {
      stopReport: () => ({
        verdict: "stopped",
        processes: [
          { pid: 10, createdUs: INSIDE_US, outcome: "stopped", failure: null },
          {
            pid: 11,
            createdUs: INSIDE_US + 5,
            outcome: "failed",
            failure: "Access is denied.",
          },
        ],
        unreadLines: [],
      }),
    });
    expect(await stopServices(root, services(), [], system)).toBe(true);
    expect(readRecords(root)).toEqual([]);
    const text = lines.join("\n");
    expect(text).toMatch(
      /pid 11 could not be stopped \(Access is denied\.\), but it has since ended/u,
    );
    expect(text).not.toMatch(/still running/u);
  });

  it("keeps the record when a process that could not be stopped is still running", async () => {
    writeRecords(root, [record("a", 10)]);
    const { system } = fakeSystem(new Map(), {
      stopReport: () => ({
        verdict: "stopped",
        processes: [
          { pid: 10, createdUs: INSIDE_US, outcome: "stopped", failure: null },
          {
            pid: 11,
            createdUs: INSIDE_US + 5,
            outcome: "failed",
            failure: "Access is denied.",
          },
        ],
        unreadLines: [],
      }),
    });
    const stubborn: DevSystem = {
      ...system,
      waitGone: () => Promise.resolve([11]),
    };
    expect(await stopServices(root, services(), [], stubborn)).toBe(false);
    expect(readRecords(root)).toEqual([record("a", 10)]);
    expect(lines.join("\n")).toMatch(
      /not confirmed gone \(still running: 11; pid 11 could not be stopped: Access is denied\.\); record kept/u,
    );
  });

  it("says what was stopped, and why the record stays, when the records cannot be changed", async () => {
    writeRecords(root, [record("a", 10)]);
    mkdirSync(recordsLockPath(root));
    writeFileSync(
      `${recordsLockPath(root)}/owner.json`,
      JSON.stringify({ pid: 4242, takenAt: Date.now(), token: "other" }),
    );
    const { system } = fakeSystem(new Map());
    expect(await stopServices(root, services(), [], system)).toBe(false);
    expect(lines.join("\n")).toMatch(
      /a \(pid 10\): stopped, with its descendants; gone: 10; but its record could not be dropped: The lock .*processes\.lock is held by process 4242/u,
    );
  }, 30_000);

  it("stops only the named service", async () => {
    writeRecords(root, [record("a", 10), record("b", 20)]);
    const { system, calls } = fakeSystem(new Map());
    expect(await stopServices(root, services(), ["b"], system)).toBe(true);
    expect(calls.stopped).toEqual([20]);
    expect(readRecords(root)).toEqual([record("a", 10)]);
  });

  it("keeps the record when the stopped process is not confirmed gone", async () => {
    writeRecords(root, [record("a", 10)]);
    const { system } = fakeSystem(new Map());
    const stubborn: DevSystem = {
      ...system,
      waitGone: () => Promise.resolve([10]),
    };
    expect(await stopServices(root, services(), [], stubborn)).toBe(false);
    expect(readRecords(root)).toEqual([record("a", 10)]);
    expect(lines.join("\n")).toMatch(
      /not confirmed gone \(still running: 10\)/u,
    );
  });

  it("forgets a record without stopping anything, and says so", () => {
    writeRecords(root, [record("a", 10), record("b", 20)]);
    forgetService(root, "a", (line) => {
      lines.push(line);
    });
    expect(readRecords(root)).toEqual([record("b", 20)]);
    expect(lines.join("\n")).toMatch(/record dropped\. Nothing was stopped/u);
  });
});

/** A port the system picked, free when this returns. */
async function systemPickedPort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  await new Promise((resolve) => server.close(resolve));
  if (address === null || typeof address === "string") {
    throw new Error("The test server has no port.");
  }
  return address.port;
}

/**
 * A stand-in service. `STAND_IN_MODE` says how it behaves: `serve` answers
 * `/whoami` with its own id and a percent-encoded header; `other-pid` answers
 * with another id; `silent` never listens; `exit` ends at once.
 */
const STAND_IN = [
  'import { createServer } from "node:http";',
  'console.log("stand-in starting");',
  "const mode = process.env.STAND_IN_MODE;",
  'if (mode === "exit") { process.exit(3); }',
  'if (mode === "silent") { setInterval(() => {}, 1000); } else {',
  "  createServer((request, response) => {",
  '    response.setHeader("content-type", "application/json");',
  '    response.setHeader("x-project-root", "C:%5Cwork%5Ctree");',
  '    response.end(JSON.stringify({ pid: mode === "other-pid" ? process.pid + 1 : process.pid }));',
  '  }).listen(Number(process.env.SERVER_PORT), "127.0.0.1");',
  "}",
].join("\n");

/** Ends every process still recorded in `root`, through the stop call. */
async function stopLeftovers(): Promise<void> {
  for (const leftover of readRecords(root)) {
    const report = stopRecorded(leftover);
    await waitUntilGone(report.processes, 10_000);
  }
}

/**
 * Polls `port` while `work` runs and says whether the stand-in answered at
 * least once before `work` settled, with what `work` gave.
 */
async function answeredDuring<T>(
  port: number,
  work: Promise<T>,
): Promise<{ readonly answered: boolean; readonly result: T }> {
  const state = { settled: false, answered: false };
  const polling = (async () => {
    while (!state.settled) {
      try {
        await fetch(`http://127.0.0.1:${String(port)}/`, {
          signal: AbortSignal.timeout(500),
        });
        state.answered = true;
      } catch {
        // Not up yet.
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  })();
  const result = await work;
  state.settled = true;
  await polling;
  return { answered: state.answered, result };
}

async function standIn(
  name: string,
  mode: string,
  proof: Proof,
  proofTimeoutMs: number,
) {
  const entry = join(root, "stand-in.mjs");
  writeFileSync(entry, STAND_IN);
  const port = await systemPickedPort();
  return {
    root,
    services: [
      service(name, {
        entry,
        env: (s) => ({
          SERVER_PORT: String(s.SERVER_PORT),
          STAND_IN_MODE: mode,
        }),
        proof,
        proofTimeoutMs,
      }),
    ],
    slot: { ...slotEnv(1), SERVER_PORT: port },
    names: [],
  };
}

function loggingRealSystem(): DevSystem & { readonly stops: number[] } {
  const real = realSystem();
  const stops: number[] = [];
  return {
    ...real,
    stop: (target) => {
      stops.push(target.pid);
      return real.stop(target);
    },
    log: (line) => {
      lines.push(line);
    },
    stops,
  };
}

describe("real starts and stops of a stand-in service", () => {
  it("starts, proves, leaves running, and stops only what it started", async () => {
    const input = await standIn(
      "stand-in",
      "serve",
      { kind: "whoami" },
      15_000,
    );
    const system = loggingRealSystem();
    const bystander = spawn(
      process.execPath,
      ["-e", "setInterval(() => {}, 1000)"],
      { stdio: "ignore" },
    );
    try {
      expect(await startServices(input, system)).toBe(true);
      const [started] = readRecords(root);
      expect(started?.service).toBe("stand-in");
      expect(lines.join("\n")).toMatch(/proven by whoami/u);

      expect(await startServices(input, system)).toBe(true);
      expect(readRecords(root)).toEqual([started]);
      expect(lines.join("\n")).toMatch(/already running.*proven by whoami/u);

      expect(await stopServices(root, input.services, [], system)).toBe(true);
      expect(readRecords(root)).toEqual([]);
      const pid = started?.pid ?? -1;
      const bystanderPid = bystander.pid ?? -1;
      const times = queryCreationTimes([pid, bystanderPid]);
      expect(times !== "unknown" && times.has(pid)).toBe(false);
      expect(times !== "unknown" && times.has(bystanderPid)).toBe(true);
    } finally {
      bystander.kill();
      await stopLeftovers();
    }
  }, 60_000);

  it("refuses a /whoami that answers with another process's id", async () => {
    const input = await standIn("liar", "other-pid", { kind: "whoami" }, 3000);
    const system = loggingRealSystem();
    try {
      const { answered, result } = await answeredDuring(
        input.slot.SERVER_PORT,
        startServices(input, system),
      );
      expect(answered).toBe(true);
      expect(result).toBe(false);
      expect(readRecords(root)).toEqual([]);
      expect(lines.join("\n")).toMatch(/no proof within 3000 ms; stopping it/u);
    } finally {
      await stopLeftovers();
    }
  }, 60_000);

  it("proves by a header the server sent percent-encoded, and refuses another value", async () => {
    const good = await standIn(
      "headed",
      "serve",
      {
        kind: "header",
        path: "/status",
        header: "x-project-root",
        value: "C:\\work\\tree",
      },
      15_000,
    );
    const system = loggingRealSystem();
    try {
      expect(await startServices(good, system)).toBe(true);
      expect(lines.join("\n")).toMatch(/proven by header/u);
    } finally {
      await stopLeftovers();
    }
    const bad = await standIn(
      "misheaded",
      "serve",
      {
        kind: "header",
        path: "/status",
        header: "x-project-root",
        value: "C:\\other\\tree",
      },
      3000,
    );
    try {
      const { answered, result } = await answeredDuring(
        bad.slot.SERVER_PORT,
        startServices(bad, system),
      );
      expect(answered).toBe(true);
      expect(result).toBe(false);
      expect(readRecords(root)).toEqual([]);
    } finally {
      await stopLeftovers();
    }
  }, 60_000);

  it("compares the expected header value as written, without decoding it", async () => {
    const encoded = await standIn(
      "encoded",
      "serve",
      {
        kind: "header",
        path: "/status",
        header: "x-project-root",
        value: "C:%5Cwork%5Ctree",
      },
      3000,
    );
    const system = loggingRealSystem();
    try {
      const { answered, result } = await answeredDuring(
        encoded.slot.SERVER_PORT,
        startServices(encoded, system),
      );
      expect(answered).toBe(true);
      expect(result).toBe(false);
    } finally {
      await stopLeftovers();
    }
  }, 60_000);

  it("proves by answers, naming it the weaker proof", async () => {
    const input = await standIn(
      "answering",
      "serve",
      { kind: "answers" },
      15_000,
    );
    const system = loggingRealSystem();
    try {
      expect(await startServices(input, system)).toBe(true);
      expect(lines.join("\n")).toMatch(/weaker proof/u);
    } finally {
      await stopLeftovers();
    }
  }, 60_000);

  it("drops the record of a service that exits before proof, and stops nothing", async () => {
    const input = await standIn("quitter", "exit", { kind: "whoami" }, 15_000);
    const system = loggingRealSystem();
    try {
      expect(await startServices(input, system)).toBe(false);
      expect(readRecords(root)).toEqual([]);
      expect(system.stops).toEqual([]);
      const text = lines.join("\n");
      expect(text).toMatch(
        /exited with code 3 before it was proven; nothing stopped; record dropped/u,
      );
      expect(text).toMatch(/stand-in starting/u);
    } finally {
      await stopLeftovers();
    }
  }, 60_000);

  it("stops a service that gives no proof in time, and shows its log", async () => {
    const input = await standIn("silent", "silent", { kind: "whoami" }, 1500);
    const system = loggingRealSystem();
    try {
      expect(await startServices(input, system)).toBe(false);
      expect(readRecords(root)).toEqual([]);
      const text = lines.join("\n");
      expect(text).toMatch(/no proof within 1500 ms; stopping it/u);
      expect(text).toMatch(/silent \(pid [0-9]+\): stopped/u);
      expect(text).toMatch(/stand-in starting/u);
    } finally {
      await stopLeftovers();
    }
  }, 60_000);
});
