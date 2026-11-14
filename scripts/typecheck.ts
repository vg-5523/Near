/**
 * `npm run check:types`: type-checks every TypeScript project in `TSCONFIGS`.
 *
 * Every project is checked even after one fails, so one run reports every type
 * error, and the run fails if any project failed.
 *
 * Delegates: the list of projects, to `workspaces.js`.
 */

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { TSCONFIGS } from "../workspaces.js";

const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");

const failed: string[] = [];
for (const tsconfig of TSCONFIGS) {
  const result = spawnSync(process.execPath, [tsc, "-p", tsconfig], {
    stdio: "inherit",
  });
  if (result.status !== 0) {
    failed.push(tsconfig);
  }
}

if (failed.length > 0) {
  console.error(`type check failed in: ${failed.join(", ")}`);
  process.exit(1);
}
console.log(`type check passed: ${TSCONFIGS.join(", ")}`);
