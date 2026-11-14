/**
 * `npm run land -- <branch>`, run in the main checkout: lands a checked branch
 * on `main`, then removes its worktree and deletes it.
 *
 * It prints one line per step and a summary, and exits non-zero on a refusal
 * or when anything after the merge did not finish.
 *
 * Delegates: the landing, to `lib/land.ts`; npm and the process records, to
 * `lib/setup.ts`.
 */

import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { ToolError } from "./lib/git.ts";
import { land } from "./lib/land.ts";
import { liveRecords, runNpm } from "./lib/setup.ts";

runTool("land", () => {
  const args = process.argv.slice(2);
  const branch = args[0];
  if (branch === undefined || args.length !== 1) {
    throw new ToolError("Usage: npm run land -- <branch>");
  }
  const result = land({
    mainRoot: WORKTREE_ROOT,
    branch,
    runNpm,
    liveRecords,
    log: (line) => {
      console.log(line);
    },
  });
  console.log(
    [
      "",
      "land: summary",
      `  merge commit:  ${result.mergeCommit}`,
      `  setup:         ${result.setupClean ? "ran cleanly" : "FAILED; run npm run setup in the main checkout"}`,
      `  worktree:      ${result.worktreeRemoved ? (result.leftoverFolder === null ? "gone" : `unregistered; folder left at ${result.leftoverFolder}`) : "still there"}`,
      `  branch:        ${result.branchDeleted ? "deleted" : "still there"}`,
    ].join("\n"),
  );
  return Promise.resolve(
    result.setupClean &&
      result.worktreeRemoved &&
      result.leftoverFolder === null &&
      result.branchDeleted,
  );
});
