/**
 * A lint rule that keeps every import inside the layers of `docs/CONVENTIONS.md`,
 * section 1.
 *
 * - A relative specifier is resolved against the importing file and fails if it
 *   lands outside that file's own workspace folder.
 * - In an app, a bare specifier in a workspace's scope (`@proximity/…`) is allowed
 *   only for a package under `packages/` and its subpaths: never another app.
 * - In a package, every bare specifier fails unless the rule's options allow it:
 *   `packageAllowed` everywhere, `packageTestAllowed` in test files only.
 *
 * It sees static imports, re-exports, `import()` with a literal, `import("…")`
 * in a type, and `import x = require("…")`. A file outside every workspace (the
 * root's configs and `scripts/`) is not checked.
 *
 * Delegates: which folders are workspaces, to `workspaces.js`.
 */

import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { ROOT, WORKSPACES } from "../workspaces.js";

const TEST_FILE = /\.test\.[cm]?[jt]sx?$/u;

const SCOPES = new Set(
  WORKSPACES.map(({ name }) => name.split("/")[0]).filter(
    (scope) => scope !== undefined && scope.startsWith("@"),
  ),
);

const PACKAGE_NAMES = WORKSPACES.filter(({ isPackage }) => isPackage).map(
  ({ name }) => name,
);

/**
 * Whether `path` is `folder` or inside it.
 *
 * @param {string} folder an absolute folder
 * @param {string} path an absolute path
 */
function isInside(folder, path) {
  const fromFolder = relative(folder, path);
  return !fromFolder.startsWith("..") && !isAbsolute(fromFolder);
}

/**
 * Whether `specifier` names the package `name` or one of its subpaths.
 *
 * @param {string} specifier
 * @param {string} name
 */
function names(specifier, name) {
  return specifier === name || specifier.startsWith(`${name}/`);
}

/**
 * @typedef {object} Options
 * @property {string[]} [packageAllowed] bare specifiers a package may import anywhere
 * @property {string[]} [packageTestAllowed] bare specifiers a package's test files may import
 */

/** @type {import("eslint").Rule.RuleModule} */
export const workspaceImports = {
  meta: {
    type: "problem",
    docs: { description: "Keep every import inside its workspace's layer." },
    schema: [
      {
        type: "object",
        properties: {
          packageAllowed: { type: "array", items: { type: "string" } },
          packageTestAllowed: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      leavesWorkspace:
        "'{{specifier}}' leaves the workspace {{folder}}. Import @proximity/shared by its package name; never import another app.",
      otherApp:
        "'{{specifier}}' is not a package under packages/. An app imports only @proximity/shared, never another app.",
      packageImport:
        "'{{specifier}}' is not allowed in {{folder}}: a package imports no platform or library outside its allow-list in eslint.config.js.",
    },
  },
  create(context) {
    const file = context.filename;
    const workspace = WORKSPACES.find(({ folder }) =>
      isInside(join(ROOT, folder), file),
    );
    if (workspace === undefined) {
      return {};
    }
    const workspaceDir = join(ROOT, workspace.folder);
    /** @type {unknown} */
    const rawOptions = context.options[0];
    // ESLint has validated the options against `meta.schema`.
    const options = /** @type {Options} */ (rawOptions ?? {});
    const allowed = [
      ...(options.packageAllowed ?? []),
      ...(TEST_FILE.test(file) ? (options.packageTestAllowed ?? []) : []),
    ];

    /**
     * @param {import("eslint").Rule.Node | import("estree").Node} node the node to report on
     * @param {unknown} specifier the module specifier, when it is a literal
     */
    function check(node, specifier) {
      if (typeof specifier !== "string") {
        return;
      }
      const data = { specifier, folder: workspace?.folder ?? "" };
      if (specifier.startsWith(".") || isAbsolute(specifier)) {
        if (!isInside(workspaceDir, resolve(dirname(file), specifier))) {
          context.report({ node, messageId: "leavesWorkspace", data });
        }
        return;
      }
      if (workspace?.isPackage === true) {
        if (!allowed.some((name) => names(specifier, name))) {
          context.report({ node, messageId: "packageImport", data });
        }
        return;
      }
      const scope = specifier.split("/")[0] ?? "";
      if (
        SCOPES.has(scope) &&
        !PACKAGE_NAMES.some((name) => names(specifier, name))
      ) {
        context.report({ node, messageId: "otherApp", data });
      }
    }

    /**
     * Checks a node whose `source` is the module specifier.
     *
     * @param {{ source?: unknown } & import("estree").Node} node
     */
    function checkSource(node) {
      const source = /** @type {{ value?: unknown } | null | undefined} */ (
        node.source
      );
      check(node, source?.value);
    }

    return {
      ImportDeclaration: checkSource,
      ExportNamedDeclaration: checkSource,
      ExportAllDeclaration: checkSource,
      ImportExpression: checkSource,
      TSImportType: checkSource,
      /** @param {import("estree").Node & { expression?: { value?: unknown } }} node */
      TSExternalModuleReference(node) {
        check(node, node.expression?.value);
      },
    };
  },
};

/** The plugin that carries this repository's own lint rules. */
export const plugin = {
  meta: { name: "proximity" },
  rules: { "workspace-imports": workspaceImports },
};
