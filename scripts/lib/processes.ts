/**
 * Knowing that a process is the one this worktree's tools started, and stopping
 * only that process and what it started.
 *
 * A record is written in the same tick as the spawn, with two times from this
 * process's clock: just before the spawn call and just after it returned. A
 * recorded process is alive only if a process with its id exists and the
 * system's creation time for it lies inside that window, with `SLACK_MS` either
 * side. Anything else with that id is another program that reused it. The
 * system is asked through PowerShell; when that answer cannot be had, the
 * state is "unknown", which is never taken for alive or for gone.
 *
 * Stopping is one PowerShell call that checks the root again, walks down from
 * it accepting a child only if it was created after its parent, and stops each
 * accepted process by its id. No process is ever chosen by its name, its port or
 * its command line.
 *
 * Owns: `.dev/processes.json`, the alive decision, and the stop script.
 * Invariants: Windows only; on another system every call that inspects or stops
 * a process refuses with a `ToolError`.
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
import { ToolError } from "./git.ts";

/** How far a creation time may lie outside the spawn window and still match. */
export const SLACK_MS = 1000;

const POWERSHELL_TIMEOUT_MS = 30_000;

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
 * its id) or `unknown` (the system could not be asked).
 */
export type ProcessState = "alive" | "gone" | "reused" | "unknown";

/**
 * Creation times by process id, in epoch ms, as the system reported them: an id
 * that is absent has no process, and a null time is one the system did not
 * give. The whole answer is "unknown" when the system could not be asked.
 */
export type CreationTimes = ReadonlyMap<number, number | null> | "unknown";

/** The path of a worktree's process records. */
export function recordsPath(root: string): string {
  return join(root, ".dev", "processes.json");
}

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

/** Replaces a worktree's process records, through a file renamed into place. */
export function writeRecords(
  root: string,
  records: readonly ProcessRecord[],
): void {
  const path = recordsPath(root);
  mkdirSync(join(root, ".dev"), { recursive: true });
  const temporary = `${path}.${String(process.pid)}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(records, null, 2)}\n`);
  renameSync(temporary, path);
}

/** Removes the records of the given process ids, keeping the rest. */
export function dropRecords(root: string, pids: readonly number[]): void {
  writeRecords(
    root,
    readRecords(root).filter(({ pid }) => !pids.includes(pid)),
  );
}

/** A process started by `spawnRecorded`, and its record. */
export interface RecordedSpawn {
  readonly child: ChildProcess;
  readonly record: ProcessRecord;
}

/**
 * Starts a process and records it in the worktree's `.dev/processes.json`
 * before anything is awaited, so an interrupted caller still leaves the record.
 *
 * @throws ToolError when the system gave the process no id.
 */
export function spawnRecorded(
  root: string,
  service: string,
  command: string,
  args: readonly string[],
  options: SpawnOptions,
): RecordedSpawn {
  const existing = readRecords(root);
  const spawnStartMs = Date.now();
  const child = spawn(command, args, options);
  const spawnEndMs = Date.now();
  if (child.pid === undefined) {
    throw new ToolError(`${service} could not be started: it was given no id.`);
  }
  const record = { service, pid: child.pid, spawnStartMs, spawnEndMs };
  writeRecords(root, [...existing, record]);
  return { child, record };
}

/**
 * Decides a recorded process's state from the system's creation times.
 */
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
  return created >= record.spawnStartMs - SLACK_MS &&
    created <= record.spawnEndMs + SLACK_MS
    ? "alive"
    : "reused";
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

/** The PowerShell expression for a CIM process's creation time, in epoch µs. */
const CREATED_US =
  "if ($p.CreationDate) { [long](($p.CreationDate.ToUniversalTime().Ticks - 621355968000000000) / 10) } else { $null }";

/**
 * Runs a PowerShell script and returns its output lines, or null when it failed,
 * timed out or did not reach its last line, `END`.
 */
