/**
 * The repository's workspaces and TypeScript projects, read from the root
 * `package.json` and the folders themselves, for the gate and the linter.
 *
 * The root `package.json` lists the workspace folders; everything here is
 * derived from it, so a new workspace is picked up by the type check and the
 * import rule without another edit. A workspace under `packages/` is a pure
 * package: it imports nothing but what the import rule allows it. A workspace
 * under `apps/` is an app.
 *
 * Owns: which folders are workspaces, which are packages, and which tsconfig
 * files the type check and the linter use.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The repository root, as an absolute path. */
export const ROOT = import.meta.dirname;

/**
 * @typedef {object} Workspace
 * @property {string} folder the folder, relative to the root, with forward slashes
 * @property {string} name the package name from its `package.json`
 * @property {boolean} isPackage whether it is a pure package under `packages/`
 */

/**
 * Reads a `package.json` and returns the fields this module uses.
 *
 * @param {string} path
 * @returns {{ name?: unknown, workspaces?: unknown }}
 */
function readManifest(path) {
  /** @type {unknown} */
  const manifest = JSON.parse(readFileSync(path, "utf8"));
  if (typeof manifest !== "object" || manifest === null) {
    throw new Error(`${path} does not hold a JSON object.`);
  }
  return manifest;
}

const rootWorkspaces = readManifest(join(ROOT, "package.json")).workspaces;
if (
  !Array.isArray(rootWorkspaces) ||
  !rootWorkspaces.every((entry) => typeof entry === "string")
) {
  throw new Error("The root package.json must list its workspace folders.");
}

/**
 * Every workspace, in the order the root `package.json` lists them.
 *
 * @type {readonly Workspace[]}
 */
export const WORKSPACES = rootWorkspaces.map((folder) => {
  const name = readManifest(join(ROOT, folder, "package.json")).name;
  if (typeof name !== "string") {
    throw new Error(`The workspace ${folder} has no package name.`);
  }
  return { folder, name, isPackage: folder.startsWith("packages/") };
});

/**
 * Every TypeScript project, relative to the root: the root's own
 * `tsconfig.json`, then every `tsconfig*.json` in each workspace folder.
 *
 * @type {readonly string[]}
 */
export const TSCONFIGS = [
  "tsconfig.json",
  ...WORKSPACES.flatMap(({ folder }) =>
    readdirSync(join(ROOT, folder))
      .filter((file) => /^tsconfig.*\.json$/u.test(file))
      .sort()
      .map((file) => `${folder}/${file}`),
  ),
];
