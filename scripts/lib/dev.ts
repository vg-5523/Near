/**
 * Starting and stopping this worktree's dev services, so that the tools can
 * only ever stop what they themselves started (`docs/PARALLEL.md`,
 * "Processes").
 *
 * A start refuses a port anything already accepts on, spawns the service
 * detached with its output in `.dev/logs/<service>.log`, records it in the same
 * tick, and waits for the row's proof. A stop acts on each record by the state
 * the system reports for it: alive is stopped and confirmed gone, gone is
 * dropped, an id reused by another program is left running and dropped, and
 * unknown stops nothing.
 *
 * Owns: the start and stop decisions and the order of their steps.
 * Delegates: records, the alive decision and the stop call, to
 * `processes.ts`; the table of services, to `scripts/dev-services.ts`.
 */

import {
  closeSync,
  mkdirSync,
  openSync,
  readFileSync,
  writeSync,
} from "node:fs";
import { createConnection } from "node:net";
import { networkInterfaces } from "node:os";
import { join } from "node:path";
import type { DevService, Proof } from "../dev-services.ts";
import { cleanChildEnv, ToolError } from "./git.ts";
import {
  dropRecords,
  processState,
  queryCreationTimes,
  readRecords,
  spawnRecorded,
  stopRecorded,
  waitUntilGone,
  type CreationTimes,
  type ProcessRecord,
  type ProcessState,
  type StopReport,
} from "./processes.ts";
import type { SlotEnv } from "./slots.ts";

const POLL_MS = 250;
const GONE_TIMEOUT_MS = 10_000;
const LOG_TAIL_LINES = 40;

/** Says whether something accepts a TCP connection at `host`:`port`. */
export type PortProber = (host: string, port: number) => Promise<boolean>;

/** What the start and stop steps reach the system through, so a test can replace it. */
export interface DevSystem {
  readonly queryTimes: (pids: readonly number[]) => CreationTimes;
  readonly probe: PortProber;
  /** The addresses a port is probed on. */
  readonly hosts: readonly string[];
  readonly stop: (record: ProcessRecord) => StopReport;
  readonly waitGone: typeof waitUntilGone;
  readonly log: (line: string) => void;
}

/**
 * The addresses a port is probed on before a start: `127.0.0.1`, `::1` and each
 * of this machine's own IPv4 addresses.
 */
export function probeHosts(
  interfaces: ReturnType<typeof networkInterfaces> = networkInterfaces(),
): string[] {
  const hosts = new Set(["127.0.0.1", "::1"]);
  for (const addresses of Object.values(interfaces)) {
    for (const address of addresses ?? []) {
      if (address.family === "IPv4") {
        hosts.add(address.address);
      }
    }
  }
  return [...hosts];
}

/** The real prober: a TCP connection attempt that gives up after a second. */
export function tcpAccepts(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ host, port });
    const finish = (accepted: boolean) => {
      socket.destroy();
      resolve(accepted);
    };
    socket.setTimeout(1000, () => {
      finish(false);
    });
    socket.once("connect", () => {
      finish(true);
    });
    socket.once("error", () => {
      finish(false);
    });
  });
}

/** The real system: PowerShell for processes, TCP for ports, the console for output. */
export function realSystem(): DevSystem {
  return {
    queryTimes: queryCreationTimes,
    probe: tcpAccepts,
    hosts: probeHosts(),
    stop: stopRecorded,
    waitGone: waitUntilGone,
    log: (line) => {
      console.log(line);
    },
  };
}

/** The addresses at which something already accepts connections on `port`. */
export async function portHolders(
  port: number,
  system: Pick<DevSystem, "probe" | "hosts">,
): Promise<string[]> {
  const accepted = await Promise.all(
    system.hosts.map((host) => system.probe(host, port)),
  );
  return system.hosts.filter((_, index) => accepted[index] === true);
}

/** A record with the state the system reported for it. */
export interface ReviewedRecord {
  readonly record: ProcessRecord;
  readonly state: ProcessState;
}

/** Pairs each record with its state, from one answer of the system. */
export function reviewRecords(
  records: readonly ProcessRecord[],
  times: CreationTimes,
): ReviewedRecord[] {
  return records.map((record) => ({
    record,
    state: processState(record, times),
  }));
}

/**
 * The services a run acts on: those named, or with no names those that start
 * by default.
 *
 * @throws ToolError naming the services there are, when a name is unknown.
 */
