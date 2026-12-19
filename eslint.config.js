/**
 * The linter configuration for every workspace: ESLint's recommended rules and
 * typescript-eslint's strict type-checked preset, plus the rules
 * `docs/CONVENTIONS.md` marks as checked.
 *
 * The main block matches `CODE_FILES`, every script extension, so a file of any
 * of them is linted with type information and fails loudly when no tsconfig in
 * `TSCONFIGS` includes it. Every other block adds to it or relaxes it for a
 * narrower set of those files: one workspace, the app's config files, tests,
 * scripts and the logging modules.
 *
 * Delegates: the workspace folders and tsconfig list, to `workspaces.js`; the
 * import layers, to `lint/workspace-imports.js`; the app's sizes, faces,
 * palettes and gallery imports, to `lint/style-tokens.js`, which chooses its
 * own files.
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
/** An app's own top-level CommonJS config files, such as its Metro config, which Expo documents in CommonJS. */
const COMMONJS_FILES = ["apps/*/*.cjs"];
/** A colour written as a string: a hex colour, or an rgb(), rgba(), hsl() or hsla() value. */
const COLOR_PATTERN =
  "/^\\s*(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\\s*$|(rgba?|hsla?)\\s*\\()/i";
const COLOR_MESSAGE =
  "A colour is written only in apps/mobile/src/theme/tokens.ts; use a token from there.";
/**
 * The `no-restricted-syntax` entries for the app. A second block setting
 * `no-restricted-syntax` for app files would replace these, not add to them:
 * add its entries here instead.
 */
const APP_RESTRICTED_SYNTAX = [
  { selector: `Literal[value=${COLOR_PATTERN}]`, message: COLOR_MESSAGE },
  {
    selector: `TemplateElement[value.raw=${COLOR_PATTERN}]`,
    message: COLOR_MESSAGE,
  },
];
/**
 * Array methods a phone's JavaScript engine may not have, though Node, the
 * browsers and the type programs do: a call type-checks, passes its tests and
 * stops the app on a phone. `toSorted` was seen to be missing in Expo Go 58 on
 * an iPhone; the other three came into the language with it and have not been
 * tried on one.
 */
const NOT_ON_PHONES = ["toSorted", "toReversed", "toSpliced", "with"].map(
  (property) => ({
    property,
    message: `A phone's JavaScript engine may have no array "${property}": copy the array and change the copy (docs/KNOWN-ERRORS.md, "undefined is not a function").`,
  }),
);
/** The one logging module of each app, the only app code that writes to the console. */
const LOGGING_MODULES = [
  "apps/server/src/log.ts",
  "apps/mobile/src/lib/log.ts",
];

export default defineConfig(
  {
    // What tools generate: build output, coverage, and Expo's and Metro's own
    // folders and type file. `docs/plans/` holds design records and mockups
    // kept for reference, copied in from outside the repository, not this
    // project's code. `.claude/worktrees/` holds worktrees of this same
    // repository that a tool makes inside the checkout, each with a gate of
    // its own.
    ignores: [
      "**/dist/",
      "**/coverage/",
      "**/.expo/",
      "**/.metro-cache/",
      "**/expo-env.d.ts",
      "docs/plans/",
      ".claude/worktrees/",
    ],
  },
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
      "proximity/style-tokens": "error",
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
        ...NOT_ON_PHONES,
      ],
    },
  },
  {
    files: [`apps/mobile/**/*.${EXTENSIONS}`],
    ignores: ["apps/mobile/src/theme/tokens.ts"],
    rules: {
      "no-restricted-syntax": ["error", ...APP_RESTRICTED_SYNTAX],
    },
  },
  {
    files: [`apps/mobile/**/*.${EXTENSIONS}`],
    rules: { "no-restricted-properties": ["error", ...NOT_ON_PHONES] },
  },
  {
    // The rooms feature's store, view and offer stay its own: every other
    // feature reaches the rooms through `start.rooms` (`featureRooms.ts`).
    files: [`apps/server/src/**/*.${EXTENSIONS}`],
    ignores: [
      "apps/server/src/rooms/**",
      "apps/server/src/handlers/rooms.ts",
      "apps/server/src/handlers/rooms.*.test.ts",
      "apps/server/src/testing/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "(^|/)rooms/",
              message:
                "Only the rooms feature imports from apps/server/src/rooms/; a feature uses the rooms it is handed as start.rooms.",
            },
          ],
        },
      ],
    },
  },
  {
    // A feature, and any domain module it uses, sends to members through
    // `rooms.sendToRoom` and `rooms.sendToMember`, which take member keys and
    // room ids, never a user id.
    files: [`apps/server/src/**/*.${EXTENSIONS}`],
    ignores: [
      "apps/server/src/rooms/**",
      "apps/server/src/handlers/rooms.ts",
      "apps/server/src/transport.ts",
      "apps/server/src/feature.ts",
      "apps/server/src/testing/**",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Identifier[name='sendToUser']",
          message:
            "Only the rooms feature calls sendToUser; a feature sends with rooms.sendToRoom or rooms.sendToMember.",
        },
      ],
    },
  },
  {
    // Node's CommonJS globals, declared as ESLint's documentation gives
    // ("Specifying Globals"), and `require`, which is how such a file imports.
    files: COMMONJS_FILES,
    languageOptions: {
      sourceType: "commonjs",
      globals: {
        __dirname: "readonly",
        module: "readonly",
        require: "readonly",
      },
    },
    rules: { "@typescript-eslint/no-require-imports": "off" },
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
