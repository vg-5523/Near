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
- **A nested ESLint config replaces the root one.** ESLint finds its config from each file's own folder, so an `eslint.config.*` inside a workspace, which Expo's template and `expo lint` create, would take over that workspace's linting while the gate still passed. No workspace has one. Proof: none.
- **The compiler's advice on a missing extension is wrong here.** For `from "./x"` it suggests `./x.js`. That passes the type check, which maps it to `x.ts`, and Node then fails to find it. Write `./x.ts`. Proof: none.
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
