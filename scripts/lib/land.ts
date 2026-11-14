/**
 * Landing a branch on `main`: the only way `main` moves (`docs/PARALLEL.md`,
 * "Landing").
 *
 * It lands exactly the tree that was checked. It refuses unless the main
 * checkout is clean on `main`, the branch's worktree is clean, `main` is an
 * ancestor of the branch, and no recorded process is running where the merge
 * would disturb it. It notes the branch's commit, runs `npm run check` in the
 * worktree, and reads the test report that run wrote. Before merging it checks
 * that nothing moved meanwhile, and it merges the noted commit, not the branch
 * name. Then it sets up the main checkout, removes the worktree and deletes the
 * branch, never forcing either.
 *
 * Owns: the landing's preconditions, the order of its steps, and the test
 * report's acceptance.
 * Delegates: git, to `git.ts`; recorded processes, to `setup.ts`.
 * Concurrency: one landing at a time, under a lock in the git common dir.
 */

import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  unlinkSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { takeLock, type HeldLock } from "./dir-lock.ts";
import {
  cleanChildEnv,
  comparablePath,
  git,
  gitCommonDir,
  gitSucceeds,
  isMainCheckout,
  listWorktrees,
  samePath,
  ToolError,
} from "./git.ts";

/** The test report `npm run check` writes, relative to the checkout. */
export const TEST_REPORT = join(".dev", "test-report.json");

/** The lock directory's name in the git common dir. */
export const LAND_LOCK = "proximity-land.lock";

const MAIN = "refs/heads/main";

/** What a landing reaches outside git through, so a test can watch it. */
export interface LandInput {
  /** The main checkout. */
  readonly mainRoot: string;
  readonly branch: string;
  /** Runs npm with these arguments in that folder, output shown; true on exit 0. */
  readonly runNpm: (cwd: string, args: readonly string[]) => boolean;
  /** Describes each recorded process of a checkout that is alive or unknown. */
  readonly liveRecords: (root: string) => string[];
  readonly log: (line: string) => void;
}

/** How a landing that merged ended. */
export interface LandResult {
  readonly mergeCommit: string;
  readonly setupClean: boolean;
  readonly worktreeRemoved: boolean;
  /** A folder git unregistered but could not delete, or null. */
  readonly leftoverFolder: string | null;
  readonly branchDeleted: boolean;
}

function refuse(reason: string): never {
  throw new ToolError(`refused: ${reason}`);
}

/**
 * Reads the test report and refuses unless it says the run succeeded, at least
 * one test passed and none failed.
 */
export function acceptTestReport(path: string): {
  readonly passed: number;
  readonly skipped: number;
} {
  if (!existsSync(path)) {
    refuse(`npm run check wrote no test report at ${path}.`);
  }
  let report: unknown;
  try {
    report = JSON.parse(readFileSync(path, "utf8"));
  } catch {
    refuse(`the test report ${path} is not readable JSON.`);
  }
  if (
    typeof report !== "object" ||
    report === null ||
    !("success" in report) ||
    !("numPassedTests" in report) ||
    !("numFailedTests" in report) ||
    typeof report.numPassedTests !== "number" ||
    typeof report.numFailedTests !== "number"
  ) {
    refuse(
      `the test report ${path} does not say whether tests passed (no success, numPassedTests or numFailedTests).`,
    );
  }
  const skipped =
    "numPendingTests" in report && typeof report.numPendingTests === "number"
      ? report.numPendingTests
      : 0;
  if (report.success !== true) {
    refuse(`the test report ${path} says the run did not succeed.`);
  }
  if (report.numFailedTests !== 0) {
    refuse(
      `the test report says ${String(report.numFailedTests)} tests failed.`,
    );
  }
  if (report.numPassedTests < 1) {
    refuse(
      `the test report says no test passed (${String(skipped)} skipped): a run with no test run proves nothing.`,
    );
  }
  return { passed: report.numPassedTests, skipped };
}

/** A link (a symbolic link or a junction) inside a folder, and where it points. */
export interface FolderLink {
  readonly path: string;
  /** The absolute path it points to, which may not exist. */
  readonly target: string;
}

/**
 * Every link inside `root`, found without following any link.
 *
 * Git for Windows follows a junction when it removes a worktree and deletes
 * what the junction points to, so the land script looks before it removes.
 */
export function findLinks(root: string): FolderLink[] {
  const links: FolderLink[] = [];
  const pending = [root];
  for (
    let folder = pending.pop();
    folder !== undefined;
    folder = pending.pop()
  ) {
    for (const name of readdirSync(folder)) {
      const path = join(folder, name);
      const stats = lstatSync(path);
      if (stats.isSymbolicLink()) {
        const raw = readlinkSync(path).replace(/^\\\\\?\\/u, "");
        links.push({ path, target: resolve(dirname(path), raw) });
      } else if (stats.isDirectory()) {
        pending.push(path);
      }
    }
  }
  return links;
}