export function runPowerShell(script: string): string[] | null {
  const preamble =
    "$ErrorActionPreference = 'Stop'\n$ProgressPreference = 'SilentlyContinue'\n";
  const result = spawnSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-EncodedCommand",
      Buffer.from(preamble + script, "utf16le").toString("base64"),
    ],
    { encoding: "utf8", timeout: POWERSHELL_TIMEOUT_MS, windowsHide: true },
  );
  if (result.error !== undefined || result.status !== 0) {
    return null;
  }
  const lines = result.stdout.split(/\r?\n/u).filter((line) => line !== "");
  return lines.at(-1) === "END" ? lines.slice(0, -1) : null;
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
  const lines = runPowerShell(
    [
      `$filter = 'ProcessId=${pids.join(" OR ProcessId=")}'`,
      "foreach ($p in @(Get-CimInstance -ClassName Win32_Process -Filter $filter)) {",
      `  $created = ${CREATED_US}`,
      '  "{0} {1}" -f $p.ProcessId, $(if ($null -eq $created) { "-" } else { $created })',
      "}",
      '"END"',
    ].join("\n"),
  );
  if (lines === null) {
    return "unknown";
  }
  const times = new Map<number, number | null>();
  for (const line of lines) {
    const match = /^([0-9]+) ([0-9]+|-)$/u.exec(line);
    if (match?.[1] === undefined || match[2] === undefined) {
      return "unknown";
    }
    times.set(
      Number(match[1]),
      match[2] === "-" ? null : Number(match[2]) / 1000,
    );
  }
  return times;
}

/**
 * The PowerShell function that decides what to stop: given a table of
 * processes (`Id`, `Parent`, `Created` in epoch µs), a root id and its window,
 * it returns the verdict and the accepted processes, root first.
 *
 * It is the same text in the stop script and in the test that feeds it a
 * made-up table.
 */
