/**
 * Running npm from the tools: its own JavaScript entry under this Node, never
 * its `.cmd` wrapper, which Node will not spawn directly on Windows.
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { cleanChildEnv, ToolError } from "./git.ts";

/**
 * The command that runs npm's own JavaScript entry with this Node.
 *
 * @throws ToolError when npm's entry file cannot be found.
 */
export function npmCommand(): [string, string] {
  const candidates = [
    process.env["npm_execpath"],
    join(dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js"),
  ];
  for (const candidate of candidates) {
    if (
      candidate !== undefined &&
      /\.c?js$/u.test(candidate) &&
      existsSync(candidate)
    ) {
      return [process.execPath, candidate];
    }
  }
  throw new ToolError(
    `npm's entry file was not found, from npm_execpath or beside ${process.execPath}. Run this through npm run.`,
  );
}

/** Runs npm with `args` in `cwd`, its output shown, and says whether it exited zero. */
export function runNpm(cwd: string, args: readonly string[]): boolean {
  const [node, npm] = npmCommand();
  const result = spawnSync(node, [npm, ...args], {
    cwd,
    stdio: "inherit",
    env: cleanChildEnv(),
  });
  return result.error === undefined && result.status === 0;
}