/** Whether `path` is inside `folder`, compared as `comparablePath` spells them. */
function isWithin(folder: string, path: string): boolean {
  return comparablePath(path).startsWith(`${comparablePath(folder)}/`);
}

/**
 * Prepares a worktree for `git worktree remove`: refuses, with the reason,
 * when a link inside it points outside it, and otherwise removes every link
 * (the link alone, never what it points to), so git neither follows one nor
 * fails on one left dangling.
 *
 * @returns null when the worktree is ready, or why it must be left.
 */
export function unlinkForRemoval(worktree: string): string | null {
  const links = findLinks(worktree);
  const outside = links.filter(({ target }) => !isWithin(worktree, target));
  if (outside.length > 0) {
    return `it holds links to folders outside it, which git worktree remove would empty: ${outside.map(({ path, target }) => `${path} -> ${target}`).join(", ")}`;
  }
  for (const { path } of links) {
    unlinkSync(path);
  }
  return null;
}

function revParse(cwd: string, ref: string): string {
  return git(cwd, [
    "rev-parse",
    "--verify",
    "--quiet",
    `${ref}^{commit}`,
  ]).trim();
}

function uncommitted(cwd: string, includeUntracked: boolean): string {
  return git(cwd, [
    "status",
    "--porcelain",
    includeUntracked ? "--untracked-files=all" : "--untracked-files=no",
  ]).trim();
}

/** The worktree that has `branch` checked out; refuses when it has none. */
function branchWorktree(mainRoot: string, branch: string): string {
  const worktree = listWorktrees(mainRoot).find((w) => w.branch === branch);
  if (worktree === undefined) {
    refuse(`the branch ${branch} has no worktree.`);
  }
  return worktree.path;
}

/** Refuses unless the main checkout is clean, on `main`, with no merge going. */
function checkMainCheckout(mainRoot: string): void {
  if (!isMainCheckout(mainRoot)) {
    refuse(
      `${mainRoot} is a linked worktree. Run npm run land in the main checkout.`,
    );
  }
  const head = spawnSync(
    "git",
    ["symbolic-ref", "--quiet", "--short", "HEAD"],
    {
      cwd: mainRoot,
      encoding: "utf8",
      env: cleanChildEnv(),
      windowsHide: true,
    },
  );
  if (head.status !== 0 || head.stdout.trim() !== "main") {
    refuse(
      `the main checkout is on ${head.status === 0 ? head.stdout.trim() : "a detached HEAD"}, not main.`,
    );
  }
  if (
    gitSucceeds(mainRoot, ["rev-parse", "--quiet", "--verify", "MERGE_HEAD"])
  ) {
    refuse("the main checkout has a merge in progress.");
  }
  const changes = uncommitted(mainRoot, false);
  if (changes !== "") {
    refuse(`the main checkout has changes to tracked files:\n${changes}`);
  }
}

/** Refuses when the worktree has anything uncommitted or untracked and not ignored. */
function checkWorktreeClean(worktree: string): void {
  const changes = uncommitted(worktree, true);
  if (changes !== "") {
    refuse(
      `the worktree ${worktree} has uncommitted or untracked files:\n${changes}`,
    );
  }
}

/** Refuses unless `main` is an ancestor of the branch. */
function checkAncestor(mainRoot: string, branch: string): void {
  if (
    !gitSucceeds(mainRoot, [
      "merge-base",
      "--is-ancestor",
      MAIN,
      `refs/heads/${branch}`,
    ])
  ) {
    refuse(
      `main has moved past ${branch}. Merge main into the branch, check it again, then land.`,
    );
  }
}

/** Refuses when any of `root`'s recorded processes may be running. */
function checkNoLiveProcess(input: LandInput, root: string, why: string): void {
  const live = input.liveRecords(root);
  if (live.length > 0) {
    refuse(
      `${why} records processes that may be running: ${live.join(", ")}. Stop them with npm run dev:stop there.`,
    );
  }
}

/** Refuses unless every precondition of a landing holds, and returns the worktree. */
function checkPreconditions(input: LandInput): string {
  const { mainRoot, branch } = input;
  checkMainCheckout(mainRoot);
  if (
    branch.startsWith("-") ||
    !gitSucceeds(mainRoot, [
      "rev-parse",
      "--verify",
      "--quiet",
      `refs/heads/${branch}`,
    ])
  ) {
    refuse(`there is no branch named ${branch}.`);
  }
  const worktree = branchWorktree(mainRoot, branch);
  checkWorktreeClean(worktree);
  checkAncestor(mainRoot, branch);
  checkNoLiveProcess(input, worktree, `the worktree ${worktree}`);
  if (
    !gitSucceeds(mainRoot, [
      "diff",
      "--quiet",
      MAIN,
      `refs/heads/${branch}`,
      "--",
      "package-lock.json",
    ])
  ) {
    checkNoLiveProcess(
      input,
      mainRoot,
      "The merge changes package-lock.json, and the main checkout",
    );
  }
  return worktree;
}