export const SELECT_TREE_FUNCTION = `
function Select-Tree($Table, [long]$RootId, [long]$EarliestUs, [long]$LatestUs) {
  $root = @($Table | Where-Object { $_.Id -eq $RootId }) | Select-Object -First 1
  if ($null -eq $root) { return @('GONE') }
  if ($null -eq $root.Created -or $root.Created -lt $EarliestUs -or $root.Created -gt $LatestUs) { return @('REUSED') }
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

/** The decision of `Select-Tree`, as the script prints it. */
export interface TreeSelection {
  readonly verdict: "alive" | "gone" | "reused";
  /** The accepted processes, root first, each with its creation time in µs. */
  readonly accepted: readonly {
    readonly pid: number;
    readonly createdUs: number;
  }[];
}

/** The window a recorded process's creation time must lie in, in epoch µs. */
function windowUs(record: ProcessRecord): [number, number] {
  return [
    Math.floor((record.spawnStartMs - SLACK_MS) * 1000),
    Math.ceil((record.spawnEndMs + SLACK_MS) * 1000),
  ];
}

/** What happened to one process the stop script accepted. */
export interface StoppedProcess {
  readonly pid: number;
  readonly createdUs: number;
  /**
   * `stopped` when it was stopped; `exited` when it had already ended (a console
   * host ends with its owner); `failed` when it is still running.
   */
  readonly outcome: "stopped" | "exited" | "failed";
  /** The error, when it failed. */
  readonly failure: string | null;
}

/** What `stopRecorded` did. */
export interface StopReport {
  /**
   * `stopped` when the root matched and its accepted tree was acted on; `gone`
   * and `reused` when it stopped nothing; `unknown` when the call failed and
   * nothing is known.
   */
  readonly verdict: "stopped" | "gone" | "reused" | "unknown";
  readonly processes: readonly StoppedProcess[];
}

/**
 * The stop loop. Each process is opened by id and its start time compared with
 * the one the walk accepted before it is stopped: while the handle is open the
 * system cannot give the id to another process.
 */
const STOP_LOOP = `
foreach ($p in @($selection | Select-Object -Skip 1)) {
  try { $h = [System.Diagnostics.Process]::GetProcessById([int]$p.Id) } catch { "EXITED {0} {1}" -f $p.Id, $p.Created; continue }
  try {
    $startUs = [long](($h.StartTime.ToUniversalTime().Ticks - 621355968000000000) / 10)
    if ([Math]::Abs($startUs - $p.Created) -gt 1000) { "EXITED {0} {1}" -f $p.Id, $p.Created; continue }
    $h.Kill()
    "STOPPED {0} {1}" -f $p.Id, $p.Created
  } catch {
    if ($h.HasExited) { "EXITED {0} {1}" -f $p.Id, $p.Created }
    else { "FAILED {0} {1} {2}" -f $p.Id, $p.Created, ($_.Exception.Message -replace "\\s+", " ") }
  } finally { $h.Dispose() }
}
`;

const OUTCOMES = {
  STOPPED: "stopped",
  EXITED: "exited",
  FAILED: "failed",
} as const;

/**
 * Checks a recorded process again and, if it is still the one recorded, stops
 * it and every descendant it accepts, by id, in one PowerShell call.
 */
export function stopRecorded(record: ProcessRecord): StopReport {
  requireWindows("Stopping a process");
  const [earliest, latest] = windowUs(record);
  const lines = runPowerShell(
    [
      SELECT_TREE_FUNCTION,
      "$table = foreach ($p in @(Get-CimInstance -ClassName Win32_Process)) {",
      `  [pscustomobject]@{ Id = [long]$p.ProcessId; Parent = [long]$p.ParentProcessId; Created = ${CREATED_US} }`,
      "}",
      `$selection = @(Select-Tree $table ${String(record.pid)} ${String(earliest)} ${String(latest)})`,
      "$selection[0]",
      STOP_LOOP,
      '"END"',
    ].join("\n"),
  );
  const verdict = lines?.[0];
  if (lines === null || verdict === undefined) {
    return { verdict: "unknown", processes: [] };
  }
  if (verdict === "GONE" || verdict === "REUSED") {
    return {
      verdict: verdict === "GONE" ? "gone" : "reused",
      processes: [],
    };
  }
  const processes: StoppedProcess[] = [];
  for (const line of lines.slice(1)) {
    const match = /^(STOPPED|EXITED|FAILED) ([0-9]+) ([0-9]+)(?: (.*))?$/u.exec(
      line,
    );
    const kind = match?.[1];
    if (
      (kind !== "STOPPED" && kind !== "EXITED" && kind !== "FAILED") ||
      match?.[2] === undefined ||
      match[3] === undefined
    ) {
      return { verdict: "unknown", processes };
    }
    processes.push({
      pid: Number(match[2]),
      createdUs: Number(match[3]),
      outcome: OUTCOMES[kind],
      failure: kind === "FAILED" ? (match[4] ?? "no message") : null,
    });
  }
  return verdict === "ALIVE"
    ? { verdict: "stopped", processes }
    : { verdict: "unknown", processes };
}

/**
 * Runs `Select-Tree` on a made-up table, for tests: it decides and prints, and
 * stops nothing.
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
  const lines = runPowerShell(
    [
      SELECT_TREE_FUNCTION,
      `$table = @(${rows.join(", ")})`,
      `$selection = @(Select-Tree $table ${String(record.pid)} ${String(earliest)} ${String(latest)})`,
      "$selection[0]",
      'foreach ($p in @($selection | Select-Object -Skip 1)) { "{0} {1}" -f $p.Id, $p.Created }',
      '"END"',
    ].join("\n"),
  );
  if (lines === null) {
    return null;
  }
  const accepted = lines.slice(1).map((line) => {
    const [pid, createdUs] = line.split(" ").map(Number);
    return { pid: pid ?? Number.NaN, createdUs: createdUs ?? Number.NaN };
  });
  const verdict = lines[0];
  return {
    verdict:
      verdict === "ALIVE" ? "alive" : verdict === "GONE" ? "gone" : "reused",
    accepted,
  };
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
          (created !== undefined && Math.abs(created * 1000 - createdUs) < 1)
        );
      })
      .map(({ pid }) => pid);
    if (remaining.length === 0 || Date.now() >= deadline) {
      return remaining;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}
