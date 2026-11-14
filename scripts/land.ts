/**
 * `npm run land -- <branch>`, run in the main checkout: lands a checked branch
 * on `main`, then removes its worktree and deletes it.
 *
 * It prints one line per step, and after a merge always a summary that says the
 * landing succeeded and what is left. It exits non-zero on a refusal or when
 * anything after the merge did not finish.
 *
 * Delegates: the landing, to `lib/land.ts`; npm, to `lib/npm.ts`; the recorded
 * processes, to `lib/live-records.ts`.
 */

import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { ToolError } from "./lib/git.ts";
import { land, landFinished, landSummary } from "./lib/land.ts";
import { liveRecords } from "./lib/live-records.ts";
import { runNpm } from "./lib/npm.ts";

void runTool("land", async () => {
  const args = process.argv.slice(2);
  const branch = args[0];
  if (branch === undefined || args.length !== 1) {
    throw new ToolError("Usage: npm run land -- <branch>");
  }
  const result = await land({
    mainRoot: WORKTREE_ROOT,
    branch,
    runNpm,
    liveRecords,
    log: (line) => {
      console.log(line);
    },
  });
  console.log(landSummary(result).join("\n"));
  return landFinished(result);
});
