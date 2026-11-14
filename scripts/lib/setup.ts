/**
 * The steps of `npm run setup`, which makes a worktree ready to work in: its
 * packages installed, its `.env` made, and its slot claimed.
 *
 * Two runs can overlap (one registered to run when a worktree is created, one
 * by a builder arriving), so a run holds a lock in `.dev/` for its whole length.
 * A run that finds the lock held by a process that no longer runs fails at once
 * and says the lock is left over; it never removes it. It refuses while a
 * recorded process is alive, because reinstalling under a running server
 * leaves `node_modules` half deleted. It installs only when the lockfile differs
 * from the one its last successful install recorded.
 *
 * An interrupt (Ctrl+C) is noted and acted on between steps, so the lock is
 * released even when the run is stopped: the land script runs setup in the
 * main checkout, where a lock left behind would stop every later setup.
 *
 * Owns: the order of the setup steps.
 * Delegates: the slot, to `slots.ts`; the install marker, to
 * `install-marker.ts`; the recorded processes, to `live-records.ts`.
 */

import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { takeLock, type LockOwner } from "./dir-lock.ts";
import { ToolError } from "./git.ts";
import {
  deleteInstallMarker,
  installMarkerMatches,
  writeInstallMarker,
} from "./install-marker.ts";
import {
  interrupted,
  PROCESS_SIGNALS,
  type InterruptFlag,
  type InterruptSource,
} from "./interrupts.ts";
import { liveRecords } from "./live-records.ts";
import { runNpm } from "./npm.ts";
import { setupLockPath } from "./paths.ts";
import { processEndedSince } from "./processes.ts";
import { claimWorktreeSlot, type SlotEnv } from "./slots.ts";

/** How long a setup waits for another setup of the same worktree. */
const SETUP_LOCK_WAIT_MS = 30 * 60 * 1000;

/**
 * Runs `npm ci` unless `node_modules` exists and the marker holds the current
 * lockfile's hash.
 *
 * @throws ToolError when `npm ci` fails.
 */
function installIfNeeded(
  root: string,
  npmCi: () => boolean,
  log: (line: string) => void,
): void {
  if (existsSync(join(root, "node_modules")) && installMarkerMatches(root)) {
    log("install: node_modules matches package-lock.json; skipped");
    return;
  }
  deleteInstallMarker(root);
  log("install: npm ci");
  if (!npmCi()) {
    throw new ToolError("npm ci failed; its output is above.");
  }
  writeInstallMarker(root);
}

/** Copies `.env.example` to `.env` when `.env` is absent. */
function ensureEnvFile(root: string, log: (line: string) => void): void {
  const env = join(root, ".env");
  if (existsSync(env)) {
    log(".env: present; kept");
    return;
  }
  copyFileSync(join(root, ".env.example"), env);
  log(".env: made from .env.example");
}

/** The steps a setup run takes, so a test can replace the slow or global ones. */
export interface SetupSteps {
  readonly liveRecords: (root: string) => string[];
  readonly npmCi: (root: string) => boolean;
  readonly claimSlot: (root: string) => SlotEnv;
  /** Whether a lock's owner has certainly ended; null when it cannot tell. */
  readonly lockOwnerGone: (owner: LockOwner) => boolean | null;
  readonly lockWaitMs: number;
  readonly log: (line: string) => void;
  /** Where interrupts come from. */
  readonly interrupts: InterruptSource;
}

/** The real steps. */
export const REAL_SETUP_STEPS: SetupSteps = {
  liveRecords,
  npmCi: (root) => runNpm(root, ["ci"]),
  claimSlot: (root) => claimWorktreeSlot(root).env,
  lockOwnerGone: (owner) => processEndedSince(owner.pid, owner.takenAt),
  lockWaitMs: SETUP_LOCK_WAIT_MS,
  log: (line) => {
    console.log(line);
  },
  interrupts: PROCESS_SIGNALS,
};

/** Runs one step, turning its failure into one that names the step. */
function step<T>(name: string, run: () => T): T {
  try {
    return run();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ToolError(`step "${name}" failed: ${reason}`, { cause: error });
  }
}

/** Refuses to go on when an interrupt was noted, naming the step not taken. */
async function notInterrupted(
  flag: InterruptFlag,
  next: string,
): Promise<void> {
  if (await interrupted(flag)) {
    throw new ToolError(`interrupted before step "${next}"; it was not run.`);
  }
}

/**
 * Sets up the worktree at `root`, and returns the slot it claimed.
 *
 * @throws ToolError naming the step that failed, or the step an interrupt
 * stopped it before.
 */
export async function runSetup(
  root: string,
  steps: SetupSteps,
): Promise<SlotEnv> {
  // The lock wait blocks the event loop, so a handler subscribed before it
  // would only swallow Ctrl+C: it is subscribed once the lock is held.
  const lock = step("lock", () =>
    takeLock(setupLockPath(root), {
      waitMs: steps.lockWaitMs,
      advice:
        "A setup holds it while it runs; if the process named is gone, the folder is left over and may be removed by hand.",
      onWait: steps.log,
      ownerGone: steps.lockOwnerGone,
    }),
  );
  const flag: InterruptFlag = { requested: false };
  let unsubscribe = (): void => undefined;
  try {
    unsubscribe = steps.interrupts(() => {
      flag.requested = true;
    });
    await notInterrupted(flag, "processes");
    step("processes", () => {
      const live = steps.liveRecords(root);
      if (live.length > 0) {
        throw new ToolError(
          `these recorded processes may be running: ${live.join(", ")}. Stop them with npm run dev:stop first: reinstalling under a running server leaves node_modules half deleted.`,
        );
      }
    });
    await notInterrupted(flag, "install");
    step("install", () => {
      installIfNeeded(root, () => steps.npmCi(root), steps.log);
    });
    await notInterrupted(flag, "env");
    step("env", () => {
      ensureEnvFile(root, steps.log);
    });
    await notInterrupted(flag, "slot");
    const slot = step("slot", () => steps.claimSlot(root));
    steps.log(
      `slot: ${String(slot.SLOT)} (app ${String(slot.APP_PORT)}, server ${String(slot.SERVER_PORT)}, sandbox ${String(slot.SANDBOX_PORT)})`,
    );
    return slot;
  } finally {
    unsubscribe();
    lock.release();
  }
}
