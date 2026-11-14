/**
 * The linter configuration for every workspace: ESLint's recommended rules and
 * typescript-eslint's strict type-checked preset, plus the rules
 * `docs/CONVENTIONS.md` marks as checked.
 *
 * Every block matches `CODE_FILES`, every script extension, so a file of any of
 * them is linted with type information and fails loudly when no tsconfig in
 * `TSCONFIGS` includes it.
 *
 * Delegates: the workspace folders and tsconfig list, to `workspaces.js`; the
 * import layers, to `lint/workspace-imports.js`.
 */

import js from "@eslint/js";
import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";
import { plugin } from "./lint/workspace-imports.js";
import { TSCONFIGS } from "./workspaces.js";

const EXTENSIONS = "{ts,tsx,mts,cts,js,jsx,mjs,cjs}";
const CODE_FILES = [`**/*.${EXTENSIONS}`];
const TEST_FILES = ["**/*.test.ts", "**/*.test.tsx"];
/** The one logging module of each app, the only app code that writes to the console. */
const LOGGING_MODULES = [
  "apps/server/src/log.ts",
  "apps/mobile/src/lib/log.ts",
];

export default defineConfig(
  { ignores: ["**/dist/", "**/coverage/"] },
  {
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  {
    files: CODE_FILES,
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      comments.recommended,
    ],
    plugins: { proximity: plugin },
    languageOptions: {
      parserOptions: {
        project: TSCONFIGS.map((tsconfig) => `./${tsconfig}`),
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
      "proximity/workspace-imports": [
        "error",
        { packageAllowed: ["zod"], packageTestAllowed: ["vitest"] },
      ],
    },
  },
  {
    files: [`packages/shared/**/*.${EXTENSIONS}`],
    rules: {
      "no-restricted-globals": [
        "error",
        {
          name: "Date",
          message: "packages/shared reads no clock: the time is handed to it.",
        },
        {
          name: "globalThis",
          message:
            "packages/shared reaches no global through globalThis: it reads no clock and uses no randomness.",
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
    files: TEST_FILES,
    rules: { "no-console": "off", "max-lines-per-function": "off" },
  },
  {
    files: [`scripts/**/*.${EXTENSIONS}`, ...LOGGING_MODULES],
    rules: { "no-console": "off" },
  },
);
