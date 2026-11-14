/**
 * Where each tool keeps its per-worktree state: the folder `.dev/`, which git
 * ignores, and the files and locks inside it.
 *
 * Owns: every path under `.dev/`, spelled once.
 */

import { join } from "node:path";

/** The per-worktree state folder, relative to the worktree. */
const DEV_DIR = ".dev";

/** The test report every `npm run check` writes, relative to the worktree. */
export const TEST_REPORT = `${DEV_DIR}/test-report.json`;

/** The folder of per-worktree state in the worktree at `root`. */
export function devDir(root: string): string {
  return join(root, DEV_DIR);
}

/** The test report of the worktree at `root`. */
export function testReportPath(root: string): string {
  return join(root, TEST_REPORT);
}

/** The records of the processes the tools started in the worktree at `root`. */
export function recordsPath(root: string): string {
  return join(devDir(root), "processes.json");
}

/** The lock held around every read-change-write of the records. */
export function recordsLockPath(root: string): string {
  return join(devDir(root), "processes.lock");
}

/** The lock a setup run holds for its whole length. */
export function setupLockPath(root: string): string {
  return join(devDir(root), "setup.lock");
}

/** The file holding the lockfile hash of the last successful install. */
export function installMarkerPath(root: string): string {
  return join(devDir(root), "installed-lockfile.sha256");
}

/** The log of a dev service. */
export function serviceLogPath(root: string, service: string): string {
  return join(devDir(root), "logs", `${service}.log`);
}

/** The emulators `dev:start -- --emulator` opened the app on, and what it reversed there. */
export function emulatorSessionsPath(root: string): string {
  return join(devDir(root), "emulators.json");
}

/** The guide phone mode writes: what a person does next on a phone. */
export function phoneGuidePath(root: string): string {
  return join(devDir(root), "logs", "phone.log");
}