export function selectServices(
  services: readonly DevService[],
  names: readonly string[],
  byDefault: boolean,
): DevService[] {
  if (names.length === 0) {
    return byDefault
      ? services.filter((s) => s.startsByDefault)
      : [...services];
  }
  return names.map((name) => {
    const service = services.find((s) => s.name === name);
    if (service === undefined) {
      throw new ToolError(
        `There is no service named ${name}. The services are: ${services.map((s) => s.name).join(", ")}.`,
      );
    }
    return service;
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** The last lines of a service's log, for a failure message. */
function logTail(path: string): string {
  try {
    return readFileSync(path, "utf8")
      .split(/\r?\n/u)
      .slice(-LOG_TAIL_LINES)
      .join("\n");
  } catch {
    return "(the log could not be read)";
  }
}

/** Checks a proof once; true when it holds. */
async function proofHolds(
  proof: Proof,
  record: ProcessRecord,
  port: number,
  system: DevSystem,
): Promise<boolean> {
  const url = (path: string) => `http://127.0.0.1:${String(port)}${path}`;
  try {
    if (proof.kind === "whoami") {
      const response = await fetch(url("/whoami"), {
        signal: AbortSignal.timeout(2000),
      });
      const body: unknown = await response.json();
      return (
        typeof body === "object" &&
        body !== null &&
        "pid" in body &&
        body.pid === record.pid
      );
    }
    if (proof.kind === "header") {
      const response = await fetch(url(proof.path), {
        signal: AbortSignal.timeout(2000),
      });
      await response.body?.cancel();
      return response.headers.get(proof.header) === proof.value;
    }
    return (
      (await system.probe("127.0.0.1", port)) &&
      processState(record, system.queryTimes([record.pid])) === "alive"
    );
  } catch {
    return false;
  }
}

/**
 * Stops a recorded process as `processes.ts` says, confirms it and its accepted
 * descendants are gone, and drops its record. Says whether that all held.
 */
async function stopAndConfirm(
  root: string,
  record: ProcessRecord,
  system: DevSystem,
): Promise<boolean> {
  const label = `${record.service} (pid ${String(record.pid)})`;
  const report = system.stop(record);
  if (report.verdict === "gone") {
    dropRecords(root, [record.pid]);
    system.log(`${label}: had already ended; record dropped`);
    return true;
  }
  if (report.verdict === "reused") {
    dropRecords(root, [record.pid]);
    system.log(
      `${label}: its id now belongs to another program, which was left running; record dropped`,
    );
    return true;
  }
  if (report.verdict === "unknown") {
    system.log(
      `${label}: the system could not be asked about it, so nothing was stopped; record kept`,
    );
    return false;
  }
  const failed = report.processes.filter(({ outcome }) => outcome === "failed");
  for (const { pid, failure } of failed) {
    system.log(`${label}: could not stop pid ${String(pid)}: ${failure ?? ""}`);
  }
  const remaining = await system.waitGone(report.processes, GONE_TIMEOUT_MS);
  if (remaining === "unknown" || remaining.length > 0 || failed.length > 0) {
    system.log(
      `${label}: not confirmed gone (${remaining === "unknown" ? "the system could not be asked" : `still running: ${remaining.join(", ")}`}); record kept`,
    );
    return false;
  }
  dropRecords(root, [record.pid]);
  const ids = report.processes.map(({ pid }) => pid).join(", ");
  system.log(`${label}: stopped, with its descendants; gone: ${ids}`);
  return true;
}

/** What a start needs besides the system. */
export interface StartInput {
  /** The worktree whose `.dev/` holds the records and logs. */
  readonly root: string;
  readonly services: readonly DevService[];
  readonly slot: SlotEnv;
  /** The services asked for; empty means those that start by default. */
  readonly names: readonly string[];
}

/**
 * Starts the asked-for services that are not already running, and says whether
 * every one of them is running and proven at the end.
 *
 * @throws ToolError when a record's state is unknown or a name is unknown.
 */
export async function startServices(
  input: StartInput,
  system: DevSystem,
): Promise<boolean> {
  const wanted = selectServices(input.services, input.names, true);
  if (wanted.length === 0) {
    system.log(
      `No service starts by default. Name one: npm run dev:start -- <${input.services.map((s) => s.name).join("|")}>`,
    );
    return true;
  }
  const records = readRecords(input.root);
  const times = system.queryTimes(records.map(({ pid }) => pid));
  const reviewed = reviewRecords(records, times);
  const unknown = reviewed.filter(({ state }) => state === "unknown");
  if (unknown.length > 0) {
    throw new ToolError(
      `The system could not say whether these recorded processes are running: ${unknown.map(({ record }) => `${record.service} (pid ${String(record.pid)})`).join(", ")}. Nothing was started. Try again, or run npm run dev:stop.`,
    );
  }
  for (const { record, state } of reviewed) {
    if (state !== "alive") {
      dropRecords(input.root, [record.pid]);
      system.log(
        `${record.service} (pid ${String(record.pid)}): ${state === "gone" ? "had ended" : "its id now belongs to another program, left running"}; record dropped`,
      );
    }
  }
  let succeeded = true;
  for (const service of wanted) {
    const running = reviewed.find(
      ({ record, state }) =>
        state === "alive" && record.service === service.name,
    );
    if (running !== undefined) {
      const created =
        times === "unknown" ? null : times.get(running.record.pid);
      system.log(
        `${service.name}: already running, pid ${String(running.record.pid)}, started ${created === null || created === undefined ? "at an unknown time" : new Date(created).toISOString()}; left running`,
      );
      continue;
    }
    succeeded = (await startOne(input, service, system)) && succeeded;
  }
  return succeeded;
}

async function startOne(
  input: StartInput,
  service: DevService,
  system: DevSystem,
): Promise<boolean> {
  const port = input.slot[service.portKey];
  const holders = await portHolders(port, system);
  if (holders.length > 0) {
    system.log(
      `${service.name}: port ${String(port)} is held, at ${holders.join(", ")}, by a process dev:start did not start and may not stop. Not started.`,
    );
    return false;
  }
  const logDir = join(input.root, ".dev", "logs");
  mkdirSync(logDir, { recursive: true });
  const logPath = join(logDir, `${service.name}.log`);
  const logFd = openSync(logPath, "a");
  let spawned;
  try {
    writeSync(
      logFd,
      `\n--- dev:start ${service.name} on port ${String(port)}, ${new Date().toISOString()}\n`,
    );
    spawned = spawnRecorded(
      input.root,
      service.name,
      process.execPath,
      [service.entry, ...service.args],
      {
        cwd: service.cwd,
        env: { ...cleanChildEnv(), ...service.env(input.slot) },
        detached: true,
        stdio: ["ignore", logFd, logFd],
        windowsHide: true,
      },
    );
  } finally {
    closeSync(logFd);
  }
  const { child, record } = spawned;
  let exitCode: number | null | undefined;
  child.once("exit", (code) => {
    exitCode = code;
  });
  child.unref();
  system.log(
    `${service.name}: started pid ${String(record.pid)} on port ${String(port)}; waiting for proof (${service.proof.kind})`,
  );
  const deadline = Date.now() + service.proofTimeoutMs;
  while (Date.now() < deadline && exitCode === undefined) {
    if (await proofHolds(service.proof, record, port, system)) {
      system.log(
        service.proof.kind === "answers"
          ? `${service.name}: up at http://127.0.0.1:${String(port)} (weaker proof: the process is alive and the port answers, which does not show the answer came from it)`
          : `${service.name}: up at http://127.0.0.1:${String(port)}, proven by ${service.proof.kind}`,
      );
      return true;
    }
    await sleep(POLL_MS);
  }
  system.log(
    exitCode === undefined
      ? `${service.name}: no proof within ${String(service.proofTimeoutMs)} ms; stopping it`
      : `${service.name}: exited with code ${String(exitCode)} before it was proven`,
  );
  await stopAndConfirm(input.root, record, system);
  system.log(`--- the end of ${logPath}:\n${logTail(logPath)}`);
  return false;
}

/**
 * Stops the named recorded services, or every recorded one, and says whether
 * each record was settled.
 *
 * @throws ToolError when a name is unknown.
 */
export async function stopServices(
  root: string,
  services: readonly DevService[],
  names: readonly string[],
  system: DevSystem,
): Promise<boolean> {
  const wanted = new Set(
    selectServices(services, names, false).map(({ name }) => name),
  );
  const records = readRecords(root).filter(
    (record) => names.length === 0 || wanted.has(record.service),
  );
  if (records.length === 0) {
    system.log("Nothing recorded to stop.");
    return true;
  }
  const times = system.queryTimes(records.map(({ pid }) => pid));
  let succeeded = true;
  for (const { record, state } of reviewRecords(records, times)) {
    const label = `${record.service} (pid ${String(record.pid)})`;
    if (state === "alive") {
      succeeded = (await stopAndConfirm(root, record, system)) && succeeded;
    } else if (state === "gone") {
      dropRecords(root, [record.pid]);
      system.log(`${label}: had already ended; record dropped`);
    } else if (state === "reused") {
      dropRecords(root, [record.pid]);
      system.log(
        `${label}: its id now belongs to another program, which was left running; record dropped`,
      );
    } else {
      system.log(
        `${label}: the system could not say whether it is running, so nothing was stopped; record kept`,
      );
      succeeded = false;
    }
  }
  return succeeded;
}

/**
 * Drops the records of a service without stopping anything, for a record a
 * person has dealt with by hand.
 */
export function forgetService(
  root: string,
  name: string,
  log: (line: string) => void,
): void {
  const records = readRecords(root).filter(({ service }) => service === name);
  if (records.length === 0) {
    log(`Nothing is recorded for ${name}.`);
    return;
  }
  dropRecords(
    root,
    records.map(({ pid }) => pid),
  );
  for (const { pid } of records) {
    log(
      `${name} (pid ${String(pid)}): record dropped. Nothing was stopped: if it is running, it is still running.`,
    );
  }
}
