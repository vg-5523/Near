/**
 * Writes the app's cuss filter list, `apps/mobile/src/lib/cussList.ts`, from a
 * list file: `node scripts/cuss-list.ts <list file>`.
 *
 * It writes nothing when the file is refused. How the file is read, and what
 * is refused, is `lib/cuss-list.ts`.
 *
 * Extend: to replace the list, run it on the new file and run `npm run check`,
 * whose test of the list states the counts it expects.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runTool, WORKTREE_ROOT } from "./lib/cli.ts";
import { cussListModule, parseCussList } from "./lib/cuss-list.ts";
import { ToolError } from "./lib/git.ts";

/** The module the list is written to, relative to the worktree. */
const OUTPUT = "apps/mobile/src/lib/cussList.ts";

void runTool("cuss-list", () => {
  const [source] = process.argv.slice(2);
  if (source === undefined) {
    throw new ToolError("give the list file: node scripts/cuss-list.ts <file>");
  }
  const entries = parseCussList(readFileSync(source, "utf8"));
  writeFileSync(join(WORKTREE_ROOT, OUTPUT), cussListModule(entries));
  console.log(`${OUTPUT}: ${String(entries.length)} entries`);
  return true;
});
