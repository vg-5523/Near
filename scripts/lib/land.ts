/**
 * Landing a branch on `main`: the only way `main` moves (`docs/PARALLEL.md`,
 * "Landing").
 *
 * It lands exactly the tree that was checked. It refuses unless the main
 * checkout is clean on `main`, the branch has its own worktree with commits
 * beyond `main`, that worktree is clean and installed from its own lockfile,
 * `main` is an ancestor of the branch, and no recorded process is running where
 * the merge would disturb it. It notes both commits, runs `npm run check` in the
 * worktree, and reads the test report that run wrote. Before merging it checks
 * that nothing moved meanwhile, merges the noted commit, and verifies the merge
 * commit's parents and tree. Then it sets up the main checkout, removes the
 * worktree and deletes the branch, never forcing either.
 *
 * Once the merge is made, nothing makes it throw: an error, an interrupt or a
 * clean-up step it may not take ends the run with a result that says the
 * landing succeeded and what is left.
 *
 * Owns: the landing's preconditions, the order of its steps, and the test
 * report's acceptance.
 * Delegates: git, to `git.ts`; links, to `worktree-links.ts`; the install
 * marker, to `install-marker.ts`.
 * Concurrency: one landing at a time, under a lock in the git common dir.
 * Lifecycle: an interrupt (Ctrl+C) is noted and acted on between steps.
 */

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { takeLock } from "./dir-lock.ts";
import {
  git,
  gitCommonDir,
  gitResult,
  gitSucceeds,
  isMainCheckout,
  listWorktrees,
  samePath,
  ToolError,
} from "./git.ts";
import { deleteInstallMarker, installMarkerMatches } from "./install-marker.ts";
import { testReportPath } from "./paths.ts";
import { findLinks, linksLeaving, removeLinks } from "./worktree-links.ts";

/** The lock directory's name in the git common dir. */
export const LAND_LOCK = "proximity-land.lock";

const MAIN = "refs/heads/main";

/**
 * Subscribes to an interrupt and returns the unsubscribe; by default Ctrl+C and
 * a termination request.
 */
export type InterruptSource = (onInterrupt: () => void) => () => void;

const PROCESS_SIGNALS: InterruptSource = (onInterrupt) => {
  process.on("SIGINT", onInterrupt);
  process.on("SIGTERM", onInterrupt);
  return () => {
    process.off("SIGINT", onInterrupt);
    process.off("SIGTERM", onInterrupt);
  };
};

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
  /** Where interrupts come from; Ctrl+C and termination by default. */
  readonly interrupts?: InterruptSource;
}

/** How a landing that merged ended. */
interface LandResult {
  readonly mergeCommit: string;
  readonly setup: "ran cleanly" | "failed" | "not run";
  readonly worktree: "removed" | "unregistered, folder left" | "left";
  /** The worktree's folder, when it is still there. */
  readonly worktreePath: string;
  readonly branch: "deleted" | "left";
  /** Why the clean-up stopped before its end, or null when it ran through. */
  readonly stoppedBecause: string | null;
}

function refuse(reason: string, cause?: unknown): never {
  throw new ToolError(`refused: ${reason}`, { cause });
}

/**
 * Reads the test report and refuses unless it says the run succeeded, at least
 * one test passed and none failed.
 */
