/**
 * The slot store: which worktree holds which slot number, and the ports a slot
 * gives it (`docs/PARALLEL.md`, "Slots and ports").
 *
 * The store is the folder `proximity-slots` in git's common directory, which
 * every worktree shares and nothing commits. A slot is the file
 * `slot-<n>.json` holding `{ "worktree": "<path>" }`; the main checkout is
 * always slot 0 and has no file. A claim runs under the store's lock, reads the
 * worktree list inside it, and frees only the entries whose worktree git no
 * longer lists. An entry the tool cannot read stops the claim: it is never
 * taken for free.
 *
 * Owns: the claim decision, the store's file format, the port arithmetic, and
 * the slot keys of a worktree's `.env`.
 * Delegates: the lock, to `dir-lock.ts`; git and path spelling, to `git.ts`.
 */

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { withLock } from "./dir-lock.ts";
import {
  comparablePath,
  displayPath,
  gitCommonDir,
  isMainCheckout,
  listWorktrees,
  ToolError,
} from "./git.ts";

/** The highest slot number; slot 0 is the main checkout's. */
export const MAX_SLOT = 40;

/** How long a claim waits for another claim to finish. */
const CLAIM_LOCK_WAIT_MS = 10_000;

/** Any file the store holds as a slot entry. */
const ENTRY_FILE = /^slot-(.*)\.json$/u;

/** A slot number as an entry's name must spell it: 1 or more, no leading zero. */
const SLOT_NUMBER = /^[1-9][0-9]*$/u;

/** The `.env` keys the slot tool writes, and the ports a slot gives. */
export interface SlotEnv {
  readonly SLOT: number;
  readonly APP_PORT: number;
  readonly SERVER_PORT: number;
  readonly SANDBOX_PORT: number;
}

/** A port key of `SlotEnv`: which of the slot's ports a service listens on. */
export type PortKey = "APP_PORT" | "SERVER_PORT" | "SANDBOX_PORT";

/** The values the slot tool writes for `slot`. */
export function slotEnv(slot: number): SlotEnv {
  return {
    SLOT: slot,
    APP_PORT: 8100 + slot,
    SERVER_PORT: 3100 + slot,
    SANDBOX_PORT: 5100 + slot,
  };
}

/** What a claim needs to know, so a test can hand it a made-up repository. */
interface ClaimInput {
  /** The store folder, `<git common dir>/proximity-slots`. */
  readonly storeDir: string;
  /** The worktree claiming a slot. */
  readonly worktree: string;
  /** Whether it is the main checkout, which is always slot 0. */
  readonly isMain: boolean;
  /** Reads the paths `git worktree list` shows; called inside the lock. */
  readonly listWorktreePaths: () => readonly string[];
  /** How long to wait for the store's lock; `CLAIM_LOCK_WAIT_MS` by default. */
  readonly lockWaitMs?: number;
}

interface Entry {
  readonly slot: number;
  readonly file: string;
  readonly worktree: string;
}

/**
 * Reads every slot entry in the store.
 *
 * @throws ToolError naming the file, when an entry cannot be read or does not
 * hold `{ "worktree": "<path>" }`.
 */
function readEntries(storeDir: string): Entry[] {
  const entries: Entry[] = [];
  for (const name of readdirSync(storeDir)) {
    const match = ENTRY_FILE.exec(name);
    if (match?.[1] === undefined) {
      continue;
    }
    const file = join(storeDir, name);
    const slot = Number(match[1]);
    if (!SLOT_NUMBER.test(match[1]) || slot > MAX_SLOT) {
      throw new ToolError(
        `The slot entry ${file} is not named slot-<n>.json with n from 1 to ${String(MAX_SLOT)} and no leading zero, so its slot cannot be known. Fix or remove it by hand.`,
      );
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(readFileSync(file, "utf8"));
    } catch (error) {
      throw new ToolError(
        `The slot entry ${file} cannot be read as JSON, so its slot may be in use. Fix or remove it by hand.`,
        { cause: error },
      );
    }
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("worktree" in parsed) ||
      typeof parsed.worktree !== "string" ||
      parsed.worktree === ""
    ) {
      throw new ToolError(
        `The slot entry ${file} does not hold { "worktree": "<path>" }, so its slot may be in use. Fix or remove it by hand.`,
      );
    }
    entries.push({ slot, file, worktree: parsed.worktree });
  }
  return entries;
}

/**
 * Claims a slot for a worktree and returns its number: the slot already
 * recorded for it, or the lowest free one.
 *
 * Inside the lock it frees each entry whose worktree is not in the list, and
 * creates the new entry with an exclusive create.
 *
 * @throws ToolError when the lock stays held, an entry is unreadable, the
 * worktree is not in git's list, or every slot is taken.
 */
export function claimSlot(input: ClaimInput): number {
  if (input.isMain) {
    return 0;
  }
  mkdirSync(input.storeDir, { recursive: true });
  return withLock(
    join(input.storeDir, "lock"),
    {
      waitMs: input.lockWaitMs ?? CLAIM_LOCK_WAIT_MS,
      advice:
        "A claim takes under a second, so if that process is gone the folder is left over and may be removed by hand.",
    },
    () => claimUnderLock(input),
  );
}

