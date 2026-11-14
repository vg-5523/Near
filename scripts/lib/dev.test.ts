/**
 * Tests of `dev:start` and `dev:stop`: their decisions against a made-up
 * process table and prober, and one real run of a stand-in service, in this
 * test's own temporary folder, beside a bystander process that must survive.
 */

import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { DevService } from "../dev-services.ts";
import {
  forgetService,
  portHolders,
  probeHosts,
  realSystem,
  selectServices,
  startServices,
  stopServices,
  type DevSystem,
} from "./dev.ts";
import { ToolError } from "./git.ts";
import {
  queryCreationTimes,
  readRecords,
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
    args: [],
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
  return { service: name, pid, spawnStartMs: 1_000_000, spawnEndMs: 1_000_010 };
}

interface FakeCalls {
  stopped: number[];
  probed: string[];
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
      return (
        options.stopReport?.(target) ?? {
          verdict: "stopped",
          processes: [
            {
              pid: target.pid,
              createdUs: 1_000_005_000,
              outcome: "stopped",
              failure: null,
            },
          ],
        }
      );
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

describe("dev:start decisions", () => {
  const slot = slotEnv(1);

  it("leaves an alive service running and starts nothing", async () => {
    writeRecords(root, [record("a", 50)]);
    const { system, calls } = fakeSystem(new Map([[50, 1_000_005]]));
    expect(
      await startServices(
        { root, services: [service("a")], slot, names: [] },
        system,
      ),
    ).toBe(true);
    expect(calls.probed).toEqual([]);
    expect(lines.join("\n")).toMatch(
      /a: already running, pid 50, started 1970/u,
    );
    expect(readRecords(root)).toEqual([record("a", 50)]);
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

  it("refuses an unknown name, naming the services there are", async () => {
    const { system } = fakeSystem(new Map());
    await expect(
      startServices(
        { root, services: [service("a")], slot, names: ["zz"] },
        system,
      ),
    ).rejects.toThrow(/no service named zz\. The services are: a\./u);
    expect(() => selectServices([service("a")], ["zz"], false)).toThrow(
      ToolError,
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

  it("stops alive, drops gone and reused, keeps unknown", async () => {
    writeRecords(root, [
      record("a", 10),
      record("b", 20),
      record("c", 30),
      record("d", 40),
    ]);
    const { system, calls } = fakeSystem(
      new Map([
        [10, 1_000_005],
        [30, 5],
        [40, null],
      ]),
    );
    expect(await stopServices(root, services(), [], system)).toBe(false);
    expect(calls.stopped).toEqual([10]);
    expect(readRecords(root)).toEqual([record("d", 40)]);
    const text = lines.join("\n");
    expect(text).toMatch(/a \(pid 10\): stopped/u);
    expect(text).toMatch(/b \(pid 20\): had already ended/u);
    expect(text).toMatch(
      /c \(pid 30\): its id now belongs to another program, which was left running/u,
    );
    expect(text).toMatch(/d \(pid 40\): .*nothing was stopped; record kept/u);
  });

  it("stops nothing when the system cannot be asked", async () => {
    writeRecords(root, [record("a", 10)]);
    const { system, calls } = fakeSystem("unknown");
    expect(await stopServices(root, services(), [], system)).toBe(false);
    expect(calls.stopped).toEqual([]);
    expect(readRecords(root)).toEqual([record("a", 10)]);
  });

  it("stops only the named service", async () => {
    writeRecords(root, [record("a", 10), record("b", 20)]);
    const { system, calls } = fakeSystem(
      new Map([
        [10, 1_000_005],
        [20, 1_000_005],
      ]),
    );
    expect(await stopServices(root, services(), ["b"], system)).toBe(true);
    expect(calls.stopped).toEqual([20]);
    expect(readRecords(root)).toEqual([record("a", 10)]);
  });

  it("drops the record when the id was reused by the time of the stop", async () => {
    writeRecords(root, [record("a", 10)]);
    const { system } = fakeSystem(new Map([[10, 1_000_005]]), {
      stopReport: () => ({ verdict: "reused", processes: [] }),
    });
    expect(await stopServices(root, services(), [], system)).toBe(true);
    expect(readRecords(root)).toEqual([]);
    expect(lines.join("\n")).toMatch(/left running; record dropped/u);
  });

  it("keeps the record when the stopped process is not confirmed gone", async () => {
    writeRecords(root, [record("a", 10)]);
    const { system } = fakeSystem(new Map([[10, 1_000_005]]));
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

const STAND_IN = [
  'import { createServer } from "node:http";',
  'console.log("stand-in starting");',
  "if (process.env.STAND_IN_SILENT !== '1') {",
  "  createServer((request, response) => {",
  '    response.setHeader("content-type", "application/json");',
  "    response.end(JSON.stringify({ pid: process.pid }));",
  '  }).listen(Number(process.env.SERVER_PORT), "127.0.0.1");',
  "} else {",
  "  setInterval(() => {}, 1000);",
  "}",
].join("\n");

describe("a real start and stop of a stand-in service", () => {
  it("starts, proves, leaves running, and stops only what it started", async () => {
    const entry = join(root, "stand-in.mjs");
    writeFileSync(entry, STAND_IN);
    const port = await systemPickedPort();
    const slot = { ...slotEnv(1), SERVER_PORT: port };
    const standIn = service("stand-in", {
      entry,
      env: (s) => ({ SERVER_PORT: String(s.SERVER_PORT) }),
      proof: { kind: "whoami" },
      proofTimeoutMs: 15_000,
    });
    const system = { ...realSystem(), log: (line: string) => lines.push(line) };
    const bystander = spawn(
      process.execPath,
      ["-e", "setInterval(() => {}, 1000)"],
      { stdio: "ignore" },
    );
    try {
      const input = { root, services: [standIn], slot, names: [] };
      expect(await startServices(input, system)).toBe(true);
      const [started] = readRecords(root);
      expect(started?.service).toBe("stand-in");
      expect(lines.join("\n")).toMatch(/proven by whoami/u);

      expect(await startServices(input, system)).toBe(true);
      expect(readRecords(root)).toEqual([started]);
      expect(lines.join("\n")).toMatch(/already running/u);

      expect(await stopServices(root, [standIn], [], system)).toBe(true);
      expect(readRecords(root)).toEqual([]);
      const pid = started?.pid ?? -1;
      const bystanderPid = bystander.pid ?? -1;
      const times = queryCreationTimes([pid, bystanderPid]);
      expect(times !== "unknown" && times.has(pid)).toBe(false);
      expect(times !== "unknown" && times.has(bystanderPid)).toBe(true);
    } finally {
      bystander.kill();
    }
  }, 60_000);

  it("stops a service that gives no proof in time, and shows its log", async () => {
    const entry = join(root, "stand-in.mjs");
    writeFileSync(entry, STAND_IN);
    const port = await systemPickedPort();
    const silent = service("silent", {
      entry,
      env: () => ({ STAND_IN_SILENT: "1" }),
      proof: { kind: "whoami" },
      proofTimeoutMs: 1500,
    });
    const system = { ...realSystem(), log: (line: string) => lines.push(line) };
    const input = {
      root,
      services: [silent],
      slot: { ...slotEnv(1), SERVER_PORT: port },
      names: [],
    };
    expect(await startServices(input, system)).toBe(false);
    expect(readRecords(root)).toEqual([]);
    const text = lines.join("\n");
    expect(text).toMatch(/no proof within 1500 ms; stopping it/u);
    expect(text).toMatch(/silent \(pid [0-9]+\): stopped/u);
    expect(text).toMatch(/stand-in starting/u);
  }, 60_000);
});
