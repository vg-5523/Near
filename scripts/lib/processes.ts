/**
 * Knowing that a process is the one this worktree's tools started, and stopping
 * only that process and what it started.
 *
 * A record is written in the same tick as the spawn, with two times from this
 * process's clock: just before the spawn call and just after it returned. A
 * recorded process is alive only if a process with its id exists and the
 * system's creation time for it lies inside that window, with a little slack
 * either side. Anything else with that id is another program that reused it. The
 * system is asked through PowerShell; when that answer cannot be had, the
 * state is "unknown", which is never taken for alive or for gone.
 *
 * Stopping is one PowerShell call that checks the root again, walks down from
 * it accepting a child only if it was created after its parent, and stops each
 * accepted process by its id, through a handle opened before its start time is
 * compared. No process is ever chosen by its name, its port or its command
 * line.
 *
 * Owns: `.dev/processes.json` and its lock, the alive decision, and the stop
 * script.
 * Concurrency: every read-change-write of the records runs under the records
 * lock, synchronously, so a record still lands in the spawn's tick.
 * Invariants: Windows only; on another system every call that inspects or stops
 * a process refuses with a `ToolError`. Creation times are integer epoch
 * microseconds everywhere.
 */

import {
  spawn,
  spawnSync,
  type ChildProcess,
  type SpawnOptions,
} from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { withLock } from "./dir-lock.ts";
import { ToolError } from "./git.ts";
import { devDir, recordsLockPath, recordsPath } from "./paths.ts";

/** How far before the spawn call a creation time may lie and still match. */
const SPAWN_START_SLACK_MS = 1000;

/**
 * How far after the spawn call returned a creation time may lie and still
 * match. The system creates the process before the call returns, and both
 * times come from the same system clock, so a matching creation time is never
 * later than the stamp: the slack covers only rounding to milliseconds and the
 * clock's update step. A wider one would let an id the system gave to another
 * process just after ours ended read as ours.
 */
const SPAWN_END_SLACK_MS = 50;

/** How long to wait for the reason a spawn gave no process id. */
const SPAWN_ERROR_WAIT_MS = 1000;

/** Microseconds in a millisecond: creation times are µs, this process's clock ms. */
export const US_PER_MS = 1000;

/**
 * The largest difference, in microseconds, between two readings of one
 * process's creation time: the system's process table and a process handle
 * round it differently.
 */
const SAME_PROCESS_TOLERANCE_US = 1000;

const POWERSHELL_TIMEOUT_MS = 30_000;
const RECORDS_LOCK_WAIT_MS = 10_000;
const GONE_POLL_MS = 250;

/** One process a tool started, as `.dev/processes.json` holds it. */
export interface ProcessRecord {
  /** The service's name in the dev services table, or the tool's own label. */
  readonly service: string;
  readonly pid: number;
  /** This process's clock just before the spawn call, epoch ms. */
  readonly spawnStartMs: number;
  /** This process's clock just after the spawn call returned, epoch ms. */
  readonly spawnEndMs: number;
}

/**
 * What the system says about a recorded process: `alive` (its id and creation
 * time match), `gone` (no process has its id), `reused` (another program has
 * its id) or `unknown` (the system could not be asked, or gave no time).
 */
type ProcessState = "alive" | "gone" | "reused" | "unknown";

/**
 * Creation times by process id, in integer epoch µs, as the system reported
 * them: an id that is absent has no process, and a null time is one the system
 * did not give. The whole answer is "unknown" when the system could not be
 * asked.
 */
export type CreationTimes = ReadonlyMap<number, number | null> | "unknown";

function isRecord(value: unknown): value is ProcessRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "service" in value &&
    "pid" in value &&
    "spawnStartMs" in value &&
    "spawnEndMs" in value &&
    typeof value.service === "string" &&
    Number.isSafeInteger(value.pid) &&
    typeof value.spawnStartMs === "number" &&
    Number.isFinite(value.spawnStartMs) &&
    typeof value.spawnEndMs === "number" &&
    Number.isFinite(value.spawnEndMs)
  );
}

