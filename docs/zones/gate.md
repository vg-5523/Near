# The gate and the workspaces

What decides whether a change may land: `npm run check`, and the configuration that tells the type check, the linter, the formatter and the test run which files are theirs.

## What it covers

Folders: the root manifests and configs, `workspaces.js`, `lint/`, `scripts/check.ts`, `scripts/typecheck.ts`, and each workspace's `package.json` and `tsconfig*.json`.

Not here: the land script, which runs the gate, is in `scripts/`. What the rules are, and which are checked, is in `docs/CONVENTIONS.md`.

## Invariants and contracts

- **Every code file is in a tsconfig the type check runs.** `workspaces.js` lists the root `tsconfig.json` and every `tsconfig*.json` directly in a workspace folder, and both the type check and the linter read that list. A file that no tsconfig includes fails the linter with a parse error, which is the intended signal. A new file outside a workspace's `src`, such as a config file or a script, is added to an `include`. Proof: none; it was planted when wired.
- **Only the lint rule stops a wrong import.** npm links every workspace and hoists every dependency to the root `node_modules`, so any package resolves from any workspace, declared or not. `proximity/workspace-imports` is what keeps an app from importing another app, and `packages/shared` from importing a platform. A library `packages/shared` may use is added to that rule's allow-list in `eslint.config.js`. Proof: none; it was planted when wired.
- **"No Node or DOM types" holds for one TypeScript program at a time.** One import of a package whose own types refer to Node's makes Node's globals type-check everywhere in that program. Vite's types do this. That is why the tests of `packages/shared` have their own tsconfig, and why its source tsconfig must never include a test file. Proof: none.
- **The linter skips, without a word, any file that no `files` pattern matches.** Every block in `eslint.config.js` uses the one `CODE_FILES` glob. A new script extension is added there or its files are never linted. Proof: none.
- **The linter's parse error is the only thing that catches a file outside every tsconfig.** The type check reads only what a tsconfig includes. An `ignores` entry in `eslint.config.js` therefore removes those files from the type check's backstop as well as from the linter. Proof: none.
- **`docs/plans/` is outside the format check and the lint.** It holds design records and mockups copied in for reference, not project code, so `.prettierignore` and `eslint.config.js`'s global `ignores` both skip it. The type check does not read it because the root `tsconfig.json`'s `include` names only `*.ts`, `*.js`, `lint`, `scripts` and `apps/sandbox/vite.config.ts` (and each workspace tsconfig covers only its own folder); the tests read only `vitest.config.ts`'s `include` (`**/*.test.ts`, `**/*.test.tsx`), so any `*.test.ts` or `*.test.tsx` file put under `docs/plans/` would still be picked up.
- **The gate does not read `.claude/worktrees/`.** That is where Claude Code makes worktrees inside the checkout, and each worktree runs its own gate, so `.gitignore`, `.prettierignore`, `eslint.config.js`'s global `ignores`, and `vitest.config.ts`'s `exclude` (extending `configDefaults.exclude`) all skip it. The type check does not read it because the root `tsconfig.json` and each workspace tsconfig name only their own inputs; the sandbox bundle builds from `apps/sandbox` alone; and the web bundle's Metro config watches only `node_modules` and the four workspace folders, not the repository root.
- **A nested ESLint config replaces the root one, outside the gate.** ESLint finds its config from each file's own folder, so an `eslint.config.*` inside a workspace, which Expo's template and `expo lint` create, takes over that workspace's linting. The gate's lint step names the root config, so inside the gate it cannot; a plain `npx eslint` still obeys a nested one. Lint through `npm run check:lint`, and never add a config to a workspace. Proof: none; it was planted when wired.
- **A second `no-restricted-syntax` block for the app's files would replace the colour rule,** because a later block's options replace an earlier block's for the same rule. The selectors live in one named list in `eslint.config.js`: add to that list.
- **`proximity/style-tokens` chooses its own files.** `eslint.config.js` turns it on for every code file; the rule itself judges only `apps/mobile`, leaves out test files, and leaves `apps/mobile/src/theme/` its numbers, faces and `PALETTES` while still refusing an import of the gallery there. A change to which files it judges is made in the rule and in its test, not in the config. It is a separate rule from the colour rule, so the colour rule's one exception, `tokens.ts`, is not widened by it: a measures file under `apps/mobile/src/theme/parts/` may hold a number and never a colour. Proof: `lint/style-tokens.test.ts`, and each kind of violation planted through `npm run check`.
- **A half, a double and a mirror each need a measure.** `size / 2`, `x * 2`, `scaleX: -1`, `opacity: 0.5`, `elevation` and `shadowOpacity` are refused by `proximity/style-tokens`; each takes a named measure in the part's file under `apps/mobile/src/theme/parts/`. `x + x` and `-token` pass. Proof: `lint/style-tokens.test.ts`.
- **A weight comes from a type role.** A number for `fontWeight`, and a string or a template for `fontWeight` or `fontFamily`, even one wrapping a token, are refused. Proof: `lint/style-tokens.test.ts`.
- **Passing `proximity/style-tokens` is not passing review.** It never judges a style held in a variable or a `useMemo`, one built by `StyleSheet.flatten` or `StyleSheet.compose`, an `Animated` interpolation's `outputRange`, or anything under `apps/mobile/src/theme/`. `docs/CONVENTIONS.md`, section 2, lists the rest it cannot see.
- **`lint/workspace-imports.js` and `lint/style-tokens.js` each hold a list of the ways a file names a module** (an import, a re-export, `import()`, `import("…")` in a type, `import x = require()`, `require()`). A change to one list is made to the other. (One shared module for both was left for later by the lead, 2026-11-15.)
- **Expo's dependency check reads only the app's manifest, and only for libraries the SDK's own list knows.** npm hoists everything, so a library that resolves is not one the app declares, and a library the list does not know passes unseen. `apps/mobile/src/dependencies.test.ts` fails a dependency that is in neither that list nor its own short allow-list. Whether Expo Go contains a library is still checked by a person.
- **The web bundle step deletes and rewrites `apps/mobile/dist` on every run,** so two gates in one worktree at the same time collide there.
- **A CommonJS config file is named `.cjs`,** because the app's manifest says its files are modules. It must be named in `apps/mobile/tsconfig.config.json` to be type-checked, and it is given `require`, `module` and `__dirname` and nothing else.
- **The app's tests live under `src/` and import only modules free of React Native, Expo and `.tsx`.** A test under `app/` would be compiled as app code and treated as a route.
- **The compiler's advice on a missing extension is wrong here.** For `from "./x"` it suggests `./x.js`. That passes the type check, which maps it to `x.ts`, and Node then fails to find it. Write `./x.ts`. The import rule refuses a relative specifier ending in `.js` whose file does not exist. Proof: `lint/workspace-imports.test.ts`.
- **`workspaces.js` refuses what it cannot read plainly:** a workspace entry that is not a folder directly under `apps/` or `packages/`, and a tsconfig that names no inputs, neither itself nor through a tsconfig it extends. A refusal there stops the type check and the linter both. Proof: `workspaces.test.ts`.
- **`packages/shared` is type-checked again inside every app that imports it,** under that app's compiler options. A stricter option in one app fails on shared's files. Proof: none.
- **The linter takes a file's types from the first tsconfig that includes it:** the root, then each workspace in the order of the root `package.json`, then file names in sorted order. Proof: none.
- **The gate refuses every argument.** npm appends extra arguments to the last command of a script, where the test runner would read them as a filter and run fewer tests. `scripts/check.ts` exists to stop that. Proof: none; it was planted when wired.
- **Vite does not put `.env` into `process.env`.** The sandbox's config reads `SANDBOX_PORT` from the process environment, so whatever starts the sandbox passes the port itself.

## What has gone wrong

- A test's expected values were computed from the constant under test, so the wrong constant passed. An expectation is a number worked out by hand, or it cannot fail.
- A test of a function that places a point checked only the distance read back. A mirrored or rotated direction passed. A round trip does not test direction.
- A list written twice, the tsconfigs in a script and again in the linter's config, lets a file be linted and never compiled. A list the gate depends on is read from one place.

## Reuse

- `workspaces.js` for the workspace folders, their package names and the tsconfig list. Do not write another list of them.
- `positionAt` in `packages/shared` for placing a test position at a distance and bearing.

## How to verify

`npm run check` in the worktree, read to the end: the test count is above zero and the tests that ran include the changed code's. A new check counts only after a planted violation was seen to fail through `npm run check` itself and to pass once removed.
