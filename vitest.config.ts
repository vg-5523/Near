/**
 * The one test run for every workspace.
 *
 * Only `*.test.ts` and `*.test.tsx` files are tests, so a `scripts/*.probe.ts` is
 * never run. A run that finds no test fails, and a test marked `.only` fails the
 * run instead of quietly narrowing it.
 *
 * Besides the output a person reads, every run writes a machine-readable report
 * to `TEST_REPORT`, which the land script reads to know that tests
 * ran and passed.
 */

import { configDefaults, defineConfig } from "vitest/config";
import { TEST_REPORT } from "./scripts/lib/paths.ts";

export default defineConfig({
  test: {
    include: ["**/*.test.ts", "**/*.test.tsx"],
    exclude: [...configDefaults.exclude, ".claude/worktrees/**"],
    passWithNoTests: false,
    allowOnly: false,
    reporters: ["default", "json"],
    outputFile: { json: TEST_REPORT },
  },
});
