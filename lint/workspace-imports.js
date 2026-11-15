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
 * - Anywhere in the repository, a relative specifier ending in `.js`, `.jsx`,
 *   `.mjs` or `.cjs` fails unless that file exists. The compiler suggests
 *   `./x.js` for `./x.ts` and maps it back when it type-checks, but Node loads
 *   the file as written and finds nothing.
 * - An absolute specifier fails with its own message: it is resolved from the
 *   drive's root, and a Vite public path is not an import.
 *
 * It sees static imports, re-exports, `import()` with a string or a template
 * literal that has no expressions, `import("…")` in a type,
 * `import x = require("…")`, and a plain `require("…")` call, the form a
 * Metro config is written in. A file under the repository but outside every
 * workspace (the root's configs and `scripts/`) has only the extension and
 * absolute-specifier rules. A
 * file that is not under the repository root as a real path, such as one
 * reached through a junction, is reported, since none of its imports can be
 * judged.
 *
 * Delegates: which folders are workspaces, to `workspaces.js`.
 */

import { existsSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { ROOT, WORKSPACES } from "../workspaces.js";
import { styleTokens } from "./style-tokens.js";

const TEST_FILE = /\.test\.tsx?$/u;

const SCRIPT_EXTENSION = /\.(?:js|jsx|mjs|cjs)$/u;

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
 * The text of a module specifier node: a string literal's value, or a template
 * literal's when it has no expressions; otherwise undefined.
 *
 * @param {unknown} node
 * @returns {unknown}
 */
function specifierText(node) {
  if (typeof node !== "object" || node === null || !("type" in node)) {
    return undefined;
  }
  if (node.type === "Literal" && "value" in node) {
    return node.value;
  }
  if (
    node.type === "TemplateLiteral" &&
    "expressions" in node &&
    "quasis" in node &&
    Array.isArray(node.expressions) &&
    Array.isArray(node.quasis) &&
    node.expressions.length === 0
  ) {
    /** @type {unknown} */
    const quasi = node.quasis[0];
    if (
      typeof quasi === "object" &&
      quasi !== null &&
      "value" in quasi &&
      typeof quasi.value === "object" &&
      quasi.value !== null &&
      "cooked" in quasi.value
    ) {
      return quasi.value.cooked;
    }
  }
  return undefined;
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
      missingScriptFile:
        "'{{specifier}}' names a file that does not exist. The compiler maps .js to .ts, but Node loads the file as written: write the source file's own extension, .ts (in apps/mobile, no extension).",
      absoluteSpecifier:
        "'{{specifier}}' is an absolute path, which is resolved from the drive's root, not the workspace. Import by a relative path or a package name; a Vite public path is a URL, not an import.",
      outsideRoot:
        "This file, {{file}}, is not under the repository root {{root}} as a real path (it may be reached through a link or a junction), so its imports cannot be checked. Lint it by its real path.",
    },
  },
  create(context) {
    const file = context.filename;
    if (!isInside(ROOT, file)) {
      return {
        Program(node) {
          context.report({
            node,
            messageId: "outsideRoot",
            data: { file, root: ROOT },
          });
        },
      };
    }
    const workspace = WORKSPACES.find(({ folder }) =>
      isInside(join(ROOT, folder), file),
    );
    const workspaceDir =
      workspace === undefined ? null : join(ROOT, workspace.folder);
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
      if (specifier.startsWith("/") || isAbsolute(specifier)) {
        context.report({ node, messageId: "absoluteSpecifier", data });
        return;
      }
      if (specifier.startsWith(".")) {
        const target = resolve(dirname(file), specifier);
        if (SCRIPT_EXTENSION.test(specifier) && !existsSync(target)) {
          context.report({ node, messageId: "missingScriptFile", data });
        }
        if (workspaceDir !== null && !isInside(workspaceDir, target)) {
          context.report({ node, messageId: "leavesWorkspace", data });
        }
        return;
      }
      if (workspace === undefined) {
        return;
      }
      if (workspace.isPackage) {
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
      check(node, specifierText(node.source));
    }

    return {
      ImportDeclaration: checkSource,
      ExportNamedDeclaration: checkSource,
      ExportAllDeclaration: checkSource,
      ImportExpression: checkSource,
      TSImportType: checkSource,
      /** @param {import("estree").Node & { expression?: unknown }} node */
      TSExternalModuleReference(node) {
        check(node, specifierText(node.expression));
      },
      CallExpression(node) {
        if (
          node.callee.type === "Identifier" &&
          node.callee.name === "require" &&
          node.arguments.length === 1
        ) {
          check(node, specifierText(node.arguments[0]));
        }
      },
    };
  },
};

/** The plugin that carries this repository's own lint rules. */
export const plugin = {
  meta: { name: "proximity" },
  rules: { "workspace-imports": workspaceImports, "style-tokens": styleTokens },
};
