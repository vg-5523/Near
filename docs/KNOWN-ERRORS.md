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

### Unsafe call of an `any` typed value  @typescript-eslint/no-unsafe-call
- **Where:** `npm run check`, lint of `apps/sandbox/src/main.ts`, on `.addEventListener` called on each value of `Object.values(form)`, where `form` is an interface whose fields are `HTMLInputElement`s.
- **Cause:** an interface has no index signature, so `Object.values` takes its `{}` overload and returns `any[]`; every call on an element is then unsafe.
- **Fix:** list the values by name in an array (`[form.a, form.b]`), or type the object as a `Record<K, HTMLInputElement>`.

### Symptom: a `PointerEvent` dispatched from script lands at the wrong place on the sandbox's canvas
- **Where:** the Chromaphore browser, headless, with a device pixel ratio of 1.25, driving the sandbox page with `eval_js` and `canvas.dispatchEvent(new PointerEvent(...))`.
- **Cause:** for a dispatched event that browser reports `offsetX` as `clientX / 1.25` minus the canvas's left edge (and the same for y), so a point aimed at by `clientX = rect.left + x` arrives at about `0.8 × x − 0.2 × rect.left`. Measured by listening to dispatched events and comparing `clientX` with `offsetX`. Real input from the browser tools is not affected.
- **Fix:** measure the mapping first (dispatch one event and read its `offsetX`), and aim with the inverse; or drive the page with the browser's own pointer tools.

### Symptom: a Bash command starting with `python3 -` never finishes
- **Where:** the Bash tool on this Windows machine.
- **Cause:** `python3` is the Windows Store stub here, not Python; given `-` it waits on standard input that never closes, and the command runs until the tool's timeout.
- **Fix:** use `py -3 -I`, as the owner's global rules do.

### error: failed to delete '<the worktree's path>': Directory not empty
- **Where:** `git worktree remove <path>`, while landing a branch on Windows.
- **Cause:** the builder's own agent session was still alive with the worktree as its working directory, and Windows does not delete a folder a process stands in. Git had already unregistered the worktree by then: `git worktree list` no longer showed it, and the folder was left partly deleted. Confirmed: once the remaining files were removed, the empty folder alone still refused with `Device or resource busy`, and the only process naming that folder was that session.
- **Fix:** read `git worktree list`. If the path is gone from it, the landing is complete: delete the branch with `git branch -d`, and remove what is left of the folder. The empty folder itself goes when the session standing in it ends. Never add `--force`.

## Devices and networks
