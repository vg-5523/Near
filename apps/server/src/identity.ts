/**
 * Which worktree, branch and commit the server's own files come from, read from
 * git once at start, for `/whoami`.
 *
 * Each value is `null` where git cannot answer: no git, not a repository, or a
 * detached head for the branch.
 */

import { execFileSync } from "node:child_process";

/** What git says about the folder the server runs from. */
export interface GitIdentity {
  readonly worktree: string | null;
  readonly branch: string | null;
  readonly commit: string | null;
  readonly isDirty: boolean | null;
}

function git(folder: string, args: readonly string[]): string | null {
  try {
    return execFileSync("git", ["-C", folder, ...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
    }).trim();
  } catch {
    return null;
  }
}

/** Asks git about `folder`: its worktree root, branch, commit and whether it has uncommitted changes. */
export function readGitIdentity(folder: string): GitIdentity {
  const branch = git(folder, ["rev-parse", "--abbrev-ref", "HEAD"]);
  // Without optional locks, so this read never blocks a git command running in the same worktree.
  const status = git(folder, ["--no-optional-locks", "status", "--porcelain"]);
  return {
    worktree: git(folder, ["rev-parse", "--show-toplevel"]),
    branch: branch === "HEAD" ? null : branch,
    commit: git(folder, ["rev-parse", "HEAD"]),
    isDirty: status === null ? null : status !== "",
  };
}
