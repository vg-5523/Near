/**
 * Git and path facts the parallel-work tools share: running git strictly, the
 * worktree list, which checkout is the main one, and comparing paths.
 *
 * Every git call fails loudly on a non-zero exit, because each tool decides
 * something from the answer, and a wrong answer read as "no worktrees" would
 * free every slot. Every child is started without the variables that point git
 * at a repository (`GIT_DIR` and the rest of `git rev-parse --local-env-vars`),
 * so a tool run from inside a git hook still acts on the folder it names.
 */

import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import { realpathSync } from "node:fs";
import { tmpdir } from "node:os";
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

let localEnvVars: readonly string[] | null = null;

/**
 * The variables git reads to find a repository, from `git rev-parse
 * --local-env-vars`, asked once with every `GIT_` variable removed.
 *
 * @throws ToolError when git cannot answer.
 */
function gitLocalEnvVars(): readonly string[] {
  if (localEnvVars !== null) {
    return localEnvVars;
  }
  const env: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (!/^GIT_/iu.test(key)) {
      env[key] = value;
    }
  }
  const result = spawnSync("git", ["rev-parse", "--local-env-vars"], {
    cwd: tmpdir(),
    encoding: "utf8",
    env,
    windowsHide: true,
  });
  if (result.error !== undefined || result.status !== 0) {
    throw new ToolError(
      `git rev-parse --local-env-vars failed: ${result.error?.message ?? result.stderr.trim()}`,
      { cause: result.error },
    );
  }
  localEnvVars = result.stdout.split(/\r?\n/u).filter((line) => line !== "");
  return localEnvVars;
}

/**
 * The environment for a child `npm` or `git` started in another checkout.
 *
 * `npm run` passes its own settings to its children as `npm_*` variables, and
 * an `npm` started inside one could read them as its own; a git hook sets
 * `GIT_DIR` and its kin, which would point a child git at another repository.
 * Both are removed, so a child takes everything from its own folder.
 */
export function cleanChildEnv(): NodeJS.ProcessEnv {
  const gitVars = new Set(gitLocalEnvVars().map((name) => name.toUpperCase()));
  const env: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (
      !/^npm_/iu.test(key) &&
      key !== "INIT_CWD" &&
      !gitVars.has(key.toUpperCase())
    ) {
      env[key] = value;
    }
  }
  return env;
}

/**
 * Runs git in `cwd` and returns the whole result, for a caller that reads the
 * exit code and the error output itself.
 *
 * @throws ToolError when git cannot start.
 */
export function gitResult(
  cwd: string,
  args: readonly string[],
): SpawnSyncReturns<string> {
  const result = spawnSync("git", args, {
    cwd,
    encoding: "utf8",
    env: cleanChildEnv(),
    windowsHide: true,
  });
  if (result.error !== undefined) {
    throw new ToolError(
      `git ${args.join(" ")} could not start in ${cwd}: ${result.error.message}`,
      { cause: result.error },
    );
  }
  return result;
}

/** The worktree's checked-out branch, or "" when its HEAD is detached. */
export function currentBranch(root: string): string {
  const head = gitResult(root, ["symbolic-ref", "--quiet", "--short", "HEAD"]);
  return head.status === 0 ? head.stdout.trim() : "";
}

/**
 * Runs git in `cwd` and returns its standard output.
 *
 * @throws ToolError when git cannot start or exits non-zero, with its error output.
 */
export function git(cwd: string, args: readonly string[]): string {
  const result = gitResult(cwd, args);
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
  return gitResult(cwd, args).status === 0;
}

/** One entry of `git worktree list --porcelain`. */
interface Worktree {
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
function parseWorktreeList(porcelain: string): Worktree[] {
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
    // A path that does not exist keeps the spelling it was given.
    real = resolve(path);
  }
  return real.replaceAll("\\", "/");
}

/** Whether two paths name the same folder, compared as `comparablePath` says. */
export function samePath(a: string, b: string): boolean {
  return comparablePath(a) === comparablePath(b);
}

/** Whether `path` is inside `folder` (not the folder itself), compared as `comparablePath` says. */
export function isWithin(folder: string, path: string): boolean {
  return comparablePath(path).startsWith(`${comparablePath(folder)}/`);
}
