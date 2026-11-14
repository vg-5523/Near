/**
 * Git and path facts the parallel-work tools share: running git strictly, the
 * worktree list, which checkout is the main one, and comparing paths.
 *
 * Every git call fails loudly on a non-zero exit, because each tool decides
 * something from the answer, and a wrong answer read as "no worktrees" would
 * free every slot.
 */

import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

/**
 * A failure the tool reports to a person as one message, and exits non-zero.
 *
 * It is a refusal or a precondition that does not hold, not a bug: the entry
 * scripts print its message without a stack.
 */
export class ToolError extends Error {
  override name = "ToolError";
}

/**
 * The environment for a child `npm` or `git` started in another checkout.
 *
 * `npm run` passes its own settings to its children as `npm_*` variables, and
 * an `npm` started inside one could read them as its own. They are removed so a
 * child takes everything from its own folder.
 */
export function cleanChildEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (!/^npm_/iu.test(key) && key !== "INIT_CWD") {
      env[key] = value;
    }
  }
  return env;
}

/**
 * Runs git in `cwd` and returns its standard output.
 *
 * @throws ToolError when git cannot start or exits non-zero, with its error output.
 */
export function git(cwd: string, args: readonly string[]): string {
  const result = spawnSync("git", args, {
    cwd,
    encoding: "utf8",
    env: cleanChildEnv(),
    windowsHide: true,
  });
  if (result.error !== undefined) {
    throw new ToolError(
      `git ${args.join(" ")} could not start in ${cwd}: ${result.error.message}`,
    );
  }
  if (result.status !== 0) {
    throw new ToolError(
      `git ${args.join(" ")} failed in ${cwd} (exit ${String(result.status)}): ${result.stderr.trim()}`,
    );
  }
  return result.stdout;
}

/**
 * Runs git in `cwd` and says only whether it exited zero.
 *
 * For questions git answers with its exit code, such as `merge-base
 * --is-ancestor`. A git that cannot start is still an error.
 */
export function gitSucceeds(cwd: string, args: readonly string[]): boolean {
  const result = spawnSync("git", args, {
    cwd,
    encoding: "utf8",
    env: cleanChildEnv(),
    windowsHide: true,
  });
  if (result.error !== undefined) {
    throw new ToolError(
      `git ${args.join(" ")} could not start in ${cwd}: ${result.error.message}`,
    );
  }
  return result.status === 0;
}

/** One entry of `git worktree list --porcelain`. */
export interface Worktree {
  /** The folder, as git prints it. */
  readonly path: string;
  /** The checked-out branch's short name, or null when detached or bare. */
  readonly branch: string | null;
}

/**
 * Parses the output of `git worktree list --porcelain`.
 *
 * @throws ToolError when a record has no `worktree` line.
 */
export function parseWorktreeList(porcelain: string): Worktree[] {
  const worktrees: Worktree[] = [];
  for (const record of porcelain.split(/\r?\n\r?\n/u)) {
    const lines = record.split(/\r?\n/u).filter((line) => line !== "");
    if (lines.length === 0) {
      continue;
    }
    const pathLine = lines.find((line) => line.startsWith("worktree "));
    if (pathLine === undefined) {
      throw new ToolError(
        `git worktree list gave a record with no worktree line: ${lines.join(" | ")}`,
      );
    }
    const branchLine = lines.find((line) => line.startsWith("branch "));
    const ref = branchLine?.slice("branch ".length) ?? null;
    worktrees.push({
      path: pathLine.slice("worktree ".length),
      branch: ref?.replace(/^refs\/heads\//u, "") ?? null,
    });
  }
  return worktrees;
}

/** Every worktree of the repository that holds `cwd`, the main one first. */
export function listWorktrees(cwd: string): Worktree[] {
  return parseWorktreeList(git(cwd, ["worktree", "list", "--porcelain"]));
}

/** The repository's common git directory, as an absolute path. */
export function gitCommonDir(cwd: string): string {
  const dir = git(cwd, ["rev-parse", "--git-common-dir"]).trim();
  return isAbsolute(dir) ? dir : resolve(cwd, dir);
}

/** Whether `cwd` is in the main checkout: its git dir is the common dir. */
export function isMainCheckout(cwd: string): boolean {
  const gitDir = git(cwd, ["rev-parse", "--git-dir"]).trim();
  return samePath(
    isAbsolute(gitDir) ? gitDir : resolve(cwd, gitDir),
    gitCommonDir(cwd),
  );
}

/**
 * A path in the one spelling the tools compare: real (links and junctions
 * followed) where it exists, forward slashes, and lower case on Windows.
 *
 * A path that no longer exists is only made absolute, so a deleted worktree
 * still compares equal to the spelling git keeps for it.
 */
export function comparablePath(path: string): string {
  const spelled = displayPath(path);
  return process.platform === "win32" ? spelled.toLowerCase() : spelled;
}

/**
 * A path made real where it exists, with forward slashes, keeping its case: the
 * spelling the tools write into files and print.
 */
export function displayPath(path: string): string {
  let real: string;
  try {
    real = realpathSync.native(path);
  } catch {
    real = resolve(path);
  }
  return real.replaceAll("\\", "/");
}

/** Whether two paths name the same folder, compared as `comparablePath` says. */
export function samePath(a: string, b: string): boolean {
  return comparablePath(a) === comparablePath(b);
}