/** Whether two records name the same start of the same process. */
function sameRecord(a: ProcessRecord, b: ProcessRecord): boolean {
  return (
    a.pid === b.pid &&
    a.service === b.service &&
    a.spawnStartMs === b.spawnStartMs &&
    a.spawnEndMs === b.spawnEndMs
  );
}

/**
 * Reads a worktree's process records; an absent file holds none.
 *
 * @throws ToolError when the file cannot be read or is not a list of records,
 * since a record nobody can read may be a running process.
 */
export function readRecords(root: string): ProcessRecord[] {
  const path = recordsPath(root);
  if (!existsSync(path)) {
    return [];
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new ToolError(
      `${path} cannot be read, so the processes it records may still be running. Read it, and stop them by hand by the ids it names.`,
      { cause: error },
    );
  }
  if (!Array.isArray(parsed) || !parsed.every(isRecord)) {
    throw new ToolError(
      `${path} is not a list of process records, so the processes it records may still be running. Read it, and stop them by hand by the ids it names.`,
    );
  }
  return parsed;
}

/** Replaces the records file through a file renamed into place. */
function writeRecordsFile(
  root: string,
  records: readonly ProcessRecord[],
): void {
  const path = recordsPath(root);
  mkdirSync(devDir(root), { recursive: true });
  const temporary = `${path}.${String(process.pid)}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(records, null, 2)}\n`);
  renameSync(temporary, path);
}

const RECORDS_LOCK = {
  waitMs: RECORDS_LOCK_WAIT_MS,
  advice:
    "An update of the records takes under a second, so if that process is gone the folder is left over and may be removed by hand.",
};

/**
 * Reads, changes and writes a worktree's records under the records lock.
 *
 * @throws ToolError when the lock stays held or the records are unreadable.
 */
function updateRecords(
  root: string,
  change: (records: ProcessRecord[]) => readonly ProcessRecord[],
): void {
  withLock(recordsLockPath(root), RECORDS_LOCK, () => {
    writeRecordsFile(root, change(readRecords(root)));
  });
}

/** Replaces a worktree's records, under the records lock. */
export function writeRecords(
  root: string,
  records: readonly ProcessRecord[],
): void {
  updateRecords(root, () => records);
}

/** Removes a record, matched on its id and its spawn times, keeping the rest. */
export function dropRecord(root: string, record: ProcessRecord): void {
  updateRecords(root, (records) =>
    records.filter((other) => !sameRecord(other, record)),
  );
}

/** A process started by `spawnRecorded`, and its record. */
interface RecordedSpawn {
  readonly child: ChildProcess;
  readonly record: ProcessRecord;
}

/**
 * Writes the record of a child already spawned, ending the child through its
 * own handle if the record cannot be written.
 *
 * @throws ToolError naming the id, after ending the child.
 */
function recordOrEnd(
  write: () => void,
  child: ChildProcess,
  service: string,
): void {
  try {
    write();
  } catch (error) {
    child.kill();
    throw new ToolError(
      `${service} (pid ${String(child.pid)}) was started but its record could not be written, so it was ended.`,
      { cause: error },
    );
  }
}

/**
 * Starts a process and records it in the worktree's `.dev/processes.json`
 * before anything is awaited, so an interrupted caller still leaves the record.
 * The whole read, spawn and write runs under the records lock, synchronously.
 *
 * @throws ToolError when the system gave the process no id, with the reason the
 * spawn reported, or when the record could not be written, in which case the
 * process is ended through its own handle first.
 */
