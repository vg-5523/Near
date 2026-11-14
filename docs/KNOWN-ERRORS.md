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

### Symptom: two copies of React after adding Expo: `node_modules/react` 19.3.1 and `apps/mobile/node_modules/react` 19.3.0
- **Where:** `npm install expo@~58.0.25 -w @proximity/mobile`, then `npx expo install react react-dom react-native ...` in `apps/mobile`. Seen with `npm ls react` and by reading each copy's `package.json`.
- **Cause:** installing `expo` alone made npm hoist a `react` to satisfy `expo`'s peer range `*`, at the newest version. `expo install` then pinned the app to the SDK's exact `19.3.0`, which npm placed inside the app's own `node_modules`. Two Reacts break the app at run time.
- **Fix:** `npm dedupe` at the root, then confirm one copy each of `react`, `react-dom`, `react-native` and `scheduler` under `node_modules`, and none under `apps/mobile/node_modules`.
- **Also seen:** `npx expo install react-native-gesture-handler react-native-reanimated react-native-worklets` in `apps/mobile` left `node_modules/react-native-gesture-handler` 3.5.0 and `node_modules/react-native-worklets` 0.13.1 (hoisted earlier as peers of `expo-router`'s dependencies) beside the pinned 3.3.0 and 0.13.0 in `apps/mobile/node_modules`. `npm dedupe` left one copy of each at the pinned version. `npm ls` does not show this; read each copy's `package.json` at both places.

### error TS2345: Argument of type 'unknown' is not assignable to parameter of type 'PayloadOut<R>'.
- **Where:** `npm run check`, type check of `apps/server/src/feature.ts`, in a function generic over `R extends RequestDefinition` that called `request.payload.safeParse(raw)`.
- **Cause:** inside the generic, zod resolves `R["payload"]` to its constraint, `ZodType`, whose output is `unknown`; the deferred `PayloadOut<R>` does not match it.
- **Fix:** make the function generic over the schemas themselves (`RequestDefinition<Name, Payload, Data, Code>`), and check with the protocol's `checkPayload(schema, raw)`, which returns `SchemaOutput<S>`.

### error TS2345: Argument of type '(raw: unknown) => void' is not assignable to parameter of type 'FallbackToUntypedListener<N extends "connect" | "connect_error" | "disconnect" ? SocketReservedEvents[N] : ...>'.
- **Where:** `npm run check`, type check of `apps/mobile/src/lib/socketClient.ts`, on `socket.on(name, handler)` where `name` is a generic `N extends EventName`.
- **Cause:** socket.io-client's listener type is conditional on the event name; with a generic name it cannot be resolved.
- **Fix:** widen the name first: `const eventName: string = name;` then `socket.on(eventName, handler)`.

### error: failed to delete '<the worktree's path>': Directory not empty
- **Where:** `git worktree remove <path>`, while landing a branch on Windows.
- **Cause:** the builder's own agent session was still alive with the worktree as its working directory, and Windows does not delete a folder a process stands in. Git had already unregistered the worktree by then: `git worktree list` no longer showed it, and the folder was left partly deleted. Confirmed: once the remaining files were removed, the empty folder alone still refused with `Device or resource busy`, and the only process naming that folder was that session.
- **Fix:** read `git worktree list`. If the path is gone from it, the landing is complete: delete the branch with `git branch -d`, and remove what is left of the folder. The empty folder itself goes when the session standing in it ends. Never add `--force`.

## Devices and networks