/**
 * Lands `branch` on `main` as the module header says, and returns how it ended.
 *
 * @throws ToolError when it refuses, before anything is merged.
 */
export function land(input: LandInput): LandResult {
  const { mainRoot, log } = input;
  let lock: HeldLock;
  try {
    lock = takeLock(join(gitCommonDir(mainRoot), LAND_LOCK), {
      waitMs: 0,
      advice:
        "Another landing is running. If that process is gone, the folder is left over and may be removed by hand.",
    });
  } catch (error) {
    throw new ToolError(
      `refused: ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }
  const onSignal = () => {
    lock.release();
    process.exit(130);
  };
  process.once("SIGINT", onSignal);
  process.once("SIGTERM", onSignal);
  try {
    return landUnderLock(input, log);
  } finally {
    process.off("SIGINT", onSignal);
    process.off("SIGTERM", onSignal);
    lock.release();
  }
}

function landUnderLock(
  input: LandInput,
  log: (line: string) => void,
): LandResult {
  const { mainRoot, branch } = input;
  log(`land: lock taken`);
  const worktree = checkPreconditions(input);
  log(`land: preconditions hold; worktree ${worktree}`);

  const mainCommit = revParse(mainRoot, MAIN);
  const commit = revParse(mainRoot, `refs/heads/${branch}`);
  log(`land: ${branch} is at ${commit}; main is at ${mainCommit}`);
  const report = join(worktree, TEST_REPORT);
  rmSync(report, { force: true });
  log(`land: npm run check in ${worktree}`);
  if (!input.runNpm(worktree, ["run", "check"])) {
    refuse("npm run check failed in the worktree; its output is above.");
  }
  const { passed, skipped } = acceptTestReport(report);
  log(
    `land: check passed, ${String(passed)} tests passed, ${String(skipped)} skipped`,
  );

  if (revParse(mainRoot, MAIN) !== mainCommit) {
    refuse("main moved while the check ran. Land again.");
  }
  checkAncestor(mainRoot, branch);
  if (revParse(mainRoot, `refs/heads/${branch}`) !== commit) {
    refuse(`${branch} moved while the check ran. Land again.`);
  }
  checkWorktreeClean(worktree);
  checkMainCheckout(mainRoot);
  git(mainRoot, [
    "merge",
    "--no-ff",
    "--no-edit",
    "-m",
    `Land ${branch}`,
    commit,
  ]);
  const mergeCommit = revParse(mainRoot, "HEAD");
  log(`land: merged ${commit} into main as ${mergeCommit}`);

  const setupClean = input.runNpm(mainRoot, ["run", "setup"]);
  log(
    setupClean
      ? "land: npm run setup in the main checkout succeeded"
      : "land: npm run setup in the main checkout FAILED; the landing itself has happened. Run it again there.",
  );

  const unsafe = unlinkForRemoval(worktree);
  if (unsafe !== null) {
    log(
      `land: the worktree ${worktree} was not removed: ${unsafe}. The landing itself succeeded. Left: the worktree and the branch ${branch}. Remove the links, then the worktree, by hand.`,
    );
    return {
      mergeCommit,
      setupClean,
      worktreeRemoved: false,
      leftoverFolder: null,
      branchDeleted: false,
    };
  }
  const removal = spawnSync("git", ["worktree", "remove", worktree], {
    cwd: mainRoot,
    encoding: "utf8",
    env: cleanChildEnv(),
    windowsHide: true,
  });
  let leftoverFolder: string | null = null;
  if (removal.status === 0) {
    log(`land: worktree ${worktree} removed`);
  } else {
    const stillListed = listWorktrees(mainRoot).some((w) =>
      samePath(w.path, worktree),
    );
    if (stillListed) {
      log(
        `land: git worktree remove failed (${removal.stderr.trim()}). The landing itself succeeded. Left: the worktree ${worktree} and the branch ${branch}. A process may still hold the folder; remove both by hand once it is free.`,
      );
      return {
        mergeCommit,
        setupClean,
        worktreeRemoved: false,
        leftoverFolder: null,
        branchDeleted: false,
      };
    }
    leftoverFolder = worktree;
    log(
      `land: git unregistered the worktree but could not delete its folder (${removal.stderr.trim()}). Leftover folder: ${worktree}`,
    );
  }

  const branchDeleted = gitSucceeds(mainRoot, ["branch", "-d", branch]);
  log(
    branchDeleted
      ? `land: branch ${branch} deleted`
      : `land: git branch -d ${branch} failed; the branch is left`,
  );
  return {
    mergeCommit,
    setupClean,
    worktreeRemoved: true,
    leftoverFolder,
    branchDeleted,
  };
}