export async function spawnRecorded(
  root: string,
  service: string,
  command: string,
  args: readonly string[],
  options: SpawnOptions,
): Promise<RecordedSpawn> {
  const started = withLock(recordsLockPath(root), RECORDS_LOCK, () => {
    const existing = readRecords(root);
    const spawnStartMs = Date.now();
    const child = spawn(command, args, options);
    const spawnEndMs = Date.now();
    const startError = new Promise<Error>((resolve) => {
      // The first error of a start that failed is its reason; a later error of
      // a running child is the service's own and reaches its log.
      child.on("error", resolve);
    });
    if (child.pid === undefined) {
      return { startError };
    }
    const record = { service, pid: child.pid, spawnStartMs, spawnEndMs };
    recordOrEnd(
      () => {
        writeRecordsFile(root, [...existing, record]);
      },
      child,
      service,
    );
    return { spawned: { child, record } };
  });
  if (started.spawned !== undefined) {
    return started.spawned;
  }
  const cause = await Promise.race([
    started.startError,
    new Promise<null>((resolve) =>
      setTimeout(() => {
        resolve(null);
      }, SPAWN_ERROR_WAIT_MS),
    ),
  ]);
  throw new ToolError(
    `${service} could not be started: it was given no id (${cause === null ? "the system gave no reason" : cause.message}).`,
    { cause },
  );
}

/** The window a recorded process's creation time must lie in, in epoch µs. */
function windowUs(record: ProcessRecord): [number, number] {
  return [
    Math.floor((record.spawnStartMs - SPAWN_START_SLACK_MS) * US_PER_MS),
    Math.ceil((record.spawnEndMs + SPAWN_END_SLACK_MS) * US_PER_MS),
  ];
}

/** Decides a recorded process's state from the system's creation times. */
export function processState(
  record: ProcessRecord,
  times: CreationTimes,
): ProcessState {
  if (times === "unknown") {
    return "unknown";
  }
  if (!times.has(record.pid)) {
    return "gone";
  }
  const created = times.get(record.pid);
  if (created === undefined || created === null) {
    return "unknown";
  }
  const [earliest, latest] = windowUs(record);
  return created >= earliest && created <= latest ? "alive" : "reused";
}

/**
 * Refuses on any system but Windows, where every process tool works.
 *
 * @throws ToolError naming the action and the system.
 */
export function requireWindows(action: string): void {
  if (process.platform !== "win32") {
    throw new ToolError(
      `${action} works on Windows only, and this is ${process.platform}.`,
    );
  }
}

/** Windows PowerShell, by its full path, so no folder on the search path can stand in for it. */
function powerShellPath(): string {
  const systemRoot = process.env["SystemRoot"];
  if (systemRoot === undefined || systemRoot === "") {
    throw new ToolError(
      "SystemRoot is not set, so Windows PowerShell cannot be found by its full path.",
    );
  }
  return join(
    systemRoot,
    "System32",
    "WindowsPowerShell",
    "v1.0",
    "powershell.exe",
  );
}

/**
 * The PowerShell every script starts with: strict errors, no progress output,
 * and the one conversion of a time to integer epoch microseconds.
 */
const PRELUDE = `
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
function ConvertTo-EpochUs($Time) {
  if ($null -eq $Time) { return $null }
  return [long](($Time.ToUniversalTime().Ticks - 621355968000000000) / 10)
}
`;

/** What a PowerShell script printed, and whether it reached its last line. */
interface PowerShellOutput {
  readonly lines: readonly string[];
  /** True only when it exited zero and printed `END` last. */
  readonly complete: boolean;
}

/**
 * Runs a PowerShell script and returns the lines it printed before `END`, or
 * every line it printed when it failed, timed out or never reached `END`.
 */
function runPowerShell(script: string): PowerShellOutput {
  const result = spawnSync(
    powerShellPath(),
    [
      "-NoProfile",
      "-NonInteractive",
      "-EncodedCommand",
      Buffer.from(PRELUDE + script, "utf16le").toString("base64"),
    ],
    { encoding: "utf8", timeout: POWERSHELL_TIMEOUT_MS, windowsHide: true },
  );
  // A spawn that failed outright leaves no output, whatever the types say.
  const stdout: unknown = result.stdout;
  const lines = (typeof stdout === "string" ? stdout : "")
    .split(/\r?\n/u)
    .filter((line) => line !== "");
  const complete =
    result.error === undefined && result.status === 0 && lines.at(-1) === "END";
  return { lines: complete ? lines.slice(0, -1) : lines, complete };
}

