/**
 * Tests of the land script, each in its own temporary repository with a
 * worktree and a stand-in `check` script that writes the test report a case
 * needs. Nothing here touches this repository.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { git, gitSucceeds, listWorktrees, samePath } from "./git.ts";
import { land, LAND_LOCK, type LandInput } from "./land.ts";
import { runNpm } from "./setup.ts";

const TIMEOUT_MS = 60_000;

let base: string;
let main: string;
let worktree: string;
let lines: string[];

const PASSING_REPORT = {
  success: true,
  numTotalTests: 2,
  numPassedTests: 2,
  numFailedTests: 0,
  numPendingTests: 0,
  numTodoTests: 0,
};

/** A stand-in check that writes `report` (a string is written as is) and exits `code`. */
function checkScript(report: object | string | null, code = 0): string {
  const content =
    report === null
      ? null
      : typeof report === "string"
        ? report
        : JSON.stringify(report);
  return [
    'import { mkdirSync, writeFileSync } from "node:fs";',
    `const content = ${JSON.stringify(content)};`,
    "if (content !== null) {",
    '  mkdirSync(".dev", { recursive: true });',
    '  writeFileSync(".dev/test-report.json", content);',
    "}",
    `process.exit(${String(code)});`,
  ].join("\n");
}

function commitAll(cwd: string, message: string): void {
  git(cwd, ["add", "-A"]);
  git(cwd, ["commit", "-q", "-m", message]);
}

/** Makes the branch `feature` in its worktree, with the given check script. */
function makeBranch(check: string): void {
  git(main, ["worktree", "add", "-q", "-b", "feature", worktree]);
  writeFileSync(join(worktree, "check.mjs"), check);
  writeFileSync(join(worktree, "feature.txt"), "a feature\n");
  commitAll(worktree, "Add a feature");
}

function input(): LandInput {
  return {
    mainRoot: main,
    branch: "feature",
    runNpm,
    liveRecords: () => [],
    log: (line) => {
      lines.push(line);
    },
  };
}

function head(cwd: string, ref = "HEAD"): string {
  return git(cwd, ["rev-parse", ref]).trim();
}

/** Expects `land` to refuse with `reason`, and `main` to be where it was. */
function expectRefusal(reason: RegExp): void {
  const before = head(main, "refs/heads/main");
  expect(() => land(input())).toThrow(reason);
  expect(head(main, "refs/heads/main")).toBe(before);
  expect(existsSync(join(main, ".git", LAND_LOCK))).toBe(false);
}

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), "land-test-"));
  main = join(base, "main");
  worktree = join(base, "feature");
  lines = [];
  mkdirSync(main);
  git(main, ["init", "-q", "-b", "main"]);
  for (const [key, value] of [
    ["user.name", "Land Test"],
    ["user.email", "land-test@example.invalid"],
    ["commit.gpgsign", "false"],
    ["core.autocrlf", "false"],
  ] as const) {
    git(main, ["config", key, value]);
  }
  writeFileSync(
    join(main, "package.json"),
    JSON.stringify({
      name: "land-test",
      private: true,
      scripts: { check: "node check.mjs", setup: "node setup.mjs" },
    }),
  );
  writeFileSync(join(main, "setup.mjs"), "process.exit(0);\n");
  writeFileSync(join(main, "check.mjs"), checkScript(PASSING_REPORT));
  writeFileSync(join(main, ".gitignore"), ".dev/\nnode_modules/\n");
  writeFileSync(join(main, "readme.txt"), "main\n");
  commitAll(main, "Start");
});

afterEach(() => {
  rmSync(base, { recursive: true, force: true });
});

