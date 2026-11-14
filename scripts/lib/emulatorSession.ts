/**
 * What the dev tools leave on an emulator, and how they close it.
 *
 * `dev:start -- --emulator` reverses the slot's app and server ports on the
 * emulator, and Expo Go keeps retrying both through those rules. When the
 * slot's services stop, each retry is a connection the `adb` server makes to a
 * closed port on its main thread; on Windows a refused connection takes about
 * two seconds, and back-to-back retries keep the server from answering anyone.
 * So the serial, the `adb` it was reached with and the ports are recorded in
 * `.dev/emulators.json` before the first reverse, and closed before the
 * services stop, or as soon as an open fails: Expo Go is force-stopped on that
 * serial (no data is cleared) and only this slot's two rules are removed,
 * never every rule, since another slot may have its own on the same emulator.
 * A phone in phone mode has no reverse and no record, so nothing here runs
 * for it.
 *
 * Owns: the record and the order of the close.
 * Delegates: the `adb` commands, to the runner it is handed; the open, to
 * `emulator.ts`.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import {
  adbServerProblem,
  askAdbServer,
  EXPO_GO_PACKAGE,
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
    typeof value.adbPath === "string" &&
    Array.isArray(value.ports) &&
    value.ports.every((port) => Number.isInteger(port))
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
      `${path} cannot be read, so reverse rules it records may remain on an emulator. Read it, and remove them by hand: adb -s <serial> reverse --remove tcp:<port>.`,
      { cause: error },
    );
  }
  if (!Array.isArray(parsed) || !parsed.every(isSession)) {
    throw new ToolError(
      `${path} is not a list of emulator records. Read it, and remove the rules it names by hand: adb -s <serial> reverse --remove tcp:<port>.`,
    );
  }
  return parsed;
}

function writeEmulatorSessions(
  root: string,
  sessions: readonly EmulatorSession[],
): void {
  const path = emulatorSessionsPath(root);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(sessions, null, 2)}\n`);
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

/**
 * Closes one recorded session; says whether its record may be dropped.
 */
async function closeSession(
  session: EmulatorSession,
  deps: SessionDeps,
): Promise<boolean> {
  const { serial, ports } = session;
  const byHand = `By hand, once adb answers: adb -s ${serial} shell am force-stop ${EXPO_GO_PACKAGE}, then ${ports.map((port) => `adb -s ${serial} reverse --remove tcp:${String(port)}`).join(", ")}; or start this slot's services again.`;
  const adb = deps.adbAt(session.adbPath);
  const problem = await deps.serverProblem(adb);
  if (problem !== null) {
    deps.log(
      `${serial}: could not close what dev:start opened, since ${problem}. Its reverse rules for ports ${portList(ports)} may remain, and Expo Go retrying through them keeps the adb server busy. ${byHand} Record kept.`,
    );
    return false;
  }
  const stopped = adb([
    "-s",
    serial,
    "shell",
    "am",
    "force-stop",
    EXPO_GO_PACKAGE,
  ]);
  if (stopped.status !== 0) {
    if (/not found|no devices|offline/iu.test(said(stopped))) {
      deps.log(
        `${serial} is not running; its reverse rules went with it. Record dropped.`,
      );
      return true;
    }
    deps.log(
      `${serial}: Expo Go could not be closed: ${said(stopped)}. ${byHand} Record kept.`,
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
    if (removed.status !== 0 && !/not found/iu.test(said(removed))) {
      deps.log(
        `${serial}: the reverse rule for port ${String(port)} could not be removed: ${said(removed)}.`,
      );
      removedAll = false;
    }
  }
  if (!removedAll) {
    deps.log(`${serial}: ${byHand} Record kept.`);
    return false;
  }
  deps.log(
    `${serial}: Expo Go closed and the reverse rules for ports ${portList(ports)} removed`,
  );
  return true;
}

/**
 * Closes every session this worktree recorded, or only those `which` takes,
 * dropping the record of each one closed, and says whether all were.
 */
export async function closeEmulatorSessions(
  root: string,
  deps: SessionDeps,
  which: (session: EmulatorSession) => boolean = () => true,
): Promise<boolean> {
  let succeeded = true;
  for (const session of readEmulatorSessions(root).filter(which)) {
    if (await closeSession(session, deps)) {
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
 * Records the session, then opens the app; when the open fails, closes the
 * session again before the failure is passed on, so no rule is left behind.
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
  writeEmulatorSessions(root, [
    ...readEmulatorSessions(root).filter((s) => !sameSession(s, session)),
    session,
  ]);
  try {
    return openOnEmulator(input);
  } catch (error) {
    await closeEmulatorSessions(root, deps, (s) => sameSession(s, session));
    throw error;
  }
}

/**
 * A stop of the dev services that first closes what was opened on an emulator,
 * when the app or the server is among the services stopped. The services are
 * stopped whether or not the close succeeded; says whether both did.
 */
export async function stopWithEmulators(
  names: readonly string[],
  close: () => Promise<boolean>,
  stop: () => Promise<boolean>,
): Promise<boolean> {
  const touchesEmulators =
    names.length === 0 || names.includes("app") || names.includes("server");
  const closed = touchesEmulators ? await close() : true;
  const stopped = await stop();
  return closed && stopped;
}