function claimUnderLock(input: ClaimInput): number {
  const listed = new Set(input.listWorktreePaths().map(comparablePath));
  const self = comparablePath(input.worktree);
  if (!listed.has(self)) {
    throw new ToolError(
      `${input.worktree} is not in git worktree list, so it cannot hold a slot.`,
    );
  }
  const entries = readEntries(input.storeDir);
  const own = entries
    .filter((entry) => comparablePath(entry.worktree) === self)
    .sort((a, b) => a.slot - b.slot)[0];
  if (own !== undefined) {
    return own.slot;
  }
  const taken = new Set<number>();
  for (const entry of entries) {
    if (listed.has(comparablePath(entry.worktree))) {
      taken.add(entry.slot);
    } else {
      unlinkSync(entry.file);
    }
  }
  const content = `{ "worktree": ${JSON.stringify(displayPath(input.worktree))} }\n`;
  for (let slot = 1; slot <= MAX_SLOT; slot++) {
    if (taken.has(slot)) {
      continue;
    }
    try {
      writeFileSync(
        join(input.storeDir, `slot-${String(slot)}.json`),
        content,
        {
          flag: "wx",
        },
      );
      return slot;
    } catch (error) {
      if (
        !(error instanceof Error) ||
        !("code" in error) ||
        error.code !== "EEXIST"
      ) {
        throw error;
      }
    }
  }
  throw new ToolError(
    `Every slot from 1 to ${String(MAX_SLOT)} is held by a worktree git still lists. Remove a finished worktree with git worktree remove, then claim again.`,
  );
}

/**
 * Returns `text`, a `.env` file's content, with each key of `values` set: a
 * line that sets the key is replaced in place, a later duplicate is dropped, and
 * a missing key is appended. Every other line is kept as it was.
 */
export function updateEnvText(
  text: string,
  values: Readonly<Record<string, string | number>>,
): string {
  const lines = text === "" ? [] : text.split("\n");
  if (lines.at(-1) === "") {
    lines.pop();
  }
  const written = new Set<string>();
  const out: string[] = [];
  for (const line of lines) {
    const key = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/u.exec(
      line,
    )?.[1];
    const value =
      key === undefined || !Object.hasOwn(values, key)
        ? undefined
        : values[key];
    if (key === undefined || value === undefined) {
      out.push(line);
    } else if (!written.has(key)) {
      out.push(`${key}=${String(value)}`);
      written.add(key);
    }
  }
  for (const [key, value] of Object.entries(values)) {
    if (!written.has(key)) {
      out.push(`${key}=${String(value)}`);
    }
  }
  return `${out.join("\n")}\n`;
}

/** How long a rename onto a busy `.env` is retried. */
const RENAME_RETRY_MS = 1000;
const RENAME_STEP_MS = 50;

/** The error codes Windows gives a rename onto a file another process has open. */
const BUSY_CODES = new Set(["EBUSY", "EPERM", "EACCES"]);

/** Renames `from` onto `to`, retrying briefly while `to` is busy. */
function renameRetrying(from: string, to: string): void {
  const deadline = Date.now() + RENAME_RETRY_MS;
  for (;;) {
    try {
      renameSync(from, to);
      return;
    } catch (error) {
      const code =
        error instanceof Error && "code" in error ? String(error.code) : "";
      if (!BUSY_CODES.has(code) || Date.now() >= deadline) {
        throw error;
      }
    }
    Atomics.wait(
      new Int32Array(new SharedArrayBuffer(4)),
      0,
      0,
      RENAME_STEP_MS,
    );
  }
}

/**
 * Sets the slot keys in the `.env` file at `path`, creating it if absent, and
 * says whether the file changed. An unchanged file is not rewritten; a changed
 * one is written to a temporary file renamed into place, so an interrupted
 * write never leaves it empty. When the rename fails, the old `.env` stands
 * whole and the temporary file, a full copy of it, is removed.
 *
 * @throws Error when the rename still fails after brief retries.
 */
export function writeSlotEnv(path: string, env: SlotEnv): boolean {
  const before = existsSync(path) ? readFileSync(path, "utf8") : "";
  const after = updateEnvText(before, { ...env });
  if (after === before) {
    return false;
  }
  const temporary = `${path}.${String(process.pid)}.tmp`;
  try {
    writeFileSync(temporary, after);
    renameRetrying(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }
  return true;
}

/** The result of claiming the slot of a real worktree. */
interface WorktreeSlot {
  readonly env: SlotEnv;
  /** Whether `.env` was changed. */
  readonly envChanged: boolean;
}

/**
 * Claims the slot of the worktree at `root` in its real repository, and writes
 * the slot keys into its `.env`.
 *
 * @throws ToolError as `claimSlot` does, or when git fails.
 */
export function claimWorktreeSlot(root: string): WorktreeSlot {
  const slot = claimSlot({
    storeDir: join(gitCommonDir(root), "proximity-slots"),
    worktree: root,
    isMain: isMainCheckout(root),
    listWorktreePaths: () => listWorktrees(root).map(({ path }) => path),
  });
  const env = slotEnv(slot);
  return { env, envChanged: writeSlotEnv(join(root, ".env"), env) };
}