describe("land refuses", () => {
  it(
    "a branch that main has moved past",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(join(main, "later.txt"), "later\n");
      commitAll(main, "Move main");
      expectRefusal(/main has moved past feature/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a branch whose check exits non-zero",
    () => {
      makeBranch(checkScript(PASSING_REPORT, 1));
      expectRefusal(/npm run check failed in the worktree/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run that reports zero tests",
    () => {
      makeBranch(
        checkScript({ ...PASSING_REPORT, numTotalTests: 0, numPassedTests: 0 }),
      );
      expectRefusal(/no test passed \(0 skipped\)/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run in which every test was skipped",
    () => {
      makeBranch(
        checkScript({
          ...PASSING_REPORT,
          numTotalTests: 3,
          numPassedTests: 0,
          numPendingTests: 3,
        }),
      );
      expectRefusal(/no test passed \(3 skipped\)/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run that wrote no report",
    () => {
      makeBranch(checkScript(null));
      expectRefusal(/wrote no test report/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a report that is not valid JSON",
    () => {
      makeBranch(checkScript("{ not json"));
      expectRefusal(/is not readable JSON/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a report with a failed test",
    () => {
      makeBranch(
        checkScript({ ...PASSING_REPORT, success: false, numFailedTests: 1 }),
      );
      expectRefusal(/the run did not succeed/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a main checkout with a change to a tracked file",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(join(main, "readme.txt"), "changed\n");
      expectRefusal(/main checkout has changes to tracked files/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a worktree with an uncommitted change",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(join(worktree, "feature.txt"), "changed\n");
      expectRefusal(/has uncommitted or untracked files/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a worktree with an untracked file",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(join(worktree, "stray.txt"), "stray\n");
      expectRefusal(/has uncommitted or untracked files:\n\?\? stray\.txt/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a branch with no worktree, and a branch that does not exist",
    () => {
      git(main, ["branch", "loose"]);
      expect(() => land({ ...input(), branch: "loose" })).toThrow(
        /the branch loose has no worktree/u,
      );
      expect(() => land({ ...input(), branch: "absent" })).toThrow(
        /no branch named absent/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "a worktree whose recorded processes may be running",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      expect(() =>
        land({ ...input(), liveRecords: () => ["sandbox (pid 9, alive)"] }),
      ).toThrow(/records processes that may be running: sandbox/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a second landing while the lock is held",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      const lock = join(main, ".git", LAND_LOCK);
      mkdirSync(lock);
      writeFileSync(
        join(lock, "owner.json"),
        JSON.stringify({ pid: 4242, takenAt: Date.now() }),
      );
      const before = head(main, "refs/heads/main");
      expect(() => land(input())).toThrow(
        /refused: The lock .* is held by process 4242.*Another landing is running/u,
      );
      expect(head(main, "refs/heads/main")).toBe(before);
      expect(existsSync(lock)).toBe(true);
    },
    TIMEOUT_MS,
  );
});

describe("land lands", () => {
  it(
    "a checked branch: a merge commit with the branch's tree, the worktree and branch gone",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      const branchTree = head(main, "refs/heads/feature^{tree}");
      const branchCommit = head(main, "refs/heads/feature");
      const mainBefore = head(main, "refs/heads/main");

      const result = land(input());

      expect(result).toEqual({
        mergeCommit: head(main, "refs/heads/main"),
        setupClean: true,
        worktreeRemoved: true,
        leftoverFolder: null,
        branchDeleted: true,
      });
      expect(head(main, "HEAD^{tree}")).toBe(branchTree);
      expect(head(main, "HEAD^1")).toBe(mainBefore);
      expect(head(main, "HEAD^2")).toBe(branchCommit);
      expect(git(main, ["log", "-1", "--format=%s"]).trim()).toBe(
        "Land feature",
      );
      expect(listWorktrees(main).some((w) => samePath(w.path, worktree))).toBe(
        false,
      );
      expect(existsSync(worktree)).toBe(false);
      expect(
        gitSucceeds(main, [
          "rev-parse",
          "--verify",
          "--quiet",
          "refs/heads/feature",
        ]),
      ).toBe(false);
      expect(existsSync(join(main, ".git", LAND_LOCK))).toBe(false);
      expect(lines.join("\n")).toMatch(/check passed, 2 tests passed/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a worktree whose workspace links point inside it, removing the links first",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      mkdirSync(join(worktree, "apps", "a"), { recursive: true });
      writeFileSync(join(worktree, "apps", "a", "f.txt"), "a\n");
      commitAll(worktree, "Add an app");
      mkdirSync(join(worktree, "node_modules", "@x"), { recursive: true });
      symlinkSync(
        join(worktree, "apps", "a"),
        join(worktree, "node_modules", "@x", "a"),
        "junction",
      );

      const result = land(input());

      expect(result.worktreeRemoved).toBe(true);
      expect(result.leftoverFolder).toBeNull();
      expect(result.branchDeleted).toBe(true);
      expect(existsSync(worktree)).toBe(false);
    },
    TIMEOUT_MS,
  );
});

describe("land merges but leaves the worktree", () => {
  it(
    "when a link inside it points outside it, and deletes nothing there",
    () => {
      makeBranch(checkScript(PASSING_REPORT));
      const outside = join(base, "outside");
      mkdirSync(outside);
      writeFileSync(join(outside, "keep.txt"), "keep\n");
      mkdirSync(join(worktree, "node_modules"));
      symlinkSync(outside, join(worktree, "node_modules", "out"), "junction");
      const mainBefore = head(main, "refs/heads/main");

      const result = land(input());

      expect(head(main, "HEAD^1")).toBe(mainBefore);
      expect(result.worktreeRemoved).toBe(false);
      expect(result.branchDeleted).toBe(false);
      expect(existsSync(join(outside, "keep.txt"))).toBe(true);
      expect(existsSync(join(worktree, "node_modules", "out"))).toBe(true);
      expect(listWorktrees(main).some((w) => samePath(w.path, worktree))).toBe(
        true,
      );
      expect(lines.join("\n")).toMatch(
        /was not removed: it holds links to folders outside it.*The landing itself succeeded/u,
      );
    },
    TIMEOUT_MS,
  );
});
