/**
 * The install marker: the lockfile hash a worktree's last successful `npm ci`
 * installed from, so setup skips an install that would change nothing and the
 * land script refuses a worktree checked against packages its lockfile no
 * longer names.
 *
 * Owns: the marker's content and the lockfile hash.
 */

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { devDir, installMarkerPath } from "./paths.ts";

/** The hash of the worktree's `package-lock.json`. */
function lockfileHash(root: string): string {
  return createHash("sha256")
    .update(readFileSync(join(root, "package-lock.json")))
    .digest("hex");
}

/** Whether the marker holds the hash of the worktree's current lockfile. */
export function installMarkerMatches(root: string): boolean {
  const marker = installMarkerPath(root);
  return (
    existsSync(marker) &&
    readFileSync(marker, "utf8").trim() === lockfileHash(root)
  );
}

/** Records that the worktree's packages were installed from its current lockfile. */
export function writeInstallMarker(root: string): void {
  mkdirSync(devDir(root), { recursive: true });
  writeFileSync(installMarkerPath(root), `${lockfileHash(root)}\n`);
}

/** Removes the marker, so the next setup installs again. */
export function deleteInstallMarker(root: string): void {
  rmSync(installMarkerPath(root), { force: true });
}
