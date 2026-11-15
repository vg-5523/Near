/**
 * Starting and stopping this worktree's dev services, so that the tools can
 * only ever stop what they themselves started (`docs/PARALLEL.md`,
 * "Processes").
 *
 * A start refuses a port anything already accepts on, spawns the service
 * detached with its output in `.dev/logs/<service>.log`, records it in the same
 * tick, and waits for the row's proof at the address it is served at. A
 * service served to this machine only must also not answer at any of this
 * machine's network addresses, and a service that serves an Expo manifest
 * must announce the host it was asked for: a proof at an address shows where
 * a service listens, not what it tells a phone. A service already recorded as
 * alive is left running only if all of these hold. A stop acts on each record by the
 * verdict of the stop call: alive is stopped and confirmed gone, gone is
 * dropped, an id reused by another program is left running and dropped, and
 * unknown keeps the record and says that what was stopped is not known.
 *
 * Owns: the start and stop decisions and the order of their steps.
 * Delegates: records, the alive decision and the stop call, to
 * `processes.ts`; the table of services, to `scripts/dev-services.ts`.
 */

import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  writeSync,
} from "node:fs";
import { createConnection } from "node:net";
import { networkInterfaces } from "node:os";
import { dirname } from "node:path";
import type { DevService, Proof } from "../dev-services.ts";
import { cleanChildEnv, ToolError } from "./git.ts";
import { serviceLogPath, setupLockPath } from "./paths.ts";
import {
  dropRecord,
  processState,
  queryCreationTimes,
  readRecords,
  spawnRecorded,
  stopRecorded,
  US_PER_MS,
  waitUntilGone,
  type CreationTimes,
  type ProcessRecord,
  type StopReport,
} from "./processes.ts";
import { isLoopbackAddress, ownIPv4Addresses, type Reach } from "./reach.ts";
import type { SlotEnv } from "./slots.ts";

const PROOF_POLL_MS = 250;
const CONNECT_TIMEOUT_MS = 1000;
const REQUEST_TIMEOUT_MS = 2000;
const GONE_TIMEOUT_MS = 10_000;
/** How long the proof of a service already running is tried before it fails. */
const CONFIRM_TIMEOUT_MS = 5000;
const LOG_TAIL_LINES = 40;
/** How long a manifest may take; the first one after a start is built on the spot. */
const MANIFEST_TIMEOUT_MS = 30_000;

/** Says whether something accepts a TCP connection at `host`:`port`. */
type PortProber = (host: string, port: number) => Promise<boolean>;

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
  return [
    ...new Set([
      "127.0.0.1",
      "::1",
      ...ownIPv4Addresses(interfaces).map(({ address }) => address),
    ]),
  ];
}

