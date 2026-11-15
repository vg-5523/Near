/**
 * What the dev tools leave on an emulator, and how they remove it.
 *
 * `dev:start -- --emulator` reverses the slot's app and server ports on the
 * emulator, and Expo Go keeps retrying both through those rules. When the
 * slot's services stop, each retry is a connection the `adb` server makes to a
 * closed port on its main thread; on Windows a refused connection takes about
 * two seconds, and back-to-back retries keep the server from answering anyone.
 * So the serial, the `adb` it was reached with and the ports are recorded in
 * `.dev/emulators.json` before the first reverse, and the rules for exactly
 * those ports are removed before the services stop, or as soon as an open
 * fails; never every rule, since another slot may have its own on the same
 * emulator. Removing the rules ends the retries through `adb`. The app on the
 * emulator is left as it is: by the time a slot stops, the emulator may show
 * another slot's app. An emulator is one slot's at a time (`docs/PARALLEL.md`).
 * A phone in phone mode has no reverse and no record, so nothing here runs
 * for it.
 *
 * The record is written to a temporary file and renamed into place, so a kill
 * mid-write cannot leave half a file. A record that cannot be read does not
 * stop the services from stopping.
 *
 * Owns: the record and the order of the removal.
 * Delegates: the `adb` commands, to the runner it is handed; the open, to
 * `emulator.ts`.
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname } from "node:path";
import {
  adbServerProblem,
  askAdbServer,
  isEmulatorSerial,
  openOnEmulator,
  realAdb,
  type AdbResult,
  type AdbRunner,
  type OpenInput,
} from "./emulator.ts";
import { ToolError } from "./git.ts";
import { emulatorSessionsPath } from "./paths.ts";

/** One emulator a slot's app was opened on, and what was reversed there. */
export interface EmulatorSession {
  readonly serial: string;
  /** The `adb` it was reached with, since a later stop may not see `ANDROID_HOME`. */
  readonly adbPath: string;
  readonly ports: readonly number[];
}

/** What closing reaches the system through, so a test can replace it. */
export interface SessionDeps {
  readonly adbAt: (adbPath: string) => AdbRunner;
  /** Why the `adb` server cannot be used safely now, or null when it can. */
  readonly serverProblem: (adb: AdbRunner) => Promise<string | null>;
  readonly log: (line: string) => void;
}

/** The real system: `adb` at the recorded path, the server asked over TCP. */
export function realSessionDeps(
  env: Readonly<Record<string, string | undefined>>,
  log: (line: string) => void,
): SessionDeps {
  return {
    adbAt: realAdb,
    serverProblem: (adb) =>
      adbServerProblem(adb, env, (endpoint) => askAdbServer(endpoint)),
    log,
  };
}

function isSession(value: unknown): value is EmulatorSession {
  return (
    typeof value === "object" &&
    value !== null &&
    "serial" in value &&
    "adbPath" in value &&
    "ports" in value &&
    typeof value.serial === "string" &&
    isEmulatorSerial(value.serial) &&
    typeof value.adbPath === "string" &&
    Array.isArray(value.ports) &&
    value.ports.every(
      (port) => Number.isInteger(port) && port >= 1 && port <= 65_535,
    )
  );
}

/**
 * The emulators this worktree's tools opened the app on.
 *
 * @throws ToolError when the record cannot be read, since rules may remain.
 */
export function readEmulatorSessions(root: string): EmulatorSession[] {
  const path = emulatorSessionsPath(root);
  if (!existsSync(path)) {
    return [];
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    throw new ToolError(
      `${path} cannot be read, so reverse rules it records may remain on an emulator. Remove them by hand (adb -s <serial> reverse --list, then adb -s <serial> reverse --remove tcp:<port> for this slot's ports), then delete ${path}.`,
      { cause: error },
    );
  }
  if (!Array.isArray(parsed) || !parsed.every(isSession)) {
    throw new ToolError(
      `${path} is not a list of emulator records, so reverse rules it names may remain on an emulator. Remove them by hand (adb -s <serial> reverse --list, then adb -s <serial> reverse --remove tcp:<port> for this slot's ports), then delete ${path}.`,
    );
  }
  return parsed;
}

function writeEmulatorSessions(
  root: string,
  sessions: readonly EmulatorSession[],
): void {
  const path = emulatorSessionsPath(root);
  const partial = `${path}.${String(process.pid)}.partial`;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(partial, `${JSON.stringify(sessions, null, 2)}\n`);
  renameSync(partial, path);
}

function sameSession(a: EmulatorSession, b: EmulatorSession): boolean {
  return a.serial === b.serial && a.ports.join() === b.ports.join();
}

function said(result: AdbResult): string {
  return `${result.stdout}\n${result.stderr}`.trim();
}

function portList(ports: readonly number[]): string {
  return ports.map(String).join(" and ");
}

