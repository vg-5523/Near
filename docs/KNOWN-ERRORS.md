# Known errors

Every failure already hit and fixed, so that none is diagnosed twice. **When anything fails, search this file for the error's text first.** (The practice is from the owner's Chromium project.)

When you hit a new failure, tell the lead at once, with its exact text, so that agents working beside you hear of it before your branch lands. Then add it under the heading it belongs to. If it is already here, add where you saw it.

A behaviour fix needs a confirmed cause. If nothing confirms the cause, add instrumentation and say so here. Do not guess a fix.

## Format

```markdown
### <the exact error text, or "Symptom: ..." when there was no message>
- **Where:** the command, tool or screen.
- **Cause:** what was actually wrong. Write "not confirmed" if you only stopped it happening.
- **Fix:** what to do.
```

## Tools and builds

### error TS2584: Cannot find name 'console'. Do you need to change your target library? Try changing the 'lib' compiler option to include 'dom'.
- **Where:** `npm run check`, type check, on a `console` call in `packages/shared/src/*.test.ts` and in `apps/server` or `apps/mobile` while they are empty shells.
- **Cause:** `console` is not part of the ES library. It comes from the DOM library or from `@types/node`, and `tsconfig.base.json` sets `"types": []` with no DOM. `packages/shared/tsconfig.json` has neither on purpose, so its source can use no platform.
- **Fix:** in a test file of `packages/shared`, nothing more: `packages/shared/tsconfig.test.json` adds Node's types for tests only. In an app, add the types that app runs with (`"types": ["node"]` for the server) to its own `tsconfig.json`. Never add them to `packages/shared/tsconfig.json`.

### error TS18003: No inputs were found in config file '.../packages/shared/tsconfig.test.json'. Specified 'include' paths were '["src/**/*.test.ts"]' and 'exclude' paths were '[]'.
- **Where:** `npm run check`, type check and lint ("Parsing error: Unable to parse the specified 'tsconfig' file"), with every test file of `packages/shared` removed.
- **Cause:** a tsconfig whose `include` matches no file is an error. The test tsconfig matched only test files.
- **Fix:** `packages/shared/tsconfig.test.json` also includes `src/index.ts`, so it always has an input and a missing test fails the test run alone. Do not remove that entry.

### error TS2345: Argument of type '{ files: string[]; rules: { "no-restricted-imports": (string | { patterns: object[]; })[]; }; }' is not assignable to parameter of type 'InfiniteArray<ConfigWithExtends>'.
- **Where:** `npm run check`, type check of `eslint.config.js`, which is type-checked as JavaScript (`checkJs` in the root `tsconfig.json`).
- **Cause:** a config object returned from a helper function has no contextual type, so `["error", { ... }]` is inferred as an array, not the `[severity, ...options]` tuple ESLint's types require.
- **Fix:** give the helper `@returns {import("eslint").Linter.Config}` in its JSDoc, or write the config object inline in the `defineConfig(...)` call, where it is typed by context.

### Unsafe assignment of an `any` value  @typescript-eslint/no-unsafe-assignment
- **Where:** `npm run check`, lint of a JavaScript file in the root program (`workspaces.js` and `lint/workspace-imports.js`), on `JSON.parse(...)` and on `context.options[0]` in a lint rule.
- **Cause:** both are typed `any`. A JSDoc `@type` naming a specific type on the assignment does not stop the rule: it sees an `any` assigned to a typed variable.
- **Fix:** annotate the variable `/** @type {unknown} */`, then narrow it with a check, or cast it with `/** @type {T} */ (value)` only where it has just been validated (a lint rule's options are validated against its `meta.schema`).

### Cannot find a process with the process identifier <id>.
- **Where:** `stopRecorded` in `scripts/lib/processes.ts` (used by `npm run dev:stop`), when `Stop-Process` was called on each process of a tree in turn. Its test also found one more descendant than the processes it had started.
- **Cause:** Windows gives a Node process started without a console of its own a `conhost.exe` child. It is a real descendant, so the walk accepts it, and it ends by itself as soon as its owner is stopped, before its own turn comes.
- **Fix:** a process that has already ended is reported as `exited`, not as a failure. A test of the stop counts on the processes it started being in the tree, never on the tree holding only those.

### error: failed to delete '<the worktree's path>': Directory not empty
- **Where:** `git worktree remove <path>` on Windows, by hand and while landing a branch. Git has already unregistered the worktree: `git worktree list` no longer shows it, and its folder is left partly deleted.
- **Cause, one:** a process still stands in the folder. The builder's own agent session was alive with the worktree as its working directory, and Windows does not delete a folder a process stands in. Confirmed: once the remaining files were removed, the empty folder alone still refused with `Device or resource busy`, and the only process naming that folder was that session.
- **Cause, two:** junctions left dangling. npm links each workspace into `node_modules/@proximity/` with a junction on Windows. Git deletes a folder's entries in name order, so `apps/` is gone before it reaches `node_modules/`, and the junctions to `apps/*` are left pointing at nothing, which Git for Windows cannot delete. Confirmed in a throwaway repository: a junction whose target sorts before `node_modules` fails the removal, one whose target sorts after it does not.
- **Fix:** read `git worktree list`. If the path is gone from it, the landing is complete: delete the branch with `git branch -d`, and remove what is left of the folder. A folder held by a session goes when that session ends. The land script removes the worktree's links itself (the links, never their targets) before `git worktree remove`. Delete a leftover folder with Node's `fs.rmSync`, which removes a junction without following it; never with PowerShell's `Remove-Item -Recurse`, which follows it. Never add `--force`.

### Symptom: `git worktree remove` deletes the files a junction inside the worktree points to, even outside the worktree.
- **Where:** Git for Windows, `git worktree remove` without `--force`, exit 0.
- **Cause:** it follows a junction as if it were a folder and deletes what is inside it. Confirmed in a throwaway repository: a file in a folder outside the worktree, reached through a junction in its `node_modules`, was deleted.
- **Fix:** the land script refuses to remove a worktree that holds a link to anything outside it, says the landing itself succeeded, and names the link. Before removing any worktree by hand, look for links in it with `findLinks` in `scripts/lib/worktree-links.ts`, which lists them without following any.

### Debug Failure. Expected <path> === <path>.
- **Where:** `hasOwnInputs` in `workspaces.js`, which the type check and the linter load, on a `tsconfig*.json` whose text is badly broken (`{ nope`).
- **Cause:** TypeScript's `parseConfigFileTextToJson` throws an internal assertion on some broken text instead of returning the error it returns for most.
- **Fix:** `hasOwnInputs` catches it and fails with "<path> cannot be parsed", keeping TypeScript's error as the cause. Read the cause, then fix the tsconfig's text.

### npm error code EUNKNOWNCONFIG / npm error Unknown cli flag: --forget
- **Where:** `npm run dev:stop --forget <name>`, written without the `--`.
- **Cause:** npm 12 reads a flag before `--` as its own setting and refuses one it does not know, before the script runs. Measured with a stand-in script: the script never started, and npm exited 1.
- **Fix:** write `npm run dev:stop -- --forget <name>`. `dev:stop` also refuses when npm's environment shows it took `--forget` as its own setting, for an npm that accepts unknown flags.

## Devices and networks
