/**
 * Tests of the land script, each in its own temporary repository with a
 * worktree and a stand-in `check` script that writes the test report a case
 * needs, or changes the repository while it runs. Nothing here touches this
 * repository.
 */

import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { git, gitSucceeds, listWorktrees, samePath } from "./git.ts";
import { deleteInstallMarker, writeInstallMarker } from "./install-marker.ts";
import type { InterruptSource } from "./interrupts.ts";
import {
  land,
  LAND_LOCK,
  landFinished,
  landSummary,
  type LandInput,
} from "./land.ts";
import { runNpm } from "./npm.ts";
import { installMarkerPath, testReportPath } from "./paths.ts";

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

/**
 * A stand-in check that runs `before` (JavaScript, with `execFileSync` and
 * `writeFileSync` in scope), then writes `report` (a string is written as is,
 * null writes nothing) and exits `code`.
 */
function checkScript(
  report: object | string | null,
  code = 0,
  before = "",
): string {
  const content =
    report === null
      ? null
      : typeof report === "string"
        ? report
        : JSON.stringify(report);
  return [
    'import { execFileSync } from "node:child_process";',
    'import { mkdirSync, writeFileSync } from "node:fs";',
    before,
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

/**
 * Makes the branch `feature` in its worktree with the given check script and
 * whatever `change` adds, commits it, and marks the worktree installed.
 */
function makeBranch(check: string, change?: (path: string) => void): void {
  git(main, ["worktree", "add", "-q", "-b", "feature", worktree]);
  writeFileSync(join(worktree, "check.mjs"), check);
  writeFileSync(join(worktree, "feature.txt"), "a feature\n");
  change?.(worktree);
  commitAll(worktree, "Add a feature");
  writeInstallMarker(worktree);
}

const noInterrupts: InterruptSource = () => () => undefined;

function input(overrides: Partial<LandInput> = {}): LandInput {
  return {
    mainRoot: main,
    branch: "feature",
    runNpm,
    liveRecords: () => [],
    log: (line) => {
      lines.push(line);
    },
    interrupts: noInterrupts,
    ...overrides,
  };
}

function head(cwd: string, ref = "HEAD"): string {
  return git(cwd, ["rev-parse", ref]).trim();
}

/** Expects `land` to refuse with `reason`, and `main` to be where it was. */
async function expectRefusal(
  reason: RegExp,
  overrides: Partial<LandInput> = {},
): Promise<void> {
  const before = head(main, "refs/heads/main");
  await expect(land(input(overrides))).rejects.toThrow(reason);
  expect(head(main, "refs/heads/main")).toBe(before);
  expect(existsSync(join(main, ".git", LAND_LOCK))).toBe(false);
}

/** A `liveRecords` that reports `live` for `root` from its `fromCall`-th call on. */
function liveFor(root: string, live: string, fromCall = 1) {
  let calls = 0;
  return (asked: string) => {
    if (!samePath(asked, root)) {
      return [];
    }
    calls++;
    return calls >= fromCall ? [live] : [];
  };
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
  writeFileSync(join(main, "package-lock.json"), '{ "lockfileVersion": 3 }\n');
  writeFileSync(join(main, "setup.mjs"), "process.exit(0);\n");
  writeFileSync(join(main, "check.mjs"), checkScript(PASSING_REPORT));
  writeFileSync(join(main, ".gitignore"), ".dev/\nnode_modules/\n");
  writeFileSync(join(main, "readme.txt"), "main\n");
  commitAll(main, "Start");
});

afterEach(() => {
  rmSync(base, { recursive: true, force: true });
});

describe("land refuses, before the check", () => {
  it(
    "a branch that main has moved past",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(join(main, "later.txt"), "later\n");
      commitAll(main, "Move main");
      await expectRefusal(/main has moved past feature/u);
    },
    TIMEOUT_MS,
  );

  it(
    "main itself, whose worktree is the main checkout",
    async () => {
      await expectRefusal(/main is checked out in the main checkout itself/u, {
        branch: "main",
      });
    },
    TIMEOUT_MS,
  );

  it(
    "a branch with no commits of its own, at main's own commit",
    async () => {
      git(main, ["worktree", "add", "-q", "-b", "feature", worktree]);
      writeInstallMarker(worktree);
      await expectRefusal(
        /feature has no commits of its own: its commit [0-9a-f]+ is main's own commit/u,
      );
      expect(existsSync(worktree)).toBe(true);
    },
    TIMEOUT_MS,
  );

  it(
    "a branch cut at an older main commit, as having no commits of its own, not as landed",
    async () => {
      writeFileSync(join(main, "later.txt"), "later\n");
      commitAll(main, "Move main");
      git(main, ["worktree", "add", "-q", "-b", "feature", worktree, "HEAD~1"]);
      writeInstallMarker(worktree);
      await expectRefusal(
        /feature has no commits of its own: its commit [0-9a-f]+ is on main's own history/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "uncommitted work in a branch cut at an older main commit, for that work",
    async () => {
      writeFileSync(join(main, "later.txt"), "later\n");
      commitAll(main, "Move main");
      git(main, ["worktree", "add", "-q", "-b", "feature", worktree, "HEAD~1"]);
      writeInstallMarker(worktree);
      writeFileSync(join(worktree, "work.txt"), "not committed yet\n");
      await expectRefusal(
        /has uncommitted or untracked files:\n\?\? work\.txt/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "a branch already landed, saying how to finish by hand",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      git(main, ["merge", "-q", "--no-ff", "--no-edit", "feature"]);
      await expectRefusal(
        /feature has already landed: .*run npm run setup in the main checkout.*remove the links inside the branch's worktree before git worktree remove/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "a branch already landed, naming the work still in its worktree",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      git(main, ["merge", "-q", "--no-ff", "--no-edit", "feature"]);
      writeFileSync(join(worktree, "afterwards.txt"), "worked in after\n");
      await expectRefusal(
        /feature has already landed: [\s\S]*still has uncommitted or untracked work, which removing it would lose; keep it first:\n\?\? afterwards\.txt/u,
      );
      await expect(land(input())).rejects.toThrow(
        /feature has already landed/u,
      );
      rmSync(join(worktree, "afterwards.txt"));
      await expectRefusal(
        /feature has already landed: .* Its worktree .* is clean\./u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "a branch already landed whose worktree is gone, as landed",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      git(main, ["merge", "-q", "--no-ff", "--no-edit", "feature"]);
      git(main, ["worktree", "remove", worktree]);
      await expectRefusal(/feature has already landed/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a main checkout with a change to a tracked file",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(join(main, "readme.txt"), "changed\n");
      await expectRefusal(/main checkout has changes to tracked files/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a main checkout with a merge in progress",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(
        join(main, ".git", "MERGE_HEAD"),
        `${head(main, "refs/heads/feature")}\n`,
      );
      await expectRefusal(/the main checkout has a merge in progress/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a main checkout that is not on main",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      git(main, ["checkout", "-q", "-b", "other"]);
      await expect(land(input())).rejects.toThrow(
        /the main checkout is on other, not main/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "a run from a linked worktree",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      await expectRefusal(/is a linked worktree/u, { mainRoot: worktree });
    },
    TIMEOUT_MS,
  );

  it(
    "a worktree with an uncommitted change",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(join(worktree, "feature.txt"), "changed\n");
      await expectRefusal(/has uncommitted or untracked files/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a worktree with an untracked file",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(join(worktree, "stray.txt"), "stray\n");
      await expectRefusal(
        /has uncommitted or untracked files:\n\?\? stray\.txt/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "a branch with no worktree, and a branch that does not exist",
    async () => {
      git(main, ["branch", "loose"]);
      await expectRefusal(/the branch loose has no worktree/u, {
        branch: "loose",
      });
      await expectRefusal(/no branch named absent/u, { branch: "absent" });
    },
    TIMEOUT_MS,
  );

  it(
    "a worktree whose recorded processes are alive or unknown",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      await expectRefusal(/records processes that may be running: sandbox/u, {
        liveRecords: liveFor(worktree, "sandbox (pid 9, alive)"),
      });
      await expectRefusal(/sandbox \(pid 9, unknown\)/u, {
        liveRecords: liveFor(worktree, "sandbox (pid 9, unknown)"),
      });
    },
    TIMEOUT_MS,
  );

  it(
    "a worktree not installed from its own lockfile",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      deleteInstallMarker(worktree);
      await expectRefusal(/was not installed from its own package-lock\.json/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a lockfile change while the main checkout records a live process",
    async () => {
      makeBranch(checkScript(PASSING_REPORT), (path) => {
        writeFileSync(
          join(path, "package-lock.json"),
          '{ "lockfileVersion": 3, "changed": true }\n',
        );
      });
      await expectRefusal(
        /The merge changes package-lock\.json, and the main checkout records processes that may be running: server/u,
        { liveRecords: liveFor(main, "server (pid 7, alive)") },
      );
    },
    TIMEOUT_MS,
  );

  it(
    "a second landing while the lock is held",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      const lock = join(main, ".git", LAND_LOCK);
      mkdirSync(lock);
      writeFileSync(
        join(lock, "owner.json"),
        JSON.stringify({ pid: 4242, takenAt: Date.now(), token: "other" }),
      );
      const before = head(main, "refs/heads/main");
      await expect(land(input())).rejects.toThrow(
        /refused: The lock .* is held by process 4242.*Another landing is running/u,
      );
      expect(head(main, "refs/heads/main")).toBe(before);
      expect(existsSync(lock)).toBe(true);
    },
    TIMEOUT_MS,
  );
});

describe("land refuses, from the check", () => {
  it(
    "a branch whose check exits non-zero",
    async () => {
      makeBranch(checkScript(PASSING_REPORT, 1));
      await expectRefusal(/npm run check failed in the worktree/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run that reports zero tests",
    async () => {
      makeBranch(
        checkScript({ ...PASSING_REPORT, numTotalTests: 0, numPassedTests: 0 }),
      );
      await expectRefusal(/no test passed \(0 skipped\)/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run in which every test was skipped",
    async () => {
      makeBranch(
        checkScript({
          ...PASSING_REPORT,
          numTotalTests: 3,
          numPassedTests: 0,
          numPendingTests: 3,
        }),
      );
      await expectRefusal(/no test passed \(3 skipped\)/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run that wrote no report",
    async () => {
      makeBranch(checkScript(null));
      await expectRefusal(/wrote no test report/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run that wrote no report, beside a stale passing one",
    async () => {
      makeBranch(checkScript(null));
      mkdirSync(join(worktree, ".dev"), { recursive: true });
      writeFileSync(testReportPath(worktree), JSON.stringify(PASSING_REPORT));
      await expectRefusal(/wrote no test report/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a report that is not valid JSON",
    async () => {
      makeBranch(checkScript("{ not json"));
      await expectRefusal(/is not readable JSON/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a report with a failed test",
    async () => {
      makeBranch(
        checkScript({ ...PASSING_REPORT, success: false, numFailedTests: 1 }),
      );
      await expectRefusal(/the run did not succeed/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run during which main moved",
    async () => {
      makeBranch(
        checkScript(
          PASSING_REPORT,
          0,
          `execFileSync("git", ["-C", ${JSON.stringify(main)}, "commit", "-q", "--allow-empty", "-m", "Move main"]);`,
        ),
      );
      await expect(land(input())).rejects.toThrow(
        /main moved while the check ran/u,
      );
      expect(existsSync(join(main, ".git", LAND_LOCK))).toBe(false);
    },
    TIMEOUT_MS,
  );

  it(
    "a run during which the branch moved",
    async () => {
      makeBranch(
        checkScript(
          PASSING_REPORT,
          0,
          'execFileSync("git", ["commit", "-q", "--allow-empty", "-m", "Move the branch"]);',
        ),
      );
      await expectRefusal(/feature moved while the check ran/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run during which the worktree switched branch and stayed clean",
    async () => {
      makeBranch(
        checkScript(
          PASSING_REPORT,
          0,
          'execFileSync("git", ["switch", "-q", "-c", "elsewhere"]);',
        ),
      );
      await expectRefusal(
        /the worktree .* is on elsewhere at [0-9a-f]+, not on feature at the noted [0-9a-f]+/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "a merge git refuses before it starts, saying nothing was merged",
    async () => {
      makeBranch(checkScript(PASSING_REPORT), (path) => {
        writeFileSync(join(path, "clash.txt"), "the branch's\n");
      });
      writeFileSync(join(main, "clash.txt"), "untracked in main\n");
      await expectRefusal(/git merge failed and nothing was merged: /u);
      expect(
        gitSucceeds(main, ["rev-parse", "--quiet", "--verify", "MERGE_HEAD"]),
      ).toBe(false);
    },
    TIMEOUT_MS,
  );

  it(
    "a merge that stops part-way, aborting its own merge",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(
        join(main, ".git", "hooks", "pre-merge-commit"),
        "#!/bin/sh\nexit 1\n",
      );
      await expectRefusal(
        /left this run's merge in progress; it was aborted, so nothing was merged/u,
      );
      expect(
        gitSucceeds(main, ["rev-parse", "--quiet", "--verify", "MERGE_HEAD"]),
      ).toBe(false);
      expect(git(main, ["status", "--porcelain"]).trim()).toBe("");
    },
    TIMEOUT_MS,
  );

  it(
    "a run that left the worktree dirty",
    async () => {
      makeBranch(
        checkScript(PASSING_REPORT, 0, 'writeFileSync("stray.txt", "x");'),
      );
      await expectRefusal(/has uncommitted or untracked files/u);
    },
    TIMEOUT_MS,
  );

  it(
    "a run interrupted during the check",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      let interrupt = (): void => undefined;
      await expectRefusal(/interrupted during the check; nothing was merged/u, {
        interrupts: (handler) => {
          interrupt = handler;
          return () => undefined;
        },
        runNpm: (cwd, args) => {
          const result = runNpm(cwd, args);
          interrupt();
          return result;
        },
      });
    },
    TIMEOUT_MS,
  );
});

describe("land lands", () => {
  it(
    "a checked branch: a merge commit with the branch's tree, the worktree and branch gone",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      const branchTree = head(main, "refs/heads/feature^{tree}");
      const branchCommit = head(main, "refs/heads/feature");
      const mainBefore = head(main, "refs/heads/main");

      const result = await land(
        input({ liveRecords: liveFor(main, "server (pid 7, alive)") }),
      );

      expect(result).toEqual({
        mergeCommit: head(main, "refs/heads/main"),
        verified: true,
        setup: "ran cleanly",
        worktree: "removed",
        worktreePath: result.worktreePath,
        branch: "deleted",
        stoppedBecause: null,
      });
      expect(landFinished(result)).toBe(true);
      expect(samePath(result.worktreePath, worktree)).toBe(true);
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
    async () => {
      makeBranch(checkScript(PASSING_REPORT), (path) => {
        mkdirSync(join(path, "apps", "a"), { recursive: true });
        writeFileSync(join(path, "apps", "a", "f.txt"), "a\n");
      });
      mkdirSync(join(worktree, "node_modules", "@x"), { recursive: true });
      symlinkSync(
        join(worktree, "apps", "a"),
        join(worktree, "node_modules", "@x", "a"),
        "junction",
      );

      const result = await land(input());

      expect(result.worktree).toBe("removed");
      expect(result.branch).toBe("deleted");
      expect(existsSync(worktree)).toBe(false);
    },
    TIMEOUT_MS,
  );
});

describe("land merges, then stops and says what is left", () => {
  it(
    "when a link inside the worktree points outside it, deleting nothing there",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      const outside = join(base, "outside");
      mkdirSync(outside);
      writeFileSync(join(outside, "keep.txt"), "keep\n");
      mkdirSync(join(worktree, "node_modules"));
      symlinkSync(outside, join(worktree, "node_modules", "out"), "junction");
      const mainBefore = head(main, "refs/heads/main");

      const result = await land(input());

      expect(head(main, "HEAD^1")).toBe(mainBefore);
      expect(result.worktree).toBe("left");
      expect(result.branch).toBe("left");
      expect(result.stoppedBecause).toMatch(
        /holds links to folders outside it/u,
      );
      expect(existsSync(join(outside, "keep.txt"))).toBe(true);
      expect(existsSync(join(worktree, "node_modules", "out"))).toBe(true);
      expect(landSummary(result).join("\n")).toMatch(
        /The landing itself succeeded/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "when a step after the merge throws",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      const result = await land(
        input({
          runNpm: (cwd, args) => {
            if (args.includes("setup")) {
              throw new Error("setup exploded");
            }
            return runNpm(cwd, args);
          },
        }),
      );
      expect(head(main, "HEAD^2")).toBe(head(main, "refs/heads/feature"));
      expect(result.stoppedBecause).toBe("an error: setup exploded");
      expect(result.worktree).toBe("left");
      expect(landFinished(result)).toBe(false);
      expect(landSummary(result).join("\n")).toMatch(
        /The landing itself succeeded[\s\S]*stopped: +an error: setup exploded/u,
      );
    },
    TIMEOUT_MS,
  );

  it(
    "when git refuses the removal after the links were removed, deleting the install marker",
    async () => {
      makeBranch(checkScript(PASSING_REPORT), (path) => {
        mkdirSync(join(path, "apps", "a"), { recursive: true });
        writeFileSync(join(path, "apps", "a", "f.txt"), "a\n");
      });
      mkdirSync(join(worktree, "node_modules", "@x"), { recursive: true });
      symlinkSync(
        join(worktree, "apps", "a"),
        join(worktree, "node_modules", "@x", "a"),
        "junction",
      );
      git(main, ["worktree", "lock", worktree]);

      const result = await land(input());

      expect(result.worktree).toBe("left");
      expect(result.stoppedBecause).toMatch(/git worktree remove failed/u);
      expect(existsSync(installMarkerPath(worktree))).toBe(false);
      git(main, ["worktree", "unlock", worktree]);
    },
    TIMEOUT_MS,
  );

  it(
    "when a process is recorded as running just before the removal",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      const result = await land(
        input({ liveRecords: liveFor(worktree, "sandbox (pid 9, alive)", 2) }),
      );
      expect(result.worktree).toBe("left");
      expect(result.stoppedBecause).toMatch(
        /records processes that may be running: sandbox/u,
      );
      expect(existsSync(worktree)).toBe(true);
    },
    TIMEOUT_MS,
  );

  it(
    "when interrupted during setup, before the worktree is removed",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      let interrupt = (): void => undefined;
      const result = await land(
        input({
          interrupts: (handler) => {
            interrupt = handler;
            return () => undefined;
          },
          runNpm: (cwd, args) => {
            const ran = runNpm(cwd, args);
            if (args.includes("setup")) {
              interrupt();
            }
            return ran;
          },
        }),
      );
      expect(result.setup).toBe("ran cleanly");
      expect(result.stoppedBecause).toBe(
        "interrupted before the worktree was removed",
      );
      expect(result.worktree).toBe("left");
      expect(result.branch).toBe("left");
      expect(existsSync(join(main, ".git", LAND_LOCK))).toBe(false);
    },
    TIMEOUT_MS,
  );

  it(
    "when main itself is not the merge commit the main checkout is at",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(
        join(main, ".git", "hooks", "post-merge"),
        "#!/bin/sh\ngit checkout -q -b elsewhere\ngit branch -f main HEAD~1\n",
      );

      const result = await land(input());

      expect(result.verified).toBe(false);
      expect(result.stoppedBecause).toMatch(/is not main itself/u);
      expect(result.setup).toBe("not run");
      expect(result.worktree).toBe("left");
    },
    TIMEOUT_MS,
  );

  it(
    "when the merge commit is not the one the script made",
    async () => {
      makeBranch(checkScript(PASSING_REPORT));
      writeFileSync(
        join(main, ".git", "hooks", "post-merge"),
        "#!/bin/sh\ngit commit -q --allow-empty -m 'Not the landing'\n",
      );

      const result = await land(input());

      expect(result.stoppedBecause).toMatch(
        /is not main itself as the noted main .* merged with the noted .* and its tree/u,
      );
      expect(result.setup).toBe("not run");
      expect(result.worktree).toBe("left");
      expect(result.verified).toBe(false);
      expect(landFinished(result)).toBe(false);
      const summary = landSummary(result).join("\n");
      expect(summary).toMatch(
        /The merge ran, but main was NOT verified to hold the checked branch/u,
      );
      expect(summary).not.toMatch(/The landing itself succeeded/u);
      expect(readFileSync(join(main, ".git", "HEAD"), "utf8").trim()).toBe(
        "ref: refs/heads/main",
      );
    },
    TIMEOUT_MS,
  );
});