/** The real prober: a TCP connection attempt that gives up after a second. */
function tcpAccepts(host: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = createConnection({ host, port });
    const finish = (accepted: boolean) => {
      socket.destroy();
      resolve(accepted);
    };
    socket.setTimeout(CONNECT_TIMEOUT_MS, () => {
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

/**
 * The services named, once each, in the order first named.
 *
 * @throws ToolError naming the services there are, when a name is unknown.
 */
function servicesByName(
  services: readonly DevService[],
  names: readonly string[],
): DevService[] {
  return [...new Set(names)].map((name) => {
    const service = services.find((s) => s.name === name);
    if (service === undefined) {
      throw new ToolError(
        `There is no service named ${name}. The services are: ${services.map((s) => s.name).join(", ")}.`,
      );
    }
    return service;
  });
}

/**
 * The services a start acts on: those named, or with no names those marked as
 * started by default.
 *
 * @throws ToolError when a name is unknown.
 */
export function servicesToStart(
  services: readonly DevService[],
  names: readonly string[],
): DevService[] {
  return names.length === 0
    ? services.filter((s) => s.startsByDefault)
    : servicesByName(services, names);
}

/**
 * The services a stop acts on: those named, or with no names all of them.
 *
 * @throws ToolError when a name is unknown.
 */
export function servicesToStop(
  services: readonly DevService[],
  names: readonly string[],
): DevService[] {
  return names.length === 0 ? [...services] : servicesByName(services, names);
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

/** The address a service served as `reach` is proven at. */
export function proofHost(reach: Reach): string {
  return reach.kind === "machine" ? "127.0.0.1" : reach.address;
}

/** A URL to `host`:`port`, with an IPv6 host in brackets. */
function urlOf(host: string, port: number, path = ""): string {
  const shown = host.includes(":") ? `[${host}]` : host;
  return `http://${shown}:${String(port)}${path}`;
}

/** A GET on `host`; null when nothing answered in time. */
async function request(
  host: string,
  port: number,
  path: string,
): Promise<Response | null> {
  try {
    return await fetch(urlOf(host, port, path), {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    // Refused, reset or timed out: the service is not answering yet.
    return null;
  }
}

/** A header value percent-decoded, or as it is when it is not valid encoding. */
function decoded(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    // Not percent-encoding: compared as it stands.
    return value;
  }
}

/**
 * What one check of a proof found: it holds, it does not, or the system could
 * not be asked whether the process is alive.
 */
type ProofResult = "holds" | "fails" | "unknown";

/** Checks a proof once, at `host`. */
async function checkProof(
  proof: Proof,
  record: ProcessRecord,
  host: string,
  port: number,
  system: DevSystem,
): Promise<ProofResult> {
  if (proof.kind === "whoami") {
    const response = await request(host, port, "/whoami");
    if (response === null) {
      return "fails";
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      // An answer that is not JSON is not this service's /whoami.
      return "fails";
    }
    return typeof body === "object" &&
      body !== null &&
      "pid" in body &&
      body.pid === record.pid
      ? "holds"
      : "fails";
  }
  if (proof.kind === "header") {
    const response = await request(host, port, proof.path);
    if (response === null) {
      return "fails";
    }
    try {
      await response.body?.cancel();
    } catch {
      // A body that already failed needs no cancelling; the headers stand.
    }
    const value = response.headers.get(proof.header);
    return value !== null && decoded(value) === proof.value ? "holds" : "fails";
  }
  if (!(await system.probe(host, port))) {
    return "fails";
  }
  const state = processState(record, system.queryTimes([record.pid]));
  return state === "alive"
    ? "holds"
    : state === "unknown"
      ? "unknown"
      : "fails";
}

/** One line naming a record. */
function label(record: ProcessRecord): string {
  return `${record.service} (pid ${String(record.pid)})`;
}

/**
 * Drops a record and says what happened to its process; when the record
 * cannot be dropped, says both that and why. Says whether it was dropped.
 */
function dropAndSay(
  root: string,
  record: ProcessRecord,
  system: DevSystem,
  happened: string,
): boolean {
  try {
    dropRecord(root, record);
  } catch (error) {
    system.log(
      `${label(record)}: ${happened}; but its record could not be dropped: ${error instanceof Error ? error.message : String(error)}`,
    );
    return false;
  }
  system.log(`${label(record)}: ${happened}; record dropped`);
  return true;
}

/**
 * Stops a recorded process as `processes.ts` says and settles its record:
 * stopped and confirmed gone, or gone, or reused, drops it; anything less
 * keeps it. Whether it is gone is decided from what remains after the wait
 * alone. Says whether the record was settled.
 */
async function stopAndConfirm(
  root: string,
  record: ProcessRecord,
  system: DevSystem,
): Promise<boolean> {
  const report = system.stop(record);
  if (report.verdict === "gone") {
    return dropAndSay(root, record, system, "had already ended");
  }
  if (report.verdict === "reused") {
    return dropAndSay(
      root,
      record,
      system,
      "its id now belongs to another program, which was left running",
    );
  }
  if (report.verdict === "unknown") {
    const arrived = [
      ...report.processes.map(
        ({ pid, outcome }) => `${outcome} ${String(pid)}`,
      ),
      ...report.unreadLines,
    ];
    system.log(
      `${label(record)}: the stop call could not say whether it is running, or did not finish, so it is not known what was stopped${arrived.length === 0 ? "" : ` (it reported: ${arrived.join("; ")})`}; record kept`,
    );
    return false;
  }
  const remaining = await system.waitGone(report.processes, GONE_TIMEOUT_MS);
  const failed = report.processes.filter(({ outcome }) => outcome === "failed");
  if (remaining === "unknown") {
    system.log(
      `${label(record)}: not confirmed gone (the system could not be asked); record kept`,
    );
    return false;
  }
  if (remaining.length > 0) {
    const why = failed
      .filter(({ pid }) => remaining.includes(pid))
      .map(
        ({ pid, failure }) =>
          `; pid ${String(pid)} could not be stopped: ${failure ?? "no message"}`,
      )
      .join("");
    system.log(
      `${label(record)}: not confirmed gone (still running: ${remaining.join(", ")}${why}); record kept`,
    );
    return false;
  }
  for (const { pid, failure } of failed) {
    system.log(
      `${label(record)}: pid ${String(pid)} could not be stopped (${failure ?? "no message"}), but it has since ended`,
    );
  }
  const ids = report.processes.map(({ pid }) => pid).join(", ");
  return dropAndSay(
    root,
    record,
    system,
    `stopped, with its descendants; gone: ${ids}`,
  );
}

/**
 * The first of this machine's network addresses at which a service still
 * answers as itself, or null when it answers at none.
 */
async function networkAnswer(
  service: DevService,
  record: ProcessRecord,
  port: number,
  system: DevSystem,
): Promise<string | null> {
  for (const host of system.hosts.filter((h) => !isLoopbackAddress(h))) {
    if (
      (await checkProof(service.proof, record, host, port, system)) === "holds"
    ) {
      return host;
    }
  }
  return null;
}

/**
 * The host an Expo dev server's manifest announces when asked at `host`, as
 * Expo Go asks for it, or null when no manifest with a host came back.
 */
async function announcedHost(
  host: string,
  port: number,
): Promise<{ readonly host: string | null; readonly problem: string | null }> {
  const { manifest, problem } = await fetchManifest(host, port);
  const hostUri = manifestText(manifest, "expoClient", "hostUri");
  return {
    host: hostUri === null ? null : (hostUri.split(":")[0] ?? null),
    problem,
  };
}

/** How much of an answer that is not a manifest is shown. */
const ANSWER_SHOWN_CHARS = 200;

/**
 * The Expo dev server's manifest, asked for at `host` as Expo Go asks for it,
 * or null with what came back instead.
 */
async function fetchManifest(
  host: string,
  port: number,
): Promise<{ readonly manifest: unknown; readonly problem: string | null }> {
  let response: Response;
  try {
    response = await fetch(urlOf(host, port, "/"), {
      headers: {
        "expo-platform": "android",
        accept: "application/expo+json,application/json",
      },
      signal: AbortSignal.timeout(MANIFEST_TIMEOUT_MS),
    });
  } catch (error) {
    return {
      manifest: null,
      problem: `no answer (${error instanceof Error ? error.message : String(error)})`,
    };
  }
  const text = await response.text();
  if (!response.ok) {
    return {
      manifest: null,
      problem: `${String(response.status)}: ${text.trim().slice(0, ANSWER_SHOWN_CHARS)}`,
    };
  }
  try {
    const manifest: unknown = JSON.parse(text);
    return { manifest, problem: null };
  } catch {
    // An answer that is not JSON is not a manifest; it is shown instead.
    return {
      manifest: null,
      problem: `${String(response.status)}, not JSON: ${text.trim().slice(0, ANSWER_SHOWN_CHARS)}`,
    };
  }
}

/** The text at `extra.<section>.<field>` of a manifest, or null. */
function manifestText(
  manifest: unknown,
  section: string,
  field: string,
): string | null {
  if (
    typeof manifest !== "object" ||
    manifest === null ||
    !("extra" in manifest) ||
    typeof manifest.extra !== "object" ||
    manifest.extra === null
  ) {
    return null;
  }
  const part: unknown = (manifest.extra as Record<string, unknown>)[section];
  if (typeof part !== "object" || part === null) {
    return null;
  }
  const value: unknown = (part as Record<string, unknown>)[field];
  return typeof value === "string" && value !== "" ? value : null;
}

/**
 * The Expo account the dev server's manifest names (`extra.expoGo.username`),
 * which Expo Go on an iPhone checks against its own; null when it names none,
 * as when nobody is signed in on this machine or Expo is offline. It asks the
 * dev server on this machine only.
 */
export async function manifestAccount(
  host: string,
  port: number,
): Promise<string | null> {
  return manifestText(
    (await fetchManifest(host, port)).manifest,
    "expoGo",
    "username",
  );
}

/**
 * Whether a proven service is served as asked: one served to this machine only
 * must not answer at a network address, and one that serves an Expo manifest
 * must announce the host it was asked for. Says what it found.
 */
async function servedAsAsked(
  input: StartInput,
  service: DevService,
  record: ProcessRecord,
  system: DevSystem,
): Promise<boolean> {
  const port = input.slot[service.portKey];
  if (input.reach.kind === "machine") {
    const host = await networkAnswer(service, record, port, system);
    if (host !== null) {
      system.log(
        service.proof.kind === "answers"
          ? `${service.name}: asked for this machine only, but something answers at ${urlOf(host, port)} on its port; its proof (answers) cannot show whether that is pid ${String(record.pid)} or another program`
          : `${service.name}: asked for this machine only, but pid ${String(record.pid)} also answers at ${urlOf(host, port)}, an address other machines can reach (it may have been started for phones)`,
      );
      return false;
    }
  }
  if (!service.announcesHost) {
    return true;
  }
  const expected = proofHost(input.reach);
  const { host: announced, problem } = await announcedHost(expected, port);
  if (problem !== null) {
    system.log(
      `${service.name}: its manifest request answered ${problem}.${input.reach.kind === "network" ? " Online, with someone signed in, Expo reaches its servers for every manifest: phone mode then needs the internet." : ""}`,
    );
    return false;
  }
  if (announced !== expected) {
    system.log(
      `${service.name}: its manifest announces ${announced ?? "no host"}, not ${expected}, so an app loaded from it would look for the server elsewhere (it may have been started for another address)`,
    );
    return false;
  }
  system.log(`${service.name}: its manifest announces ${announced}`);
  return true;
}

/** What a start needs besides the system. */
interface StartInput {
  /** The worktree whose `.dev/` holds the records and logs. */
  readonly root: string;
  readonly services: readonly DevService[];
  readonly slot: SlotEnv;
  /** Who the services are served to. */
  readonly reach: Reach;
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
  const wanted = servicesToStart(input.services, input.names);
  const notForPhones = wanted.filter((s) => !s.servesPhones);
  if (input.reach.kind === "network" && notForPhones.length > 0) {
    throw new ToolError(
      `${notForPhones.map((s) => s.name).join(", ")} serves this machine only and cannot be served to phones. Nothing was started.`,
    );
  }
  if (wanted.length === 0) {
    system.log(
      `No service starts by default. Name one: npm run dev:start -- <${input.services.map((s) => s.name).join("|")}>`,
    );
    return true;
  }
  const setupLock = setupLockPath(input.root);
  if (existsSync(setupLock)) {
    throw new ToolError(
      `A setup lock is present in this worktree, at ${setupLock}: a setup may be running, and a service started under it could find node_modules half installed. Nothing was started. Run npm run setup here: it waits for a running setup, or says whether the lock is left over.`,
    );
  }
  const records = readRecords(input.root);
  const times = system.queryTimes(records.map(({ pid }) => pid));
  const reviewed = records.map((record) => ({
    record,
    state: processState(record, times),
  }));
  const unknown = reviewed.filter(({ state }) => state === "unknown");
  if (unknown.length > 0) {
    throw new ToolError(
      `The system could not say whether these recorded processes are running: ${unknown.map(({ record }) => label(record)).join(", ")}. Nothing was started. Try again, or run npm run dev:stop.`,
    );
  }
  for (const { record, state } of reviewed) {
    if (state !== "alive") {
      dropRecord(input.root, record);
      system.log(
        `${label(record)}: ${state === "gone" ? "had ended" : "its id now belongs to another program, left running"}; record dropped`,
      );
    }
  }
  let succeeded = true;
  for (const service of wanted) {
    const running = reviewed.find(
      ({ record, state }) =>
        state === "alive" && record.service === service.name,
    );
    const started =
      running === undefined
        ? await startOne(input, service, system)
        : await confirmRunning(input, service, running.record, times, system);
    succeeded = started && succeeded;
  }
  return succeeded;
}

/**
 * Checks the proof of a service already recorded as alive, retrying for a few
 * seconds, since a healthy service may be slow to answer.
 */
async function confirmRunning(
  input: StartInput,
  service: DevService,
  record: ProcessRecord,
  times: CreationTimes,
  system: DevSystem,
): Promise<boolean> {
  const createdUs = times === "unknown" ? null : times.get(record.pid);
  const started =
    createdUs === null || createdUs === undefined
      ? "at an unknown time"
      : new Date(createdUs / US_PER_MS).toISOString();
  const port = input.slot[service.portKey];
  const host = proofHost(input.reach);
  const deadline = Date.now() + CONFIRM_TIMEOUT_MS;
  let result = await checkProof(service.proof, record, host, port, system);
  while (result !== "holds" && Date.now() < deadline) {
    await sleep(PROOF_POLL_MS);
    result = await checkProof(service.proof, record, host, port, system);
  }
  if (result === "unknown") {
    system.log(
      `${service.name}: recorded as running, pid ${String(record.pid)}, started ${started}, but the system could not be asked whether that process is alive, so its proof (${service.proof.kind}) could not be checked. Try again.`,
    );
    return false;
  }
  if (result === "fails") {
    system.log(
      `${service.name}: recorded as running, pid ${String(record.pid)}, started ${started}, but its proof (${service.proof.kind}) does not hold at ${urlOf(host, port)}${input.reach.kind === "network" ? " (it may have been started for this machine only)" : ""}. Stop it with npm run dev:stop -- ${service.name}, then start it again.`,
    );
    return false;
  }
  if (!(await servedAsAsked(input, service, record, system))) {
    system.log(
      `${service.name}: left running. Stop it with npm run dev:stop -- ${service.name}, then start it again.`,
    );
    return false;
  }
  system.log(
    `${service.name}: already running, pid ${String(record.pid)}, started ${started}, proven by ${service.proof.kind}; left running`,
  );
  return true;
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
  const logPath = serviceLogPath(input.root, service.name);
  mkdirSync(dirname(logPath), { recursive: true });
  const logFd = openSync(logPath, "a");
  let spawned;
  try {
    writeSync(
      logFd,
      `\n--- dev:start ${service.name} on port ${String(port)}, ${new Date().toISOString()}\n`,
    );
    spawned = await spawnRecorded(
      input.root,
      service.name,
      process.execPath,
      [service.entry, ...service.args(input.slot, input.reach)],
      {
        cwd: service.cwd,
        env: { ...cleanChildEnv(), ...service.env(input.slot, input.reach) },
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
  const host = proofHost(input.reach);
  const deadline = Date.now() + service.proofTimeoutMs;
  while (Date.now() < deadline && exitCode === undefined) {
    if (
      (await checkProof(service.proof, record, host, port, system)) === "holds"
    ) {
      if (!(await servedAsAsked(input, service, record, system))) {
        system.log(`${service.name}: stopping it`);
        await stopAndConfirm(input.root, record, system);
        return false;
      }
      system.log(
        service.proof.kind === "answers"
          ? `${service.name}: up at ${urlOf(host, port)} (weaker proof: the process is alive and the port answers, which does not show the answer came from it)`
          : `${service.name}: up at ${urlOf(host, port)}, proven by ${service.proof.kind}`,
      );
      system.log(
        input.reach.kind === "machine"
          ? `${service.name}: served to this machine only; it does not answer at this machine's network addresses`
          : `${service.name}: served to the network; it answered at ${host} from this machine, which does not prove a phone can reach it`,
      );
      return true;
    }
    await sleep(PROOF_POLL_MS);
  }
  if (exitCode === undefined) {
    system.log(
      `${service.name}: no proof within ${String(service.proofTimeoutMs)} ms; stopping it`,
    );
    await stopAndConfirm(input.root, record, system);
  } else {
    dropAndSay(
      input.root,
      record,
      system,
      `exited with code ${String(exitCode)} before it was proven; nothing stopped`,
    );
  }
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
    servicesToStop(services, names).map(({ name }) => name),
  );
  const records = readRecords(root).filter(
    (record) => names.length === 0 || wanted.has(record.service),
  );
  if (records.length === 0) {
    system.log("Nothing recorded to stop.");
    return true;
  }
  let succeeded = true;
  for (const record of records) {
    succeeded = (await stopAndConfirm(root, record, system)) && succeeded;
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
  for (const record of records) {
    dropRecord(root, record);
    log(
      `${label(record)}: record dropped. Nothing was stopped: if it is running, it is still running.`,
    );
  }
}
