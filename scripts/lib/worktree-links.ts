/**
 * The links inside a worktree (symbolic links and junctions), found without
 * following any, so a worktree can be removed without git following one.
 *
 * Git for Windows follows a junction when it removes a worktree and deletes
 * what the junction points to, even outside the worktree; and it fails on a
 * junction whose target it already deleted, which npm's workspace links into
 * `apps/` become. `docs/KNOWN-ERRORS.md` has both.
 */

import { lstatSync, readdirSync, readlinkSync, unlinkSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { isWithin } from "./git.ts";

/** A link inside a folder, and where it points. */
interface FolderLink {
  readonly path: string;
  /** The absolute path it points to, which may not exist. */
  readonly target: string;
}

/** Every link inside `root`, found without following any link. */
export function findLinks(root: string): FolderLink[] {
  const links: FolderLink[] = [];
  const pending = [root];
  for (
    let folder = pending.pop();
    folder !== undefined;
    folder = pending.pop()
  ) {
    for (const name of readdirSync(folder)) {
      const path = join(folder, name);
      const stats = lstatSync(path);
      if (stats.isSymbolicLink()) {
        const raw = readlinkSync(path).replace(/^\\\\\?\\/u, "");
        links.push({ path, target: resolve(dirname(path), raw) });
      } else if (stats.isDirectory()) {
        pending.push(path);
      }
    }
  }
  return links;
}

/** The links inside `root` that point outside it. */
export function linksLeaving(
  root: string,
  links: readonly FolderLink[],
): FolderLink[] {
  return links.filter(({ target }) => !isWithin(root, target));
}

/** Removes each link itself, never what it points to. */
export function removeLinks(links: readonly FolderLink[]): void {
  for (const { path } of links) {
    unlinkSync(path);
  }
}