/**
 * Asks the system for the creation time of each process id, in one call.
 *
 * Returns "unknown" when the call fails, times out or answers something it
 * cannot read.
 */
export function queryCreationTimes(pids: readonly number[]): CreationTimes {
  requireWindows("Inspecting a process");
  if (pids.length === 0) {
    return new Map();
  }
  if (!pids.every((pid) => Number.isSafeInteger(pid) && pid >= 0)) {
    return "unknown";
  }
  const { lines, complete } = runPowerShell(
    [
      `$filter = 'ProcessId=${pids.join(" OR ProcessId=")}'`,
      "foreach ($p in @(Get-CimInstance -ClassName Win32_Process -Filter $filter)) {",
      "  $created = ConvertTo-EpochUs $p.CreationDate",
      '  "{0} {1}" -f $p.ProcessId, $(if ($null -eq $created) { "-" } else { $created })',
      "}",
      '"END"',
    ].join("\n"),
  );
  if (!complete) {
    return "unknown";
  }
  const times = new Map<number, number | null>();
  for (const line of lines) {
    const match = /^([0-9]+) ([0-9]+|-)$/u.exec(line);
    if (match?.[1] === undefined || match[2] === undefined) {
      return "unknown";
    }
    times.set(Number(match[1]), match[2] === "-" ? null : Number(match[2]));
  }
  return times;
}

/**
 * Says whether the process that was `pid` at `atMs` has certainly ended: no
 * process has the id, or the one that has it was created later. Null when the
 * system cannot tell.
 */
export function processEndedSince(pid: number, atMs: number): boolean | null {
  const times = queryCreationTimes([pid]);
  if (times === "unknown") {
    return null;
  }
  if (!times.has(pid)) {
    return true;
  }
  const created = times.get(pid);
  if (created === undefined || created === null) {
    return null;
  }
  return created > atMs * US_PER_MS + SAME_PROCESS_TOLERANCE_US;
}

/**
 * The PowerShell function that decides what to stop: given a table of
 * processes (`Id`, `Parent`, `Created` in epoch µs), a root id and its window,
 * it returns the verdict and the accepted processes, root first. A root with
 * no creation time is `UNKNOWN`, never taken for another program.
 *
 * It is the same text in the stop script and in the test that feeds it a
 * made-up table.
 */
const SELECT_TREE_FUNCTION = `
function Select-Tree($Table, [long]$RootId, [long]$EarliestUs, [long]$LatestUs) {
  $root = @($Table | Where-Object { $_.Id -eq $RootId }) | Select-Object -First 1
  if ($null -eq $root) { return @('GONE') }
  if ($null -eq $root.Created) { return @('UNKNOWN') }
  if ($root.Created -lt $EarliestUs -or $root.Created -gt $LatestUs) { return @('REUSED') }
  $accepted = New-Object 'System.Collections.Generic.List[object]'
  $seen = New-Object 'System.Collections.Generic.HashSet[long]'
  [void]$seen.Add([long]$root.Id)
  $accepted.Add($root)
  for ($i = 0; $i -lt $accepted.Count; $i++) {
    $parent = $accepted[$i]
    foreach ($child in $Table) {
      if ($child.Parent -eq $parent.Id -and $null -ne $child.Created -and $child.Created -gt $parent.Created -and $seen.Add([long]$child.Id)) {
        $accepted.Add($child)
      }
    }
  }
  return @('ALIVE') + $accepted.ToArray()
}
`;

/** The verdicts `Select-Tree` prints, and what each means here. */
const VERDICTS = {
  ALIVE: "alive",
  GONE: "gone",
  REUSED: "reused",
  UNKNOWN: "unknown",
} as const;

function verdictOf(line: string | undefined): ProcessState | null {
  return line === "ALIVE" ||
    line === "GONE" ||
    line === "REUSED" ||
    line === "UNKNOWN"
    ? VERDICTS[line]
    : null;
}

