/**
 * `npm run check`: the one gate. It runs the type check, the linter, the format
 * check and the tests over the whole repository, and fails if any of them fails.
 *
 * It refuses every argument, so the gate can never be narrowed to fewer files or
 * fewer tests. Every step runs even after one fails, so one run reports every
 * failure. Each step is an npm script in the root `package.json`.
 *
 * Extend: add the step's npm script to `package.json` and its name to `STEPS`.
 */

import { spawnSync } from "node:child_process";

const STEPS = [
  "check:types",
  "check:lint",
  "check:format",
  "check:test",
] as const;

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
console.log("\ncheck passed: types, lint, format, tests");
