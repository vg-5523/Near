/**
 * The steps of `npm run setup`, which makes a worktree ready to work in: its
 * packages installed, its `.env` made, and its slot claimed.
 *
 * Two runs can overlap (one registered to run when a worktree is created, one
 * by a builder arriving), so a run holds a lock in `.dev/` for its whole length.
 * It refuses while a recorded process is alive, because reinstalling under a
 * running server leaves `node_modules` half deleted. It installs only when the
 * lockfile differs from the one its last successful install recorded.
 *
 * Owns: the order of the setup steps and the install marker
 * `.dev/installed-lockfile.sha256`.
 * Delegates: the slot, to `slots.ts`; the process records, to `processes.ts`.
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { takeLock } from "./dir-lock.ts";
import { cleanChildEnv, ToolError } from "./git.ts";
import { processState, queryCreationTimes, readRecords } from "./processes.ts";
import { claimWorktreeSlot, type SlotEnv } from "./slots.ts";

/** How long a setup waits for another setup of the same worktree. */
const SETUP_LOCK_WAIT_MS = 30 * 60 * 1000;

/** The file that holds the lockfile hash of the last successful install. */
export function installMarkerPath(root: string): string {
  return join(root, ".dev", "installed-lockfile.sha256");
}

/**
 * The command that runs npm's own JavaScript entry with this Node, so npm is
 * never started through its `.cmd` wrapper, which Node will not spawn directly
 * on Windows.
 *
 * @throws ToolError when npm's entry file cannot be found.
 */
export function npmCommand(): [string, string] {
  const candidates = [
    process.env["npm_execpath"],
    join(dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js"),
  ];
  for (const candidate of candidates) {
    if (
      candidate !== undefined &&
      /\.c?js$/u.test(candidate) &&
      existsSync(candidate)
    ) {
      return [process.execPath, candidate];
    }
  }
  throw new ToolError(
    `npm's entry file was not found, from npm_execpath or beside ${process.execPath}. Run this through npm run.`,
  );
}

/** Runs npm with `args` in `cwd`, its output shown, and says whether it exited zero. */
export function runNpm(cwd: string, args: readonly string[]): boolean {
  const [node, npm] = npmCommand();
  const result = spawnSync(node, [npm, ...args], {
    cwd,
    stdio: "inherit",
    env: cleanChildEnv(),
  });
  return result.error === undefined && result.status === 0;
}

/**
 * Describes each recorded process that is alive or whose state is unknown;
 * empty when none is.
 */
export function liveRecords(root: string): string[] {
  const records = readRecords(root);
  if (records.length === 0) {
    return [];
  }
  const times = queryCreationTimes(records.map(({ pid }) => pid));
  return records
    .map((record) => ({ record, state: processState(record, times) }))
    .filter(({ state }) => state === "alive" || state === "unknown")
    .map(
      ({ record, state }) =>
        `${record.service} (pid ${String(record.pid)}, ${state})`,
    );
}

/**
 * Runs `npm ci` unless `node_modules` exists and the marker holds the current
 * lockfile's hash. Says whether it installed.
 *
 * @throws ToolError when `npm ci` fails.
 */
export function installIfNeeded(
  root: string,
  npmCi: () => boolean,
  log: (line: string) => void,
): boolean {
  const hash = createHash("sha256")
    .update(readFileSync(join(root, "package-lock.json")))
    .digest("hex");
  const marker = installMarkerPath(root);
  const recorded = existsSync(marker)
    ? readFileSync(marker, "utf8").trim()
    : null;
  if (existsSync(join(root, "node_modules")) && recorded === hash) {
    log("install: node_modules matches package-lock.json; skipped");
    return false;
  }
  rmSync(marker, { force: true });
  log("install: npm ci");
  if (!npmCi()) {
    throw new ToolError("npm ci failed; its output is above.");
  }
  mkdirSync(dirname(marker), { recursive: true });
  writeFileSync(marker, `${hash}\n`);
  return true;
}

/** Copies `.env.example` to `.env` when `.env` is absent. Says whether it copied. */
export function ensureEnvFile(
  root: string,
  log: (line: string) => void,
): boolean {
  const env = join(root, ".env");
  if (existsSync(env)) {
    log(".env: present; kept");
    return false;
  }
  copyFileSync(join(root, ".env.example"), env);
  log(".env: made from .env.example");
  return true;
}

/** The steps a setup run takes, so a test can replace the slow or global ones. */
export interface SetupSteps {
  readonly liveRecords: (root: string) => string[];
  readonly npmCi: (root: string) => boolean;
  readonly claimSlot: (root: string) => SlotEnv;
  readonly log: (line: string) => void;
}

/** The real steps. */
export const REAL_SETUP_STEPS: SetupSteps = {
  liveRecords,
  npmCi: (root) => runNpm(root, ["ci"]),
  claimSlot: (root) => claimWorktreeSlot(root).env,
  log: (line) => {
    console.log(line);
  },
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

/**
 * Sets up the worktree at `root`, and returns the slot it claimed.
 *
 * @throws ToolError naming the step that failed.
 */
export function runSetup(root: string, steps: SetupSteps): SlotEnv {
  const lock = step("lock", () =>
    takeLock(join(root, ".dev", "setup.lock"), {
      waitMs: SETUP_LOCK_WAIT_MS,
      advice:
        "If that process is gone, the folder is left over and may be removed by hand.",
      onWait: (holder) => {
        steps.log(`lock: another setup is running (${holder}); waiting`);
      },
    }),
  );
  try {
    step("processes", () => {
      const live = steps.liveRecords(root);
      if (live.length > 0) {
        throw new ToolError(
          `these recorded processes may be running: ${live.join(", ")}. Stop them with npm run dev:stop first: reinstalling under a running server leaves node_modules half deleted.`,
        );
      }
    });
    step("install", () =>
      installIfNeeded(root, () => steps.npmCi(root), steps.log),
    );
    step("env", () => ensureEnvFile(root, steps.log));
    const slot = step("slot", () => steps.claimSlot(root));
    steps.log(
      `slot: ${String(slot.SLOT)} (app ${String(slot.APP_PORT)}, server ${String(slot.SERVER_PORT)}, sandbox ${String(slot.SANDBOX_PORT)})`,
    );
    return slot;
  } finally {
    lock.release();
  }
}
