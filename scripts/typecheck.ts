/**
 * `npm run check:types`: type-checks every TypeScript project in `TSCONFIGS`.
 *
 * Every project is checked even after one fails, so one run reports every type
 * error, and the run fails if any project failed. `tsc` runs from the
 * repository root with `--noEmit`, `--incremental false` and `--composite
 * false`, so no tsconfig can make the gate write output or build info, and the
 * project paths mean the same from wherever the gate is run.
 *
 * Delegates: the list of projects, to `workspaces.js`.
 */

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { ROOT, TSCONFIGS } from "../workspaces.js";

const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");

const failed: string[] = [];
for (const tsconfig of TSCONFIGS) {
  const result = spawnSync(
    process.execPath,
    [
      tsc,
      "-p",
      tsconfig,
      "--noEmit",
      "--incremental",
      "false",
      "--composite",
      "false",
    ],
    { cwd: ROOT, stdio: "inherit" },
  );
  if (result.status !== 0) {
    failed.push(tsconfig);
  }
}

if (failed.length > 0) {
  console.error(`type check failed in: ${failed.join(", ")}`);
  process.exit(1);
}
console.log(`type check passed: ${TSCONFIGS.join(", ")}`);