function acceptTestReport(path: string): {
  readonly passed: number;
  readonly skipped: number;
} {
  if (!existsSync(path)) {
    refuse(`npm run check wrote no test report at ${path}.`);
  }
  let report: unknown;
  try {
    report = JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    refuse(`the test report ${path} is not readable JSON.`, error);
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

function revParse(cwd: string, ref: string): string {
  return git(cwd, [
    "rev-parse",
    "--verify",
    "--quiet",
    `${ref}^{commit}`,
  ]).trim();
}

/** Whether commit `a` is an ancestor of commit `b`, or the same commit. */
function isAncestor(cwd: string, a: string, b: string): boolean {
  return gitSucceeds(cwd, ["merge-base", "--is-ancestor", a, b]);
}

/** Changes to tracked files, as `git status --porcelain` lists them. */
function trackedChanges(cwd: string): string {
  return git(cwd, ["status", "--porcelain", "--untracked-files=no"]).trim();
}

/** Changes to tracked files and untracked files that are not ignored. */
function allChanges(cwd: string): string {
  return git(cwd, ["status", "--porcelain", "--untracked-files=all"]).trim();
}

/** The worktree that has `branch` checked out; refuses when it has none. */
function branchWorktree(mainRoot: string, branch: string): string {
  const worktree = listWorktrees(mainRoot).find((w) => w.branch === branch);
  if (worktree === undefined) {
    refuse(`the branch ${branch} has no worktree.`);
  }
  if (samePath(worktree.path, mainRoot)) {
    refuse(
      `${branch} is checked out in the main checkout itself, not in a worktree of its own.`,
    );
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
  const head = gitResult(mainRoot, [
    "symbolic-ref",
    "--quiet",
    "--short",
    "HEAD",
  ]);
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
  const changes = trackedChanges(mainRoot);
  if (changes !== "") {
    refuse(`the main checkout has changes to tracked files:\n${changes}`);
  }
}

/** Refuses when the worktree has anything uncommitted or untracked and not ignored. */
function checkWorktreeClean(worktree: string): void {
  const changes = allChanges(worktree);
  if (changes !== "") {
    refuse(
      `the worktree ${worktree} has uncommitted or untracked files:\n${changes}`,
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

/** The worktree and the two commits a landing works from. */
interface Noted {
  readonly worktree: string;
  readonly commit: string;
  readonly mainCommit: string;
}

/** Refuses unless every precondition of a landing holds, and notes the commits. */
function checkPreconditions(input: LandInput): Noted {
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
  const commit = revParse(mainRoot, `refs/heads/${branch}`);
  const mainCommit = revParse(mainRoot, MAIN);
  if (commit === mainCommit) {
    refuse(`${branch} has nothing beyond main: it is at main's own commit.`);
  }
  if (isAncestor(mainRoot, commit, mainCommit)) {
    refuse(
      `${branch} is already in main: its commit ${commit} is an ancestor of main. If it was landed by an earlier run that stopped, remove its worktree and branch by hand.`,
    );
  }
  checkWorktreeClean(worktree);
  if (!isAncestor(mainRoot, mainCommit, commit)) {
    refuse(
      `main has moved past ${branch}. Merge main into the branch, check it again, then land.`,
    );
  }
  checkNoLiveProcess(input, worktree, `the worktree ${worktree}`);
  if (!existsSync(join(worktree, "package-lock.json"))) {
    refuse(`the worktree ${worktree} has no package-lock.json.`);
  }
  if (!installMarkerMatches(worktree)) {
    refuse(
      `the worktree ${worktree} was not installed from its own package-lock.json, so its check would run against other packages. Run npm run setup there, then land.`,
    );
  }
  if (
    !gitSucceeds(mainRoot, [
      "diff",
      "--quiet",
      mainCommit,
      commit,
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
  return { worktree, commit, mainCommit };
}

/** An interrupt noted by the handler, acted on between steps. */
interface InterruptFlag {
  requested: boolean;
}

/** Lets the event loop run, so a signal handler can note an interrupt. */
function yieldToSignals(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve));
}

/**
 * Lands `branch` on `main` as the module header says, and returns how it ended.
 *
 * @throws ToolError when it refuses or is interrupted, before anything is
 * merged. After the merge it does not throw.
 */
export async function land(input: LandInput): Promise<LandResult> {
  let lock;
  try {
    lock = takeLock(join(gitCommonDir(input.mainRoot), LAND_LOCK), {
      waitMs: 0,
      advice:
        "Another landing is running. If that process is gone, the folder is left over and may be removed by hand.",
    });
  } catch (error) {
    refuse(error instanceof Error ? error.message : String(error), error);
  }
  const flag: InterruptFlag = { requested: false };
  const unsubscribe = (input.interrupts ?? PROCESS_SIGNALS)(() => {
    flag.requested = true;
  });
  try {
    return await landUnderLock(input, flag);
  } finally {
    unsubscribe();
    lock.release();
  }
}

async function interrupted(flag: InterruptFlag): Promise<boolean> {
  await yieldToSignals();
  return flag.requested;
}

async function landUnderLock(
  input: LandInput,
  flag: InterruptFlag,
): Promise<LandResult> {
  const { mainRoot, branch, log } = input;
  const notInterrupted = async (when: string) => {
    if (await interrupted(flag)) {
      refuse(`interrupted ${when}; nothing was merged.`);
    }
  };
  log("land: lock taken");
  const noted = checkPreconditions(input);
  const { worktree, commit, mainCommit } = noted;
  log(`land: preconditions hold; worktree ${worktree}`);
  log(`land: ${branch} is at ${commit}; main is at ${mainCommit}`);
  await notInterrupted("before the check");

  const report = testReportPath(worktree);
  rmSync(report, { force: true });
  log(`land: npm run check in ${worktree}`);
  const checked = input.runNpm(worktree, ["run", "check"]);
  await notInterrupted("during the check");
  if (!checked) {
    refuse("npm run check failed in the worktree; its output is above.");
  }
  const { passed, skipped } = acceptTestReport(report);
  log(
    `land: check passed, ${String(passed)} tests passed, ${String(skipped)} skipped`,
  );

  if (revParse(mainRoot, MAIN) !== mainCommit) {
    refuse("main moved while the check ran. Land again.");
  }
  if (revParse(mainRoot, `refs/heads/${branch}`) !== commit) {
    refuse(`${branch} moved while the check ran. Land again.`);
  }
  if (!isAncestor(mainRoot, mainCommit, commit)) {
    refuse(`main is no longer an ancestor of ${branch}. Land again.`);
  }
  checkWorktreeClean(worktree);
  checkMainCheckout(mainRoot);
  await notInterrupted("before the merge");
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
  return cleanUp(input, flag, noted, mergeCommit);
}

/** The clean-up after the merge: it records how far it got and never throws. */
async function cleanUp(
  input: LandInput,
  flag: InterruptFlag,
  noted: Noted,
  mergeCommit: string,
): Promise<LandResult> {
  const { mainRoot, branch, log } = input;
  const { worktree, commit, mainCommit } = noted;
  let result: LandResult = {
    mergeCommit,
    setup: "not run",
    worktree: "left",
    worktreePath: worktree,
    branch: "left",
    stoppedBecause: null,
  };
  const stop = (why: string): LandResult => {
    log(`land: stopped after the merge: ${why}`);
    result = { ...result, stoppedBecause: why };
    return result;
  };
  try {
    const parents = git(mainRoot, ["rev-list", "--parents", "-n", "1", "HEAD"])
      .trim()
      .split(" ");
    if (
      parents[0] !== mergeCommit ||
      parents[1] !== mainCommit ||
      parents[2] !== commit ||
      parents.length !== 3 ||
      git(mainRoot, ["rev-parse", `${mergeCommit}^{tree}`]).trim() !==
        git(mainRoot, ["rev-parse", `${commit}^{tree}`]).trim()
    ) {
      return stop(
        `the merge commit ${mergeCommit} is not the noted main ${mainCommit} merged with the noted ${commit} and its tree, so nothing more was done. Look at main before anything else.`,
      );
    }
    if (await interrupted(flag)) {
      return stop("interrupted before setup");
    }
    const setupClean = input.runNpm(mainRoot, ["run", "setup"]);
    result = { ...result, setup: setupClean ? "ran cleanly" : "failed" };
    log(
      setupClean
        ? "land: npm run setup in the main checkout succeeded"
        : "land: npm run setup in the main checkout FAILED; run it again there",
    );
    if (await interrupted(flag)) {
      return stop("interrupted before the worktree was removed");
    }
    const live = input.liveRecords(worktree);
    if (live.length > 0) {
      return stop(
        `the worktree records processes that may be running: ${live.join(", ")}. Stop them with npm run dev:stop there, then remove it by hand.`,
      );
    }
    const removal = removeWorktree(mainRoot, worktree, log);
    result = { ...result, worktree: removal.state };
    if (removal.stoppedBecause !== null) {
      return stop(removal.stoppedBecause);
    }
    if (await interrupted(flag)) {
      return stop("interrupted before the branch was deleted");
    }
    const deleted = gitSucceeds(mainRoot, ["branch", "-d", branch]);
    log(
      deleted
        ? `land: branch ${branch} deleted`
        : `land: git branch -d ${branch} failed; the branch is left`,
    );
    result = { ...result, branch: deleted ? "deleted" : "left" };
    return result;
  } catch (error) {
    return stop(
      `an error: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/**
 * Removes a worktree without forcing: refuses when a link inside it points out
 * of it, removes its links and its install marker, then asks git.
 */
function removeWorktree(
  mainRoot: string,
  worktree: string,
  log: (line: string) => void,
): {
  readonly state: LandResult["worktree"];
  readonly stoppedBecause: string | null;
} {
  const links = findLinks(worktree);
  const leaving = linksLeaving(worktree, links);
  if (leaving.length > 0) {
    return {
      state: "left",
      stoppedBecause: `the worktree holds links to folders outside it, which git worktree remove would empty: ${leaving.map(({ path, target }) => `${path} -> ${target}`).join(", ")}. Remove the links, then the worktree, by hand.`,
    };
  }
  if (links.length > 0) {
    deleteInstallMarker(worktree);
    removeLinks(links);
    log(
      `land: removed ${String(links.length)} links inside the worktree, and its install marker`,
    );
  }
  const removal = gitResult(mainRoot, ["worktree", "remove", worktree]);
  if (removal.status === 0) {
    log(`land: worktree ${worktree} removed`);
    return { state: "removed", stoppedBecause: null };
  }
  const stillListed = listWorktrees(mainRoot).some((w) =>
    samePath(w.path, worktree),
  );
  if (stillListed) {
    return {
      state: "left",
      stoppedBecause: `git worktree remove failed (${removal.stderr.trim()}). A process may still hold the folder; remove the worktree and the branch by hand once it is free, and run npm run setup there if it is kept.`,
    };
  }
  log(
    `land: git unregistered the worktree but could not delete its folder (${removal.stderr.trim()}). Leftover folder: ${worktree}`,
  );
  return { state: "unregistered, folder left", stoppedBecause: null };
}

/** The lines that end every landing that merged. */
export function landSummary(result: LandResult): string[] {
  return [
    "",
    "land: summary. The landing itself succeeded: main holds the branch.",
    `  merge commit:  ${result.mergeCommit}`,
    `  setup:         ${result.setup}`,
    `  worktree:      ${result.worktree}${result.worktree === "removed" ? "" : ` (${result.worktreePath})`}`,
    `  branch:        ${result.branch}`,
    ...(result.stoppedBecause === null
      ? []
      : [`  stopped:       ${result.stoppedBecause}`]),
  ];
}

/** Whether a landing that merged also finished every clean-up step. */
export function landFinished(result: LandResult): boolean {
  return (
    result.stoppedBecause === null &&
    result.setup === "ran cleanly" &&
    result.worktree === "removed" &&
    result.branch === "deleted"
  );
}