/** The decision of `Select-Tree`, as the script prints it. */
interface TreeSelection {
  readonly verdict: ProcessState;
  /** The accepted processes, root first, each with its creation time in µs. */
  readonly accepted: readonly {
    readonly pid: number;
    readonly createdUs: number;
  }[];
}

/** What happened to one process the stop script accepted. */
interface StoppedProcess {
  readonly pid: number;
  readonly createdUs: number;
  /**
   * `stopped` when it was stopped; `exited` when it had already ended (a console
   * host ends with its owner); `failed` when it may still be running.
   */
  readonly outcome: "stopped" | "exited" | "failed";
  /** The error, when it failed. */
  readonly failure: string | null;
}

/** What `stopRecorded` did. */
export interface StopReport {
  /**
   * `stopped` when the root matched and its accepted tree was acted on; `gone`
   * and `reused` when it stopped nothing; `unknown` when the root's state could
   * not be read, or the call did not finish, so what was stopped is not known.
   */
  readonly verdict: "stopped" | "gone" | "reused" | "unknown";
  /** One entry per line of the stop loop that arrived, complete or not. */
  readonly processes: readonly StoppedProcess[];
  /** Output lines that arrived but could not be read, for the message. */
  readonly unreadLines: readonly string[];
}

/**
 * The stop loop. Each accepted process is opened by id and its handle taken
 * before its start time is compared and before it is stopped, so the check and
 * the kill use the one handle, and while it is open the system cannot give the
 * id to another process.
 */
const STOP_LOOP = `
foreach ($p in @($selection | Select-Object -Skip 1)) {
  try { $h = [System.Diagnostics.Process]::GetProcessById([int]$p.Id) } catch { "EXITED {0} {1}" -f $p.Id, $p.Created; continue }
  try {
    $null = $h.Handle
    $startUs = ConvertTo-EpochUs $h.StartTime
    if ([Math]::Abs($startUs - $p.Created) -gt ${String(SAME_PROCESS_TOLERANCE_US)}) { "EXITED {0} {1}" -f $p.Id, $p.Created; continue }
    $h.Kill()
    "STOPPED {0} {1}" -f $p.Id, $p.Created
  } catch {
    $message = $_.Exception.Message -replace "\\s+", " "
    $exited = $false
    try { $exited = $h.HasExited } catch { $exited = $false }
    if ($exited) { "EXITED {0} {1}" -f $p.Id, $p.Created }
    else { "FAILED {0} {1} {2}" -f $p.Id, $p.Created, $message }
  } finally { $h.Dispose() }
}
`;

const OUTCOMES = {
  STOPPED: "stopped",
  EXITED: "exited",
  FAILED: "failed",
} as const;

/** Reads the stop loop's lines into processes, keeping what it cannot read. */
function readStopLines(lines: readonly string[]): {
  processes: StoppedProcess[];
  unreadLines: string[];
} {
  const processes: StoppedProcess[] = [];
  const unreadLines: string[] = [];
  for (const line of lines) {
    const match = /^(STOPPED|EXITED|FAILED) ([0-9]+) ([0-9]+)(?: (.*))?$/u.exec(
      line,
    );
    const kind = match?.[1];
    if (
      (kind !== "STOPPED" && kind !== "EXITED" && kind !== "FAILED") ||
      match?.[2] === undefined ||
      match[3] === undefined
    ) {
      unreadLines.push(line);
      continue;
    }
    processes.push({
      pid: Number(match[2]),
      createdUs: Number(match[3]),
      outcome: OUTCOMES[kind],
      failure: kind === "FAILED" ? (match[4] ?? "no message") : null,
    });
  }
  return { processes, unreadLines };
}

/**
 * Reads what the stop script printed into a report: its verdict line, then one
 * line per process it acted on, then `END` when it finished. Anything short of
 * a known verdict, a finished run and lines it can read is "unknown", and every
 * line that did arrive is kept.
 */
