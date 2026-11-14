/**
 * The one test run for every workspace.
 *
 * Only `*.test.ts` files are tests, so a `scripts/*.probe.ts` is never run. A run
 * that finds no test fails, and a test marked `.only` fails the run instead of
 * quietly narrowing it.
 */

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["**/*.test.ts"],
    passWithNoTests: false,
    allowOnly: false,
  },
});
