/**
 * The linter configuration for every workspace: typescript-eslint's strict
 * type-checked preset, plus the rules `docs/CONVENTIONS.md` marks as checked.
 *
 * Invariants: `no-restricted-imports` is set once per workspace, because a later
 * config object replaces a rule's options rather than merging them.
 *
 * Extend: a workspace's import rules go in `workspaceImports`; a rule for every
 * file goes in the shared rules block.
 */

import { builtinModules } from "node:module";
import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

const WORKSPACE_FOLDERS = ["shared", "server", "mobile", "sandbox"];

/**
 * The import patterns forbidden in one app workspace: another app by package
 * name, and any relative path that climbs into another workspace's folder.
 *
 * @param {string} self the workspace's folder name
 */
function appImports(self) {
  const others = WORKSPACE_FOLDERS.filter((folder) => folder !== self).join(
    "|",
  );
  return [
    {
      regex: "^@proximity/(server|mobile|sandbox)(/|$)",
      message:
        "An app never imports another app (docs/CONVENTIONS.md, section 1).",
    },
    {
      regex: `^(\\.\\./)+((apps|packages)/)?(${others})(/|$)|^(\\.\\./)+(apps|packages)(/|$)`,
      message:
        "A relative import never leaves its workspace. Import @proximity/shared by its package name; never import another app.",
    },
  ];
}

const sharedImports = [
  {
    regex: "^node:",
    message:
      "packages/shared imports no platform (docs/CONVENTIONS.md, section 1).",
  },
  {
    regex: `^(${builtinModules.join("|")})(/|$)`,
    message:
      "packages/shared imports no platform (docs/CONVENTIONS.md, section 1).",
  },
  {
    regex:
      "^(react|react-dom|react-native|expo|socket\\.io|socket\\.io-client|ws)([-/].*)?$|^@(expo|react-native|react-native-community)/",
    message:
      "packages/shared imports no platform (docs/CONVENTIONS.md, section 1).",
  },
  {
    regex: "^@proximity/",
    message: "packages/shared is the bottom layer and imports nothing of ours.",
  },
  {
    regex:
      "^(\\.\\./)+((apps|packages)/)?(server|mobile|sandbox)(/|$)|^(\\.\\./)+(apps|packages)(/|$)",
    message: "A relative import never leaves its workspace.",
  },
];

/**
 * One config object per workspace, setting its forbidden imports.
 *
 * @param {string} folder the workspace's folder, from the repository root
 * @param {{ regex: string, message: string }[]} patterns the forbidden import patterns
 * @returns {import("eslint").Linter.Config}
 */
function workspaceImports(folder, patterns) {
  return {
    files: [`${folder}/**/*.ts`],
    rules: { "no-restricted-imports": ["error", { patterns }] },
  };
}

export default defineConfig(
  { ignores: ["**/dist/", "**/coverage/"] },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  {
    files: ["**/*.ts", "**/*.js"],
    extends: [tseslint.configs.strictTypeChecked, comments.recommended],
    languageOptions: {
      parserOptions: {
        project: [
          "./tsconfig.json",
          "./packages/shared/tsconfig.json",
          "./packages/shared/tsconfig.test.json",
          "./apps/server/tsconfig.json",
          "./apps/mobile/tsconfig.json",
          "./apps/sandbox/tsconfig.json",
        ],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@eslint-community/eslint-comments/require-description": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        {
          "ts-expect-error": true,
          "ts-ignore": true,
          "ts-nocheck": true,
          "ts-check": false,
        },
      ],
      "max-lines-per-function": ["error", { max: 150 }],
      "no-console": "error",
    },
  },
  workspaceImports("packages/shared", sharedImports),
  workspaceImports("apps/server", appImports("server")),
  workspaceImports("apps/mobile", appImports("mobile")),
  workspaceImports("apps/sandbox", appImports("sandbox")),
  {
    files: ["packages/shared/**/*.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        {
          name: "Date",
          message: "packages/shared reads no clock: the time is handed to it.",
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "Math",
          property: "random",
          message: "packages/shared uses no randomness.",
        },
      ],
    },
  },
  {
    files: ["**/*.test.ts", "scripts/**/*.ts"],
    rules: { "no-console": "off" },
  },
);