/** The commands a person runs to remove a session's rules, and the way out. */
function byHand(session: EmulatorSession): string {
  const { serial, ports } = session;
  return `Start this slot's services again with npm run dev:start (without --emulator, which would refuse), which lets adb answer, then run npm run dev:stop, which removes the rules. Or, once adb answers: ${ports.map((port) => `adb -s ${serial} reverse --remove tcp:${String(port)}`).join(", ")}; only after that, drop the record: npm run dev:stop -- --forget emulators.`;
}

/**
 * Removes one recorded session's reverse rules; says whether its record may
 * be dropped.
 */
async function removeSessionRules(
  session: EmulatorSession,
  deps: SessionDeps,
): Promise<boolean> {
  const { serial, ports } = session;
  const adb = deps.adbAt(session.adbPath);
  const problem = await deps.serverProblem(adb);
  if (problem !== null) {
    deps.log(
      `${serial}: could not remove the reverse rules for ports ${portList(ports)}, since ${problem}. They may remain, and Expo Go retrying through them keeps the adb server busy. ${byHand(session)} Record kept.`,
    );
    return false;
  }
  let removedAll = true;
  for (const port of ports) {
    const removed = adb([
      "-s",
      serial,
      "reverse",
      "--remove",
      `tcp:${String(port)}`,
    ]);
    if (removed.status === 0 || /listener .* not found/iu.test(said(removed))) {
      continue;
    }
    if (/device .* not found/iu.test(said(removed))) {
      deps.log(
        `${serial} is not running; its reverse rules went with it. Record dropped.`,
      );
      return true;
    }
    deps.log(
      `${serial}: the reverse rule for port ${String(port)} could not be removed: ${said(removed)}.`,
    );
    removedAll = false;
  }
  if (!removedAll) {
    deps.log(`${serial}: ${byHand(session)} Record kept.`);
    return false;
  }
  deps.log(
    `${serial}: the reverse rules for ports ${portList(ports)} removed; the app on it is left as it is`,
  );
  return true;
}

/**
 * Removes the rules of every session this worktree recorded, or of those
 * `which` takes, dropping the record of each one whose rules are gone, and
 * says whether all were.
 */
export async function removeEmulatorRules(
  root: string,
  deps: SessionDeps,
  which: (session: EmulatorSession) => boolean = () => true,
): Promise<boolean> {
  let succeeded = true;
  for (const session of readEmulatorSessions(root).filter(which)) {
    if (await removeSessionRules(session, deps)) {
      writeEmulatorSessions(
        root,
        readEmulatorSessions(root).filter((s) => !sameSession(s, session)),
      );
    } else {
      succeeded = false;
    }
  }
  return succeeded;
}

/**
 * Records the session, then opens the app; when the open fails, removes the
 * session's rules again before the failure is passed on, so no rule is left
 * behind.
 *
 * @throws ToolError as `openOnEmulator` does.
 */
export async function openRecorded(
  root: string,
  input: OpenInput,
  adbPath: string,
  deps: SessionDeps,
): Promise<string> {
  const session: EmulatorSession = {
    serial: input.target.serial,
    adbPath,
    ports: [input.appPort, input.serverPort],
  };
  const problem = await deps.serverProblem(input.adb);
  if (problem !== null) {
    throw new ToolError(
      `${session.serial}: the app was not opened, since ${problem}. The services are left running.`,
    );
  }
  writeEmulatorSessions(root, [
    ...readEmulatorSessions(root).filter((s) => !sameSession(s, session)),
    session,
  ]);
  try {
    return openOnEmulator(input);
  } catch (error) {
    await removeEmulatorRules(root, deps, (s) => sameSession(s, session));
    throw error;
  }
}

/**
 * Drops every recorded session without running anything, for rules a person
 * knows are gone.
 */
export function forgetEmulatorSessions(
  root: string,
  log: (line: string) => void,
): void {
  const sessions = existsSync(emulatorSessionsPath(root))
    ? readEmulatorSessions(root)
    : [];
  if (sessions.length === 0) {
    log("No emulator is recorded.");
    return;
  }
  writeEmulatorSessions(root, []);
  for (const session of sessions) {
    log(
      `${session.serial}: record dropped. Nothing was done on the emulator: its reverse rules for ports ${portList(session.ports)} may remain (adb -s ${session.serial} reverse --list).`,
    );
  }
}

/**
 * A stop of the dev services that first removes what was opened on an
 * emulator, when the app or the server is among the services stopped. The
 * services are stopped whatever the removal did, a failure to read the record
 * included; says whether both succeeded.
 */
export async function stopWithEmulators(
  names: readonly string[],
  removeRules: () => Promise<boolean>,
  stop: () => Promise<boolean>,
  log: (line: string) => void,
): Promise<boolean> {
  const touchesEmulators =
    names.length === 0 || names.includes("app") || names.includes("server");
  let removed = true;
  if (touchesEmulators) {
    try {
      removed = await removeRules();
    } catch (error) {
      log(
        `The emulator record could not be used: ${error instanceof Error ? error.message : String(error)} The services are stopped anyway.`,
      );
      removed = false;
    }
  }
  const stopped = await stop();
  return removed && stopped;
}
