/**
 * Tests of the slot store's claim and the `.env` writer, against a temporary
 * store folder and a made-up worktree list.
 */

import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ToolError } from "./git.ts";
import {
  claimSlot,
  MAX_SLOT,
  slotEnv,
  updateEnvText,
  writeSlotEnv,
} from "./slots.ts";

let base: string;
let storeDir: string;

function worktree(name: string): string {
  const path = join(base, name);
  mkdirSync(path, { recursive: true });
  return path;
}

function claim(path: string, listed: readonly string[], lockWaitMs = 10_000) {
  return claimSlot({
    storeDir,
    worktree: path,
    isMain: false,
    listWorktreePaths: () => listed,
    lockWaitMs,
  });
}

function storeFiles(): string[] {
  return readdirSync(storeDir).sort();
}

function entry(slot: number): string {
  return readFileSync(join(storeDir, `slot-${String(slot)}.json`), "utf8");
}

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), "slots-test-"));
  storeDir = join(base, "proximity-slots");
});

afterEach(() => {
  rmSync(base, { recursive: true, force: true });
});

/** The limit for the test that claims every slot, one file at a time. */
const EVERY_SLOT_TEST_TIMEOUT_MS = 30_000;

describe("claimSlot", () => {
  it("gives two worktrees different slots", () => {
    const a = worktree("a");
    const b = worktree("b");
    expect(claim(a, [a, b])).toBe(1);
    expect(claim(b, [a, b])).toBe(2);
    expect(storeFiles()).toEqual(["slot-1.json", "slot-2.json"]);
  });

  it("gives the same worktree the same slot when it claims twice", () => {
    const a = worktree("a");
    const b = worktree("b");
    claim(a, [a, b]);
    expect(claim(b, [a, b])).toBe(2);
    expect(claim(b, [a, b])).toBe(2);
    expect(storeFiles()).toEqual(["slot-1.json", "slot-2.json"]);
  });

  it("reuses a slot whose worktree git no longer lists", () => {
    const a = worktree("a");
    const b = worktree("b");
    expect(claim(a, [a])).toBe(1);
    rmSync(a, { recursive: true });
    expect(claim(b, [b])).toBe(1);
    expect(entry(1)).toContain("/b");
    expect(storeFiles()).toEqual(["slot-1.json"]);
  });

  it("honours an entry written by hand, with forward slashes and another case", () => {
    const a = worktree("a");
    const b = worktree("b");
    mkdirSync(storeDir, { recursive: true });
    const handWritten = a.replaceAll("\\", "/").toUpperCase();
    writeFileSync(
      join(storeDir, "slot-2.json"),
      `{ "worktree": "${handWritten}" }\n`,
    );
    const listed = process.platform === "win32" ? [a, b] : [handWritten, b];
    const self = process.platform === "win32" ? a : handWritten;
    expect(claim(self, listed)).toBe(2);
    expect(claim(b, listed)).toBe(1);
    expect(entry(2)).toBe(`{ "worktree": "${handWritten}" }\n`);
  });

  it("writes an entry in the store's format", () => {
    const a = worktree("a");
    claim(a, [a]);
    expect(entry(1)).toMatch(/^\{ "worktree": "[^"\\]*\/a" \}\n$/u);
  });

  it("fails without writing anything while another holds the lock", () => {
    const a = worktree("a");
    const lock = join(storeDir, "lock");
    mkdirSync(lock, { recursive: true });
    writeFileSync(
      join(lock, "owner.json"),
      JSON.stringify({
        pid: 4242,
        takenAt: Date.now() - 5000,
        token: "someone-else",
      }),
    );
    expect(() => claim(a, [a], 300)).toThrow(ToolError);
    expect(() => claim(a, [a], 300)).toThrow(
      /lock .*lock is held by process 4242, taken [0-9]+ s ago.*may be removed by hand/u,
    );
    expect(storeFiles()).toEqual(["lock"]);
    expect(readdirSync(lock)).toEqual(["owner.json"]);
  });

  it(
    "refuses when every slot is taken",
    () => {
      const listed: string[] = [];
      for (let slot = 1; slot <= MAX_SLOT; slot++) {
        const path = worktree(`w${String(slot)}`);
        listed.push(path);
        expect(claim(path, listed)).toBe(slot);
      }
      const extra = worktree("extra");
      expect(() => claim(extra, [...listed, extra])).toThrow(
        /Every slot from 1 to 40 is held/u,
      );
      expect(storeFiles()).toHaveLength(MAX_SLOT);
    },
    EVERY_SLOT_TEST_TIMEOUT_MS,
  );

  it("fails on a malformed entry, naming it, and never takes it for free", () => {
    const a = worktree("a");
    mkdirSync(storeDir, { recursive: true });
    writeFileSync(join(storeDir, "slot-1.json"), "{ not json");
    expect(() => claim(a, [a])).toThrow(/slot-1\.json cannot be read as JSON/u);
    writeFileSync(join(storeDir, "slot-1.json"), `{ "path": "x" }`);
    expect(() => claim(a, [a])).toThrow(
      /slot-1\.json does not hold \{ "worktree"/u,
    );
    expect(storeFiles()).toEqual(["slot-1.json"]);
  });

  it("fails on an entry that cannot be read at all", () => {
    const a = worktree("a");
    mkdirSync(join(storeDir, "slot-3.json"), { recursive: true });
    expect(() => claim(a, [a])).toThrow(/slot-3\.json cannot be read/u);
    expect(storeFiles()).toEqual(["slot-3.json"]);
  });

  it("reads the worktree list while it holds the lock", () => {
    const a = worktree("a");
    let lockHeld: boolean | null = null;
    claimSlot({
      storeDir,
      worktree: a,
      isMain: false,
      listWorktreePaths: () => {
        lockHeld = readdirSync(join(storeDir, "lock")).includes("owner.json");
        return [a];
      },
    });
    expect(lockHeld).toBe(true);
    expect(storeFiles()).toEqual(["slot-1.json"]);
  });

  it.each([
    ["slot-0.json", "the main checkout's number"],
    ["slot-41.json", "a number above the highest slot"],
    ["slot-680.json", "a number whose app port is 8780"],
    ["slot-01.json", "a leading zero"],
    ["slot-x.json", "no number"],
  ])("fails on an entry named %s (%s), naming it", (name) => {
    const a = worktree("a");
    mkdirSync(storeDir, { recursive: true });
    writeFileSync(
      join(storeDir, name),
      `{ "worktree": "${a.replaceAll("\\", "/")}" }\n`,
    );
    expect(() => claim(a, [a])).toThrow(
      new RegExp(
        `${name.replace(".", "\\.")} is not named slot-<n>\\.json with n from 1 to 40`,
        "u",
      ),
    );
    expect(storeFiles()).toEqual([name]);
  });

  it("refuses a worktree that git does not list", () => {
    const a = worktree("a");
    const b = worktree("b");
    expect(() => claim(a, [b])).toThrow(/is not in git worktree list/u);
  });

  it("gives the main checkout slot 0 and writes no entry", () => {
    const main = worktree("main");
    expect(
      claimSlot({
        storeDir,
        worktree: main,
        isMain: true,
        listWorktreePaths: () => [main],
      }),
    ).toBe(0);
    expect(() => readdirSync(storeDir)).toThrow();
  });
});

describe("the .env keys", () => {
  it("gives each slot its ports", () => {
    expect(slotEnv(3)).toEqual({
      SLOT: 3,
      APP_PORT: 8103,
      SERVER_PORT: 3103,
      SANDBOX_PORT: 5103,
    });
  });

  it("replaces the slot keys and keeps every other line", () => {
    const before = [
      "# a comment",
      "SLOT=9",
      "DATABASE_URL=postgres://u:p@h/db?x=1",
      "",
      "SANDBOX_PORT=1",
      "SLOT=10",
      "OTHER=keep",
    ].join("\n");
    expect(updateEnvText(before, { ...slotEnv(2) })).toBe(
      [
        "# a comment",
        "SLOT=2",
        "DATABASE_URL=postgres://u:p@h/db?x=1",
        "",
        "SANDBOX_PORT=5102",
        "OTHER=keep",
        "APP_PORT=8102",
        "SERVER_PORT=3102",
        "",
      ].join("\n"),
    );
  });

  it("keeps a line whose key is a name every object inherits", () => {
    expect(updateEnvText("toString=keep\nconstructor=too\n", { SLOT: 1 })).toBe(
      "toString=keep\nconstructor=too\nSLOT=1\n",
    );
  });

  it("leaves the old .env whole and no temporary copy when the rename fails", () => {
    const path = join(base, ".env");
    writeFileSync(path, "SECRET=keep\n");
    // A read-only target makes Windows refuse a rename onto it.
    chmodSync(path, 0o444);
    try {
      expect(() => writeSlotEnv(path, slotEnv(1))).toThrow(/EPERM/u);
      expect(readFileSync(path, "utf8")).toBe("SECRET=keep\n");
      expect(
        readdirSync(base).filter((name) => name.startsWith(".env")),
      ).toEqual([".env"]);
    } finally {
      chmodSync(path, 0o666);
    }
  });

  it("changes nothing when written again", () => {
    const path = join(base, ".env");
    writeFileSync(path, "# keep\nA=b=c\n");
    expect(writeSlotEnv(path, slotEnv(1))).toBe(true);
    const once = readFileSync(path, "utf8");
    expect(writeSlotEnv(path, slotEnv(1))).toBe(false);
    expect(readFileSync(path, "utf8")).toBe(once);
    expect(once).toBe(
      "# keep\nA=b=c\nSLOT=1\nAPP_PORT=8101\nSERVER_PORT=3101\nSANDBOX_PORT=5101\n",
    );
  });
});