export function readStopOutput(
  lines: readonly string[],
  complete: boolean,
): StopReport {
  const verdict = verdictOf(lines[0]);
  const { processes, unreadLines } = readStopLines(lines.slice(1));
  if (verdict === null) {
    return {
      verdict: "unknown",
      processes,
      unreadLines:
        lines[0] === undefined ? unreadLines : [lines[0], ...unreadLines],
    };
  }
  if (!complete || unreadLines.length > 0 || verdict === "unknown") {
    return { verdict: "unknown", processes, unreadLines };
  }
  if (verdict === "alive") {
    return { verdict: "stopped", processes, unreadLines };
  }
  return { verdict, processes, unreadLines };
}

/**
 * Checks a recorded process again and, if it is still the one recorded, stops
 * it and every descendant it accepts, by id, in one PowerShell call.
 */
export function stopRecorded(record: ProcessRecord): StopReport {
  requireWindows("Stopping a process");
  const [earliest, latest] = windowUs(record);
  const { lines, complete } = runPowerShell(
    [
      SELECT_TREE_FUNCTION,
      "$table = foreach ($p in @(Get-CimInstance -ClassName Win32_Process)) {",
      "  [pscustomobject]@{ Id = [long]$p.ProcessId; Parent = [long]$p.ParentProcessId; Created = (ConvertTo-EpochUs $p.CreationDate) }",
      "}",
      `$selection = @(Select-Tree $table ${String(record.pid)} ${String(earliest)} ${String(latest)})`,
      "$selection[0]",
      STOP_LOOP,
      '"END"',
    ].join("\n"),
  );
  return readStopOutput(lines, complete);
}

/**
 * Runs `Select-Tree` on a made-up table, for tests: it decides and prints, and
 * stops nothing. Null when the script did not finish or printed no known
 * verdict.
 */
export function selectTreeFromTable(
  table: readonly {
    readonly pid: number;
    readonly parent: number;
    readonly createdUs: number | null;
  }[],
  record: ProcessRecord,
): TreeSelection | null {
  requireWindows("Selecting a process tree");
  const [earliest, latest] = windowUs(record);
  const rows = table.map(
    ({ pid, parent, createdUs }) =>
      `[pscustomobject]@{ Id = [long]${String(pid)}; Parent = [long]${String(parent)}; Created = ${createdUs === null ? "$null" : `[long]${String(createdUs)}`} }`,
  );
  const { lines, complete } = runPowerShell(
    [
      SELECT_TREE_FUNCTION,
      `$table = @(${rows.join(", ")})`,
      `$selection = @(Select-Tree $table ${String(record.pid)} ${String(earliest)} ${String(latest)})`,
      "$selection[0]",
      'foreach ($p in @($selection | Select-Object -Skip 1)) { "{0} {1}" -f $p.Id, $p.Created }',
      '"END"',
    ].join("\n"),
  );
  const verdict = verdictOf(lines[0]);
  if (!complete || verdict === null) {
    return null;
  }
  const accepted = lines.slice(1).map((line) => {
    const [pid, createdUs] = line.split(" ").map(Number);
    return { pid: pid ?? Number.NaN, createdUs: createdUs ?? Number.NaN };
  });
  return { verdict, accepted };
}

/**
 * Waits until none of `processes` exists with its creation time any more, and
 * returns those still present at the timeout (empty when all are gone), or
 * "unknown" when the system could not be asked.
 */
export async function waitUntilGone(
  processes: readonly { readonly pid: number; readonly createdUs: number }[],
  timeoutMs: number,
): Promise<readonly number[] | "unknown"> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const times = queryCreationTimes(processes.map(({ pid }) => pid));
    if (times === "unknown") {
      return "unknown";
    }
    const remaining = processes
      .filter(({ pid, createdUs }) => {
        const created = times.get(pid);
        return (
          created === null ||
          (created !== undefined &&
            Math.abs(created - createdUs) <= SAME_PROCESS_TOLERANCE_US)
        );
      })
      .map(({ pid }) => pid);
    if (remaining.length === 0 || Date.now() >= deadline) {
      return remaining;
    }
    await new Promise((resolve) => setTimeout(resolve, GONE_POLL_MS));
  }
}
