/**
 * `npm run check`: the one gate. It runs each step in `STEPS` over the whole
 * repository, and fails if any of them fails.
 *
 * It refuses every argument, so the gate can never be narrowed to fewer files or
 * fewer tests. Every step runs even after another fails, and each step reports
 * every failure it finds, so one run reports them all. Each step is an npm script
 * in the root `package.json`, run with the repository root as its working
 * directory.
 *
 * Extend: add the step's npm script to `package.json` and its name to `STEPS`.
 */

import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const STEPS = [
  "check:types",
  "check:lint",
  "check:format",
  "check:test",
  "check:sandbox-bundle",
  "check:web-bundle",
  "check:expo-deps",
] as const;

/** The repository root: every step runs here, wherever the gate was called from. */
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const extraArguments = process.argv.slice(2);
if (extraArguments.length > 0) {
  console.error(
    `npm run check takes no arguments, and was given: ${extraArguments.join(" ")}. It always checks everything.`,
  );
  process.exit(2);
}

const failed: string[] = [];
for (const step of STEPS) {
  console.log(`\n> check: ${step}`);
  const result = spawnSync(`npm run --silent ${step}`, {
    cwd: ROOT,
    shell: true,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    failed.push(step);
  }
}

if (failed.length > 0) {
  console.error(`\ncheck failed: ${failed.join(", ")}`);
  process.exit(1);
}
console.log(`\ncheck passed: ${STEPS.join(", ")}`);
