/**
 * The repository's workspaces and TypeScript projects, read from the root
 * `package.json` and the folders themselves, for the gate and the linter.
 *
 * The root `package.json` lists the workspace folders; everything here is
 * derived from it, so a new workspace is picked up by the type check and the
 * import rule without another edit. A workspace under `packages/` is a pure
 * package: it imports nothing but what the import rule allows it. A workspace
 * under `apps/` is an app. Anything but a plain folder directly under one of
 * those two, written in that one spelling and holding a named `package.json`,
 * is refused, so no spelling can turn a package into an app and lose its
 * purity rule.
 *
 * Owns: which folders are workspaces, which are packages, and which tsconfig
 * files the type check and the linter use.
 */

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import ts from "typescript";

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

/**
 * Returns a workspace entry, which must already be in its one spelling,
 * `packages/<name>` or `apps/<name>`.
 *
 * Another spelling of the same folder (`./packages/shared`,
 * `packages/shared/`) is refused with the spelling to write, so no tool has
 * to agree on how to read it.
 *
 * @param {string} entry the entry as the root `package.json` writes it
 * @returns {string}
 * @throws {Error} when the entry is anything else
 */
export function normaliseWorkspaceEntry(entry) {
  const folder = posix
    .normalize(entry.replaceAll("\\", "/"))
    .replace(/^\.\//u, "")
    .replace(/\/$/u, "");
  if (!/^(?:packages|apps)\/[A-Za-z0-9._-]+$/u.test(folder)) {
    throw new Error(
      `The workspace entry ${JSON.stringify(entry)} in the root package.json must be a plain folder directly under packages/ or apps/, such as "packages/shared": no pattern, no deeper folder, no path outside the repository.`,
    );
  }
  if (folder !== entry) {
    throw new Error(
      `The workspace entry ${JSON.stringify(entry)} in the root package.json must be written ${JSON.stringify(folder)}.`,
    );
  }
  return folder;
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
export const WORKSPACES = rootWorkspaces.map((entry) => {
  const folder = normaliseWorkspaceEntry(entry);
  let name;
  try {
    name = readManifest(join(ROOT, folder, "package.json")).name;
  } catch (error) {
    throw new Error(
      `The workspace ${folder} must hold a package.json that is a JSON object.`,
      { cause: error },
    );
  }
  if (typeof name !== "string" || name === "") {
    throw new Error(`The workspace ${folder} has no package name.`);
  }
  return { folder, name, isPackage: folder.startsWith("packages/") };
});

/** How many `extends` steps `namesInputs` follows before it gives up. */
const MAX_EXTENDS = 8;

/**
 * Reads a tsconfig file as JSON with comments.
 *
 * @param {string} path the tsconfig, absolute
 * @returns {unknown}
 * @throws {Error} when it cannot be parsed
 */
function readTsconfig(path) {
  const text = readFileSync(path, "utf8");
  /** @type {ReturnType<typeof ts.parseConfigFileTextToJson>} */
  let result;
  try {
    result = ts.parseConfigFileTextToJson(path, text);
  } catch (cause) {
    // TypeScript's parser throws on some broken text instead of reporting it.
    throw new Error(`${path} cannot be parsed.`, { cause });
  }
  const error = result.error;
  if (error !== undefined) {
    throw new Error(
      `${path} cannot be parsed: ${ts.flattenDiagnosticMessageText(error.messageText, " ")}`,
    );
  }
  /** @type {unknown} */
  const parsed = result.config;
  return parsed;
}

/**
 * Whether a tsconfig names its inputs: a non-empty `include` or `files` of
 * its own, or one it inherits through a relative `extends` from a tsconfig
 * that names its own, as a variant of a project does.
 *
 * A tsconfig whose chain names none would check whatever TypeScript's default
 * takes, which is a shared base's case, not a project's.
 *
 * @param {string} path the tsconfig, absolute
 * @returns {boolean}
 * @throws {Error} when one in the chain cannot be parsed
 */
export function namesInputs(path) {
  let current = path;
  for (let step = 0; step <= MAX_EXTENDS; step++) {
    const parsed = readTsconfig(current);
    if (typeof parsed !== "object" || parsed === null) {
      return false;
    }
    const config = /** @type {Record<string, unknown>} */ (parsed);
    if (
      ["include", "files"].some((key) => {
        const value = config[key];
        return Array.isArray(value) && value.length > 0;
      })
    ) {
      return true;
    }
    const parent = config["extends"];
    if (typeof parent !== "string" || !parent.startsWith(".")) {
      return false;
    }
    current = resolve(dirname(current), parent);
  }
  return false;
}

/**
 * Every TypeScript project, relative to the root: the root's own
 * `tsconfig.json`, then every `tsconfig*.json` in each workspace folder. Each
 * must name its inputs, itself or through what it extends.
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

for (const tsconfig of TSCONFIGS) {
  if (!namesInputs(join(ROOT, tsconfig))) {
    throw new Error(
      `${tsconfig} names no include or files, of its own or through a tsconfig it extends, so the type check would not know what it checks. Give it an include, or, if it is a shared base, name it without the tsconfig prefix.`,
    );
  }
}
