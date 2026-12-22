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
- **Also seen:** lint of `lint/style-tokens.js`, 2026-11-14, on `Object.entries` over a union of the rule's listener objects: an interface or an object type with no index signature takes `Object.entries`'s `{}` overload, whose values are `any`. Fixed by typing the sets with a `Record` (`Listeners` in that file) before they are merged.

### Cannot find a process with the process identifier <id>.
- **Where:** `stopRecorded` in `scripts/lib/processes.ts` (used by `npm run dev:stop`), when `Stop-Process` was called on each process of a tree in turn. Its test also found one more descendant than the processes it had started.
- **Cause:** Windows gives a Node process started without a console of its own a `conhost.exe` child. It is a real descendant, so the walk accepts it, and it ends by itself as soon as its owner is stopped, before its own turn comes.
- **Fix:** a process that has already ended is reported as `exited`, not as a failure. A test of the stop counts on the processes it started being in the tree, never on the tree holding only those.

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

### Unsafe call of an `any` typed value  @typescript-eslint/no-unsafe-call
- **Where:** `npm run check`, lint of `apps/sandbox/src/main.ts`, on `.addEventListener` called on each value of `Object.values(form)`, where `form` is an interface whose fields are `HTMLInputElement`s.
- **Cause:** an interface has no index signature, so `Object.values` takes its `{}` overload and returns `any[]`; every call on an element is then unsafe.
- **Fix:** list the values by name in an array (`[form.a, form.b]`), or type the object as a `Record<K, HTMLInputElement>`.

### AssertionError: A fatal parsing error occurred: Parsing error: '>' expected.
- **Where:** `npx vitest run lint/style-tokens.test.ts`, 2026-11-14, on valid cases holding JSX whose `filename` ended in `.ts`.
- **Cause:** typescript-eslint takes the script kind from the file's extension (`getScriptKind` in `node_modules/@typescript-eslint/typescript-estree/dist/create-program/getScriptKind.js`): `.ts`, `.mts` and `.cts` are parsed as TypeScript without JSX, and `.tsx`, `.jsx`, `.js`, `.mjs` and `.cjs` with it, whatever `ecmaFeatures.jsx` says. That setting counts only for an extension it does not know. `RuleTester` parses by the case's `filename`.
- **Fix:** give a case that holds JSX a `.tsx` filename; a `.ts` case holds no JSX.

### FATAL ERROR: Ineffective mark-compacts near heap limit Allocation failed - JavaScript heap out of memory
- **Where:** `npx tsc -p tsconfig.json --noEmit` and the linter on `lint/`, 2026-11-15, after `lint/style-tokens.js` typed a function that merges lint listeners with ESLint's `Rule.RuleListener`: its parameter as `Rule.RuleListener[]`, `Object.entries` over each, and a `Rule.RuleListener` written by a computed key.
- **Cause:** partly confirmed. Typing the same function with a small `Record<string, (node: never) => void>` instead made the type check finish at once, with no other change. Which of the three uses holds the cost was not isolated. `Rule.RuleListener` has a listener for every node type plus an index signature, so each check against it is large.
- **Fix:** in a lint rule, type a listener set you build or merge yourself with a small `Record` of your own, and cast it to `Rule.RuleListener` once, where `create` returns it.

### Unsafe argument of type `any` assigned to a parameter of type `string`  @typescript-eslint/no-unsafe-argument
- **Where:** `npm run check`, lint of `apps/mobile/src/theme/tokens.test.ts`, on a value of `Object.entries(PALETTES.light)` passed to a function taking a `string`, 2026-11-14.
- **Cause:** the same as the entry above: `Palette` is an interface, with no index signature, so `Object.entries` takes its `{}` overload and its values are `any`.
- **Fix:** iterate an object typed as a `Record` (there, the test's own table of expected colours) and read the interface by its key.

### Symptom: a `PointerEvent` dispatched from script lands at the wrong place on the sandbox's canvas
- **Where:** the Chromaphore browser, headless, with a device pixel ratio of 1.25, driving the sandbox page with `eval_js` and `canvas.dispatchEvent(new PointerEvent(...))`.
- **Cause:** for a dispatched event that browser reports `offsetX` as `clientX / 1.25` minus the canvas's left edge (and the same for y), so a point aimed at by `clientX = rect.left + x` arrives at about `0.8 × x − 0.2 × rect.left`. Measured by listening to dispatched events and comparing `clientX` with `offsetX`. Real input from the browser tools is not affected.
- **Fix:** measure the mapping first (dispatch one event and read its `offsetX`), and aim with the inverse; or drive the page with the browser's own pointer tools.

### Symptom: a Bash command starting with `python3 -` never finishes
- **Where:** the Bash tool on this Windows machine.
- **Cause:** `python3` is the Windows Store stub here, not Python; given `-` it waits on standard input that never closes, and the command runs until the tool's timeout.
- **Fix:** use `py -3 -I`, as the owner's global rules do.
- **Also seen:** building the Lineage vectors, 2026-11-14: `py -3 -I - <<'EOF' ... EOF` with an empty heredoc, in a Bash command that went on to other steps, never finished and was moved to the background at the tool's timeout with no output; nothing after it ran. Cause not confirmed: the `py` launcher given `-` did not see the heredoc's end. Write the script with the Write tool and run it as a file (`py -3 -I <path>`), as the heredoc entry below says.

### Unnecessary conditional, value is always truthy  @typescript-eslint/no-unnecessary-condition
- **Where:** `npm run check`, lint of `apps/mobile/src/lib/positionKeeper.ts`, on `if (!isClosed)` after an `await`, in a function that had already returned when `isClosed` was true before the `await`.
- **Cause:** the compiler narrows a `let` across an `await` and does not see that another call (here `close`) can change it meanwhile; the rule trusts the narrowing. The check is needed.
- **Fix:** read the variable through a function (`const hasClosed = () => isClosed`), which is not narrowed, and say why beside it. Do not delete the check or disable the rule.
- **Also seen,** worded "Unnecessary conditional, comparison is always true, since `null === null` is true", in `apps/mobile/src/lib/positionDiagnostics.test.ts`, 2026-11-14: a `let` set to `null` and assigned inside a callback, then checked. The compiler does not see the callback's assignment. The fix there was to push into an array and take its first item.
- **Also seen,** worded "Unnecessary conditional, value is always falsy", in `apps/mobile/src/trials/useAudioTrial.ts`, 2026-11-15: a second `if (!live.isMounted)` after a later `await`, on a field of a mutable object that the screen's cleanup sets. The compiler narrows an object's field across an `await` too. Fixed the same way, through a function (`hasLeft(live)`).

### error TS2345: Argument of type '{ allowsRecording: false; }' is not assignable to parameter of type 'AudioMode'.
- **Where:** `npm run check`, the type check of `apps/mobile/tsconfig.web.json` only, on a call of `setAudioModeAsync` with some fields of the mode, in a file that the native tsconfig passes. 2026-11-15.
- **Cause:** `moduleSuffixes` reaches into `node_modules`. In the web program, `expo-audio`'s `build/index.d.ts` re-exports `./ExpoAudio`, which resolves to `ExpoAudio.web.d.ts`, whose `setAudioModeAsync` takes a whole `AudioMode`; the native `ExpoAudio.d.ts` takes `Partial<AudioMode>`. Any library that ships `.web.d.ts` files beside its own can differ this way between the two programs.
- **Fix:** write a call that both declarations accept: here, a whole `AudioMode` with every required field, at the library's documented default where nothing else is wanted.

### Symptom: `npx expo install <package>` also changes `apps/mobile/app.json`, adding the package to `plugins`
- **Where:** `npx expo install expo-audio` in `apps/mobile`, 2026-11-15; it printed `› Added config plugin: expo-audio`.
- **Cause:** the installer adds a package's config plugin to the app config when the package ships one (`app.plugin.js`) and is not on prebuild-config's automatic list (`node_modules/@expo/cli/build/src/install/applyPlugins.js`; `getAutoPlugins` in `node_modules/@expo/prebuild-config/build/plugins/withDefaultPlugins.js`). A config plugin changes only a build of the app's own; inside Expo Go it does nothing.
- **Fix:** `app.json` is a hub file. Unless the brief orders the plugin, put `app.json` back as it was before the install (a copy taken first, or `git diff` read and undone) and say so in the report. Run the install with `EXPO_OFFLINE=1 EXPO_NO_TELEMETRY=1`, as the gate's Expo commands are run, so the version comes from the SDK's own list in `node_modules/expo/bundledNativeModules.json`.
- **Also seen** in `apps/mobile/src/lib/roomPage.ts`, 2026-11-15: a constant typed `true` by a compile-time check (`[Missing] extends [never] ? true : never`) was read in a condition so that it counted as used. Here the rule is right: the value cannot be false. The fix was to drop the list the check guarded and compare the two objects' fields with `Object.entries`, which needs no list.
- **Also seen,** worded "Unnecessary conditional, comparison is always false, since `null !== null` is false", in `apps/mobile/src/gallery/scenes.test.ts`, 2026-11-15: `row.beforeJoin !== null` on a field typed `null`, a place in the room page's model for a mark a later task gives its form. The rule is right for today's type, and the check is wanted for the day the field widens. The fix was a function whose parameter is typed `null` and which returns `Boolean(field)` (`hasForm`): the rule does not flag it, and the day the field widens its call stops compiling, which is wanted there. `apps/mobile/src/components/RoomPage.tsx` places such parts through a generic `placed<P>(part, draw)`, whose `part === null` the rule does not flag.
- **Also seen,** worded "Unnecessary conditional, comparison is always true, since `"connectHere" === "connectHere"` is true", in `apps/mobile/src/components/StandingStrip.tsx`, 2026-11-15: a `switch` with one `case` over a union of one member (`StripAction`). The rule is right for today's type. The fix was a `Record<StripAction, …>` of what each member does, which still fails to compile when the union gains a member without an entry.

### Error: EPERM, Permission denied: 'C:\Users\leofo\AppData\Local\Temp\dev-test-<random>'
- **Where:** `npm run check`, test run, in `scripts/lib/dev.test.ts` > "real starts and stops of a stand-in service" > "proves by answers, naming it the weaker proof", at `rmSync(root, …)` in its `afterEach`, 2026-11-15, in a builder's worktree whose change touched nothing in `scripts/`. The test itself had passed its assertions and its `stopLeftovers`.
- **Cause:** not confirmed. The folder held the stand-in's log and process record; the recorded process (its id from `.dev/processes.json`) was no longer running a few minutes later, and the folder was then removed without an error. The likeliest reading is that Windows had not yet released a handle the stopped stand-in held on its log when the folder was removed.
- **Fix:** none made. The file passed when run alone straight after, and the gate passed on the next run. If it recurs, the cure belongs in the test's clean-up (a retry of the removal), and the folder it leaves is the run's own to remove once its recorded process is gone.

### 'never' is overridden by other types in this union type  @typescript-eslint/no-redundant-type-constituents
- **Where:** lint of `apps/mobile/src/lib/roomPage.ts` and `transcriptRows.ts`, 2026-11-15, on fields typed `SomePart | null` where `SomePart` was declared `never`, to leave a place in the room page's model for a part a later task gives its form.
- **Cause:** `never | null` is `null`; the rule refuses a union member that adds nothing. The check is right.
- **Fix:** type the place as `null` itself, with a doc comment saying what will stand there (`readonly piles: null;`). The task that gives the part its form widens the field to `PilesPart | null`.

### Symptom: a `\u` escape written with the Write or Edit tool lands in the file as the character itself
- **Where:** the Write tool, writing a TypeScript test whose strings held `"\u2028"`, `"\u202E"`, `"\u200F"` and others, and a Python script holding the same escapes inside raw strings. A NUL, a tab and a C0 control written the same way stayed escaped. The Edit tool did the same to this entry when it was first written. Seen again 2026-11-14 with the Edit tool on `apps/server/src/polls/pollRules.ts` and its test (U+00AD, U+200B to U+200D, U+2060, U+FEFF); the lint rule `no-irregular-whitespace` caught two of them in the source.
- **Cause:** confirmed by reading the written bytes with `od -c`: the tool turned some `\uXXXX` sequences into their characters (U+2028 arrived as the bytes `342 200 250`). A test row then held the invisible character itself, and a script's search string no longer matched the source it was meant to find.
- **Fix:** after writing anything that holds a `\u` escape, read the file's bytes back. To write one, have a script build the backslash with `chr(92)` and write the file itself; or search the file for characters above U+007E that should not be there.
- **Also seen** 2026-11-15, the Write tool on `apps/mobile/src/components/Composer.tsx`: `\u200b` in a template string arrived as U+200B, and lint failed with "Irregular whitespace not allowed  no-irregular-whitespace". The source now builds it with `String.fromCodePoint(0x200b)`, which no tool rewrites. The Edit tool then did the same to this line as it was added; a script put the escape back with `chr(92)`.

### Unexpected control character(s) in regular expression: \x00, \x1f  no-control-regex
- **Where:** `npm run check`, lint of `packages/shared/src/protocol/rooms.ts`, on the nickname pattern written with the ranges `\u0000-\u001F` and `\u007F-\u009F`.
- **Cause:** the rule refuses control characters in a pattern, which here are there on purpose: the pattern exists to refuse them. A property escape (`\p{Cc}`) passes the rule but may not be taken by a phone's engine.
- **Fix:** switch the rule off on that one line, with the reason.

### bash: -c: line N: unexpected EOF while looking for matching `''
- **Where:** the Bash tool, on one command that wrote a long TypeScript file through a quoted heredoc and then ran a second heredoc.
- **Also seen:** building the names feature, 2026-11-14, on one command that ran a `python - <<'EOF'` heredoc holding Python triple-quoted strings with backticks and `${...}` in them; nothing was applied. The same script written with the Write tool and run as a file applied every edit.
- **Also seen:** the Android position fix's review round, 2026-11-14: a `py -3 -I - <<'PYEOF'` heredoc of doc edits holding backticks and quotes; nothing was applied. Written with the Write tool and run as a file, it applied.
- **Cause:** not confirmed. The same text written with the Write tool and applied by a script file worked.
- **Also seen:** building phone mode, 2026-11-14, on a `python3 - <<'EOF'` heredoc whose strings held backticks and `${...}`; nothing was applied.
- **Also seen:** building the room width limit, 2026-11-15, twice: `python3 - <<'EOF'` and `python3 - <<'PYEOF'` heredocs of TypeScript edits whose strings held backticks and `${...}`; nothing was applied. Written with the Write tool and run as files, both applied.
- **Fix:** write a long file, or a script that edits one, with the Write tool, and run it as a file (`py -3 -I <path>`).

### Symptom: spec 007 case 4 and spec 005 case 2 fail once a room is no wider than 1 km
- **Where:** `npm run check`, `apps/server/src/handlers/rooms.sending.test.ts` (a room of 200) and `apps/server/src/handlers/polls.cases.test.ts` (a room of 180), building the room width limit, 2026-11-15.
- **Cause:** confirmed by running `formGroups` on the same layout: the scene's `roomAt` placed its users in one row 10 m apart, so 200 users stood 1,990 m end to end and came out as rooms of 90, 91 and 19; 180 came out as two rooms of 90.
- **Fix:** `row` in `apps/server/src/testing/roomScene.ts` turns 10 m north after every 50 places, so a room built with `roomAt` stays well inside the width limit at any size. A test that needs one room of many people builds it compact, never in one long line.

### Symptom: a file edited by a Python script shows as every line changed, and git warns `CRLF will be replaced by LF`
- **Where:** a Python script run from the Bash tool that read and wrote a source file with `open(p, 'w')`, 2026-11-14.
- **Cause:** confirmed by git's warning and the diff: Python's text mode on Windows writes each line feed as a carriage return and a line feed.
- **Fix:** open with `newline=''` (or in binary), or turn the endings back into line feeds before committing.
- **Also seen:** building the log's dropped count, 2026-11-14: a later script's search strings of several lines no longer matched the file, since the file's lines now ended in a carriage return.

### Error: Cannot find package '@proximity/shared/protocol' imported from .../apps/mobile/src/lib/messageLog.test.ts
- **Where:** `npx vitest run <file>` in `apps/mobile` of a worktree on which `npm run setup` had not been run, 2026-11-14. First npm says "The following package was not found and will be installed: vitest@5.1.0".
- **Cause:** confirmed: the worktree had no `node_modules`, so `npx` fetched a copy of vitest from the registry into its own cache and ran it, and that copy found none of the workspace's packages.
- **Fix:** run `npm run setup` on arrival in a worktree, before any `npx`; a message from npm that it "will be installed" means the worktree's own tools are missing.

### error TS1294: This syntax is not allowed when 'erasableSyntaxOnly' is enabled.
- **Where:** `tsc -p apps/server/tsconfig.json`, on a class constructor's parameter property (`constructor(readonly serverStartMs: number) {}`) in `apps/server/src/rooms/roomStore.ts`.
- **Cause:** the base tsconfig sets `erasableSyntaxOnly`, because Node loads the source by stripping types, and a parameter property emits code.
- **Fix:** declare the field in the class body and assign it in the constructor.

### Using the spread operator on a string can mishandle special characters, as can `.split("")`.  @typescript-eslint/no-misused-spread
- **Where:** `npm run check`, lint of `packages/shared/src/code-points.ts`, on `[...text].length`.
- **Cause:** the rule wants graphemes (`Intl.Segmenter`); the specs count code points, which is exactly what spreading a string yields.
- **Fix:** keep the spread and switch the rule off on that one line, with the reason.
- **Also seen:** lint of `scripts/lineage-vectors.ts` and `apps/mobile/src/lib/pile.test.ts`, on `[...lines].map(...)` over a string of one-letter codes. `Array.from(lines, (letter, index) => ...)` walks the string by code points exactly as the spread does; the rule simply does not inspect it. That is safe there only because the letters are ASCII by construction (the pile's table writes them from a fixed set), so code points and characters are one.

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
- **Also seen:** `npm run dev:start --phone`, 2026-11-14, as `Unknown cli flag: --phone`. Write `npm run dev:start -- --phone`; `dev:start` refuses the same way when npm took `--phone`, `--address`, `--emulator` or `--expo-go-apk`.
- **Fix:** write `npm run dev:stop -- --forget <name>`. `dev:stop` also refuses when npm's environment shows it took `--forget` as its own setting, for an npm that accepts unknown flags.

### Error: [vitest-pool]: Worker forks emitted error. Caused by: Error: Worker exited unexpectedly with exit code 3221226505 during started state while running test file …/apps/server/src/testing/harness.test.ts
- **Where:** `npm run check` and `vitest run`, on this machine (Windows 11, Node v24.15.0, libuv 1.51.0). The run then reports `Test Files 12 passed (13)` and fewer tests than it has (`Tests 140 passed (188)`, or 159). No assertion text appears: the worker prints nothing, Node's `--report-on-fatalerror` and `--report-uncaught-exception` write no report, and Windows Error Reporting records no event.
- **Rate, measured 2026-11-14:** the whole suite 2 of 60 runs and 5 of 120; `harness.test.ts` alone 10 of 200; every file but the real-server test 9 of 200. At `65ee997` 7 of 200 and at `47c43ed` 3 of 200, harness alone: it has been there since the first round of the server. The test running when it died differed from crash to crash (eleven different tests in 19 crashes, once after the last test ended).
- **Cause:** confirmed, and not in this project's code. `3221226505` is `0xC0000409`. Run under the Windows Kits debugger, a crashed worker showed `Subcode: 0x2 FAST_FAIL_STACK_COOKIE_CHECK_FAILURE` on its main thread, in a function called by `uv_tcp_connect`, called from Node's TCP `connect` binding, called from JavaScript in a TCP read callback. That is libuv bug #5106, also reported as libuv #5274 and #5394: on Windows its loopback fast-fail helper passes an `OSVERSIONINFOW` to `RtlGetVersion` without setting `dwOSVersionInfoSize`, and in Node 24.15.0's build the overflow lands on the frame's stack cookie. A loopback connect, which every test-client and `fetch` connection is, can end the process. The same exit code came from a script with none of this project's code (an HTTP server on 127.0.0.1 and one `fetch` with `AbortSignal.timeout`, 84 times per process): 1 of 40 processes.
- **Fix:** run on a Node whose bundled libuv has libuv PR #5107: Node 24.16.0 or later on the 24 line. Installing Node is system software and needs the owner's word. No change to the project's code fixes it, and the gate must not retry, skip or tolerate it. Until Node is moved, any `npm run check` here can fail this way; run it again and read that the failure is this one. With the foundation's tests it was a few runs in a hundred. With spec 002's cases, which open many more connections, it was about one run in three on 2026-11-14 (three of the seven runs whose output was kept). **Done 2026-11-14, with the owner's word, on the first owner's machine (on another machine, install a Node of 24.16 or later and the rest of this paragraph does not apply):** Node v24.22.3 (libuv 1.52.1) is in `C:\Users\leofo\tools\node24`, beside the system's 24.15.0, which is unchanged. Run the gate, the tests and the land script with that folder first on the path, in the Bash tool `PATH="/c/Users/leofo/tools/node24:$PATH" npm run check`: `node` is then 24.22.3 and npm is still the system's. Eight runs in a row of the whole suite, 922 tests each, passed that way with no crash. A run without the prefix is on 24.15.0 and can still die this way.
- **Also seen:** a builder's worktree on 2026-11-14, with the room welcome's cases added: three runs of `npm run check` in a row died this way, in `scripts/lib/dev.test.ts`, `rooms.throughout.test.ts` and `rooms.changing.test.ts`; the fourth run passed. Building the names feature the same day, it ended one of three gate runs, in `apps/server/src/handlers/rooms.names.test.ts`. On 2026-11-15, a builder's gate run on the system's 24.15.0 lost two workers this way, in `apps/server/src/handlers/polls.cases.test.ts` and `rooms.messages.test.ts` (`Test Files 122 passed (124)`, `Tests 2243 passed (2261)`); the same commit passed whole with `C:\Users\leofo\tools\node24` first on the path.
- **How to see it again:** run the tests under `C:\Program Files (x86)\Windows Kits\10\Debuggers\x64\cdb.exe -o -G -cf <commands>` with the commands `sxe -c2 ".exr -1; kn 60; .kill; q" c0000409`, `sxn ibp`, `sxn epr`, `sxn cpr`, `sxn ld`, `sxn ud`, `sxn ct`, `sxn et` and `g`, looping until one run is caught (it took 21 runs). `-o` follows the forked workers; without `-g` the commands run at the initial breakpoint. Point `.sympath` at `C:\Program Files\nodejs` so nothing is downloaded: `node.exe`'s exported names are enough to read the stack, though a name past the export table is only the nearest export.

### Error: apps/mobile/tsconfig.web.json has no include or files of its own, so the type check would not know what it checks.
- **Where:** `npm run check`, on loading `workspaces.js`, before any step ran, after `main` brought in the app's web variant of its tsconfig.
- **Cause:** `workspaces.js` asked every workspace tsconfig to name its inputs itself. `apps/mobile/tsconfig.web.json` is a project variant: it extends `./tsconfig.json` and inherits its `include`, which TypeScript honours, so the rule was narrower than TypeScript.
- **Fix:** a tsconfig now passes when it names an `include` or `files` itself or inherits one through a relative `extends` chain; one whose whole chain names none (a shared base, or TypeScript's default of every file) is still refused, with "names no include or files, of its own or through a tsconfig it extends".

### npm error EPERM: operation not permitted, unlink '...\node_modules\@rolldown\binding-win32-x64-msvc\rolldown-binding.win32-x64-msvc.node'
- **Where:** `npm run setup` (its `npm ci` step) in a worktree, after merging a branch that changed the lockfile. It ends with `setup: step "install" failed`, and `npm run check` then fails with `Cannot find package 'typescript'`, because `node_modules` is left half-deleted.
- **Cause:** a server was still running from that worktree's `node_modules` and held a native file open, which Windows will not delete. Confirmed: the process was a Vite server the lead had started by hand, which the tools' records did not know, so setup could not refuse.
- **Fix:** stop that server by the id it was started under, then run `npm run setup` again; it reinstalls cleanly. Start every dev server through `npm run dev:start`, never by hand: setup refuses while a recorded process is alive, which is what prevents the half-deleted install.

### Symptom: `npm run dev:start` prints `slot <n>` and exits 127, with no other line and no service started
- **Where:** the Bash tool (Git Bash) on this Windows machine, `npm run dev:start > <file> 2>&1` in a builder's worktree, 2026-11-14. `.dev/` held no process record afterwards, and nothing answered on the slot's server port.
- **Cause:** not confirmed. What was seen: the same command from the PowerShell tool, a moment later in the same worktree, started both services and proved them (`whoami`, `header`); and the lead ran `npm run dev:start 2>&1 | tail` from its own session's Bash tool in that worktree the same day, which started both and exited 0. So one session's Bash failed where another's did not, and why is not known. `powershell.exe` is on Git Bash's `PATH` there.
- **Fix:** run it again from PowerShell. Read the exit code: a start that printed only the slot started nothing.

### Error: operation has timed out ❯ Timeout._onTimeout node_modules/socket.io-client/build/esm-debug/socket.js:300:28
- **Where:** `npm run check`, in `apps/server/src/handlers/rooms.sending.test.ts`, spec 007 case 4 (a room of 200), 2026-11-14, as first written: all 200 members' `message:send` requests sent at once with `Promise.all`. The same file passed run alone with `vitest run`, the case taking about 1.6 s.
- **Cause:** not confirmed. What was seen: a test client's request waits `TEST_WAIT_MS` (2 s, `apps/server/src/testing/testClient.ts`) for its reply, and with 200 requests in flight each is answered only after the server has sent 200 deliveries, 40,000 events in all, while the gate runs its other test files beside it. The failing request was not named.
- **Fix:** the case sends the 200 messages one after another, each awaited, at one instant of the scene's clock (the test asserts the clock did not move), which is what "in the same second" means on a test clock. It then passed in the gate in about 6.6 s. A case that needs many requests in flight at once on the real server should expect this wait.

### AssertionError: expected null to be 10000 // Object.is equality
- **Where:** `apps/mobile/src/lib/positionDiagnostics.test.ts`, the test that an attempt is marked when the app stops waiting, under `npm run check`, 2026-11-14.
- **Cause:** confirmed by the test. A call written `record.watch(choose())` runs `choose()` before `watch` notes where it starts, so whatever `choose()` does synchronously falls before the mark. In the app it happened to work only because the position choice awaits the permission before it reads the device.
- **Fix:** hand the function in, `watchChoice(() => choose())`, so the mark is taken before anything runs.

### AssertionError: expected [ 'the server log holds "a"' ] to deeply equal []
- **Where:** `endOfCaseProblems` in a spec 005 case whose poll answers were "a" and "b", on a merge, 2026-11-14.
- **Cause:** the privacy scan looks for every text a case handed it as a whole word in every string of the server's log, its messages included. The polls feature logs "polls carried into a merged room", which holds the word "a". Nothing private was logged.
- **Fix:** give a case's texts words no log message holds ("sun", "rain"), never one-letter or common words.

### Symptom: a rooms test that compares every event a client received fails with an extra `event:poll:changed`
- **Where:** `apps/server/src/handlers/rooms.race.test.ts`, "is refused WRONG_ROOM after the room state that moved them", once the polls feature was on the handler index, 2026-11-14.
- **Cause:** the test's reader left out a list of names and kept everything else, so a feature that sends a newcomer its state right behind their room state added a line. `docs/zones/rooms.md` ("Building features side by side") warns of this shape.
- **Fix:** read only the names the case is about (that file's `ROOMS_MESSAGES`). Expect the same in any other test that keeps everything but a list.

### Error: elapse(2000) would leave the scene on a tick of 5000 ms.
- **Where:** a spec 005 case calling `scene.elapse(countDelayMs)` more than once, with `count_delay` at 2 s, 2026-11-14.
- **Cause:** the scene sits 1 s past a tick; two 2 s elapses land on the next one, which the scene refuses. A delay that ends exactly as an `advance` ends also runs inside it, so a case cannot see the count not yet told.
- **Fix:** the cases run `count_delay` at 2.5 s (`CASE_POLLS` in `apps/server/src/testing/pollCases.ts`), which keeps the scene 1 s or 3.5 s past a tick.

### Error: Test timed out in 5000ms.
- **Where:** `npm run check`, test step, on `scripts/lib/processes.test.ts > queryCreationTimes > reads this process's creation time the same twice, near its start`, three times in three worktrees' gates by 2026-11-15, none of whose branches had changed the file; the slowest took 6270 ms. It passed when run alone.
- **Cause:** confirmed by timing it. The test starts PowerShell twice (each `queryCreationTimes` runs `Get-CimInstance Win32_Process` in a new `powershell.exe`), and a start's time grows with the machine's load, most of all for the first start in a test run, while every test file is starting. Measured on 2026-11-15: the file alone, 3080 ms on a cold first run, then 970 and 852 ms; four copies of the file at once, 1036 to 1085 ms; one whole `vitest run`, 2555 ms; two whole `vitest run`s at once, 7275 and 7322 ms. Vitest's default limit per test is 5000 ms, so two gates on the machine at once are enough. The file's other tests that start PowerShell slowed too (the next one took 2006 ms), though less, being later.
- **Fix:** every test in `scripts/lib/processes.test.ts` that starts PowerShell passes `POWERSHELL_TEST_TIMEOUT_MS` (30 s) as its time limit, and a new test there that starts PowerShell takes the same limit (the lead's brief, 2026-11-15). 30 s is four times the slowest of these tests measured under load, and leaves about 6 s for each of the five or more PowerShell starts in the file's heaviest test. Prettier lays out a test given a named limit over several lines; it keeps the one-line `it("…", () => {` form only for a number literal.
- **Also seen as:** `FAIL scripts/lib/processes.test.ts > queryCreationTimes > reads this process's creation time the same twice, near its start: Error: Test timed out in 5000ms.`, on 2026-11-14, on a branch that did not touch `scripts/lib/processes.ts`, recorded then with its cause not confirmed.
- **Also seen as:** `FAIL scripts/lib/setup.test.ts > liveRecords > finds a recorded process that is running, here this test's own`, at 5,725 ms in one whole run of the gate on 2026-12-19. The same test took about 950 ms in each of three runs alone.
- **Also seen as:** the same `setup.test.ts` test together with `FAIL scripts/lib/slots.test.ts > claimSlot > refuses when every slot is taken`, on 2026-12-19, in the first gate after `npm run setup` had reinstalled the worktree. Run by themselves straight after, they took 1,006 and 665 ms and passed.
- **Also seen as:** the same two on 2026-12-22, with two gates at once, and the `setup.test.ts` one again in a gate alone, at 5,638 ms, where the `queryCreationTimes` test, which starts PowerShell as often, took 5,179 ms and passed under its 30 s. Both now have a limit of 30 s of their own.
- **Also seen:** 2026-11-15, once in three runs of the gate in the room polls fixes worktree, on a branch that did not touch `scripts/`; the runs before and after passed unchanged.

### Symptom: a heredoc to `python` from the Bash tool never returns
- **Where:** the Bash tool on this machine, `python - <<'EOF' ... EOF` to edit a file, 2026-11-14; the command sat until the tool's 120 s limit and was stopped.
- **Cause:** not confirmed. `python` on this machine is likely the Windows Store's stand-in, which waits instead of running the script.
- **Fix:** edit a file with the Edit or Write tool; for a script, use `py -3 -I` with a file, never bare `python`.
- **Also seen:** 2026-11-15, `python3 - <<'EOF'` from the Bash tool: Python started its interactive prompt instead, failed with "OSError: [WinError 123]" from `_pyrepl`, and sat until the tool moved it to the background, where it was stopped.
- **Also seen:** 2026-11-15, a stray `python - 2>/dev/null;` with no heredoc at the head of a Bash command: it waited on standard input until the tool moved the command to the background, and was stopped by the task's own id. `py -3 -I -c "…"` answered at once.

### Symptom: every test that fetches a file from the web folder takes about 4 s, all of it in the harness's `close()`
- **Where:** `apps/server/src/webFiles.test.ts`, 2026-11-15: 56 s for the file, 4.0 s for each test whose answer was a file or the page, a few ms for each 404, HEAD and `/whoami`. Timed inside the test: the request 8 ms, `harness.close()` 4,016 ms.
- **Cause:** confirmed for the test: Node's HTTP client keeps its connection alive by default, and the server's close waited for it. Sending each request on a connection of its own (`agent: false`) made the file run in 0.58 s. Not confirmed: why only a streamed answer holds the close. On a plain Node server with `webFilesIn`, `close()` after one kept-alive request took 4,005 ms for a file and for the page, both streamed with `createReadStream(...).pipe(response)`, and 0 ms for a 404 written with `response.end(text)`.
- **Fix:** a test that fetches from the web folder sends with `agent: false`. The hosted server never closes itself (it is stopped), so nothing in the app was changed.

### TypeError: Cannot read properties of undefined (reading 'code')
- **Where:** `npx vitest run apps/server/src/webFiles.test.ts`, 2026-11-15, as "Unhandled Errors", once for each file served, after the web folder's files were sent with `pipeline` and its callback checked `error !== null` before reading `error.code`.
- **Cause:** confirmed by the fix: `pipeline` from `node:stream` calls back with `undefined` on success, though Node's types give the parameter as `NodeJS.ErrnoException | null`.
- **Fix:** take the callback's parameter as `unknown` and narrow it with `instanceof Error` (`isReadFailure` in `apps/server/src/webFiles.ts`), which covers both.

### Runtime.evaluate got no answer within 40 s
- **Where:** the Chromaphore browser's `eval_js`, 2026-11-15, on an expression that awaited a loop over the gallery's 35 scenes, about two seconds each.
- **Cause:** the tool gives up on an evaluation after 40 s. The page went on running it.
- **Fix:** start long work in the page without awaiting it, keep its result on `window` (`window.__result`), and read that with a later `eval_js`.

### Symptom: a full-page screenshot of the gallery stops at the bottom of the view
- **Where:** the Chromaphore browser's `screenshot` with `full_page`, on `/gallery?scene=…`, 2026-11-15.
- **Cause:** the app's screens scroll inside their own scroll view, so the document itself is only as tall as the view.
- **Fix:** scroll the part into view first (`document.querySelector('[data-testid="gallery-phone"]').scrollIntoView()`) and take a picture of the view.

### Symptom: the Chromaphore browser opens with a view too short for a gallery frame
- **Where:** `browser_open` with no `seed`, 2026-11-15: the view was 1280 x 585, and a scene's 915-high frame could not be pictured whole.
- **Cause:** each launch's fingerprint, the window's size among it, comes from its seed, which is random when none is given.
- **Fix:** open again with a seed whose view is tall enough; seed 1072721960 gave 1920 x 993.

### Symptom: a gallery scene shown in an iframe of a local page, cropped at the phone's place read in the gallery's own tab, stands some pixels up and to the left of it
- **Where:** the Chromaphore browser, 2026-11-15: a `file:///` page holding `/gallery?scene=…` in an iframe 1920 wide and 1700 high, cropped at the phone's place read in a 1920 x 993 tab, to set it beside the mockup's frame for a picture. It stood about 18 up and 6 left.
- **Cause:** not confirmed. The page inside the iframe is on another origin, so the outer page cannot read where the phone stands in it.
- **Fix:** take each picture in its own tab: pin the frame to the view's top left with `eval_js` (`position: fixed; left: 0; top: 0; z-index: 99999` on `[data-testid="gallery-phone"]` in the gallery, on `.e-root` in the mockup's `one.html`), take the view with `screenshot`, then set the saved pictures side by side as background images of a local page and take that. At a pixel ratio of 1 the pictures are 1:1 with the layout.

## Devices and networks

### Symptom: on the web build with the browser's own position, the position stays too rough until the page is reloaded
- **Where:** suspected from reading, not run, 2026-11-14. `node_modules/expo-location/build/ExpoLocation.web.js:119-123`.
- **Cause:** the options confirmed on 2026-11-15; what a phone's browser then does with them not seen. The library's web module asks the browser with `maximumAge: Infinity`, and `enableHighAccuracy` only above Balanced, and the app asked at Balanced with no `maximumAge`. Wrapping `navigator.geolocation.getCurrentPosition` from the page in a worktree's web build recorded `{ maximumAge: Infinity, enableHighAccuracy: false, accuracy: 3, mayShowUserSettingsDialog: false }` at a report. A browser may then hand back its first reading at every later ask, so a rough first reading is set aside again at every report, and a person who walks never moves; and it is never asked for gps.
- **Fix:** in a browser the app asks for High and passes `maximumAge` and the browser's own `timeout`, each the report interval less five seconds, 25 s (`browserFixRequest` in `apps/mobile/src/lib/deviceReading.ts`; the lead's choice of the 25 s, 2026-11-15, over a first 2 s that would have thrown away every fix slower than the app's 10 s wait). The same wrapping, in a hosted build, then recorded `{ maximumAge: 25000, enableHighAccuracy: true, accuracy: 4, mayShowUserSettingsDialog: false, timeout: 25000 }`. Not run on a phone's browser.

### Symptom: a web user lost their room while the emulator's person was being tried with rough readings
- **Where:** the rough-positions trial on `emulator-5556`, 2026-11-14, about 22:32 to 22:35. Web user `rough-charlie` at the address's made-up position 48.8585, 2.2946; the emulator's person with a saved made-up position 48.8584, 2.2945 and a made-up figure of 30 m, about 13 m apart, in a room of 2 from 22:31.
- **Cause:** confirmed from the logs for what was reported; the moment the room ended is reasoned, not logged. The saved position was cleared just before 22:32:15. At 22:32:15.658 the interval's report asked the device; Android's gps provider received one location at 22:32:19.795 (`dumpsys location`), and the app chose it at 22:32:19.985 ("position chosen", source `device`, accuracy 5 m, 125 ms old, in logcat) and reported it. That provider's last location is 48.860598, 2.337600, the `geo fix` of the 21:56 trial: the `geo fix 2.2946 48.8585` meant to stand in for the made-up position was sent a few seconds after the reading and never taken up, since no gps request followed. That position is about 3.2 km from the web user, so the web user was alone, and by spec 002 loses the room one hold (60 s) and a tick later, about 22:33:25. After 22:33:09 every choice was `unavailable` or `needsPrecise` and nothing was sent. The web user's page said "You are not in a room" at about 22:35. The server's log at info level records no room changes, so the time the room ended is not in it.
- **Fix:** none needed in the app. On an emulator, send `geo fix` before clearing a made-up position, and check `dumpsys location` for the gps provider's last location before reading a result.

### cat: C:/Program: No such file or directory
- **Where:** `adb -s emulator-5556 shell cat /sdcard/ui.xml` from the Bash tool, 2026-11-14, reading a `uiautomator dump`.
- **Cause:** confirmed. Git Bash rewrites an argument that starts with `/` into a Windows path before `adb.exe` sees it, so the device was asked for `C:/Program Files/Git/sdcard/ui.xml`.
- **Fix:** `export MSYS_NO_PATHCONV=1` before any `adb shell` command that names a path on the device.
- **Also seen as:** `UI hierchary dumped to: /Files/Git/sdcard/ui.xml` from `adb -s emulator-5556 shell uiautomator dump /sdcard/ui.xml`, 2026-11-15, and nothing found by the `cat` after it.
- **Also seen as:** `adb: error: failed to stat remote object 'C:/Program Files/Git/sdcard/<name>.png': No such file or directory` from `adb -s emulator-5556 pull /sdcard/<name>.png <local>`, and `rm: C:/Program: No such file or directory` from `adb shell rm /sdcard/<name>` with the paths as separate arguments, 2026-11-15. A path inside one quoted device command (`adb shell 'rm /sdcard/a /sdcard/b'`) is not rewritten.

### Symptom: a deep link to the gallery opens a board other than the one named
- **Where:** `adb -s emulator-5556 shell "am start -a android.intent.action.VIEW -d 'exp://127.0.0.1:<8100 + slot>/--/gallery?scene=moved-typing\&frame=device' host.exp.exponent"` from the Bash tool, 2026-11-15: Expo Go showed the gallery's polls key board.
- **Cause:** confirmed by sending it again without the backslash: the `\&` reached the device inside single quotes, so the address held a backslash and the scene's name was not one the gallery knows. The board shown was what Expo Go had open before.
- **Also seen** on `emulator-5554`, 2026-11-15, with `?scene=name-open\&frame=device`: the gallery showed its list, the scene's name having arrived as `name-open\`.
- **Also seen** on `emulator-5554`, 2026-11-15, as `ERROR  The action 'NAVIGATE' with payload {"pop":true,"name":"__root",…} was not handled by any navigator. Do you have a route named '__root'?` in the app's log, with the plain `&`: the link was sent about 36 s after `npm run dev:start -- --emulator` reopened Expo Go, just after the log's "Android Bundled … (1 module)", and the chat screen stayed. Cause not confirmed; sending the same link again a minute later opened the scene.
- **Fix:** write `&` bare inside the device command's single quotes; the host's double quotes leave it alone. The router takes each such address as new values for the one `gallery` route already open, not as a page on top of it: back from the scene goes to the screen under the gallery.

### Symptom: text typed with `adb shell input text` lands in the wrong field, or loses a character
- **Where:** the debug screen's position fields in Expo Go on `emulator-5556`, 2026-11-14. "800" meant for the made-up accuracy field went into Longitude; "30" typed after three deletes arrived as "0".
- **Cause:** confirmed for the first, not for the second. The keyboard opened by the first tap pushed the fields up the screen, so the next tap, at coordinates read before, hit the field above. The lost character came straight after a run of key events; not confirmed why.
- **Fix:** one field at a time: tap, type, read the screen again with `uiautomator dump`, and close the keyboard (`input keyevent 4`, only while `dumpsys input_method` says `mInputShown=true`, or it navigates back) before reading the next field's place. Read each field's value back before saving.

### Symptom: `npm run dev:start` served the slot's app and server to the whole network, while the app's log said `Waiting on http://localhost:8101`
- **Where:** `npm run dev:start` in a builder's worktree, slot 1, 2026-11-14, before phone mode was added. The recorded ids listened on `::` (the app's dev server) and `0.0.0.0` (the server), and `/whoami` answered at `http://192.168.1.87:3101` from this machine.
- **Cause:** confirmed by reading `@expo/cli` 58.1.20 and by the listening sockets: Expo's dev server binds every interface unless it is given `--localhost`, and `EXPO_OFFLINE` does not change that; the server listened on `0.0.0.0` in its code. The log line names `localhost` whatever the binding.
- **Fix:** `dev:start` gives Expo `--localhost` and the server `SERVER_HOST=127.0.0.1`, and fails a start whose service answers at a network address. `npm run dev:start -- --phone` is the way to serve phones. A checkout started before this fix still serves the network until it is stopped and started again.

### Symptom: `ANDROID_HOME is not set in this program's environment`, though Android Studio is installed and the variable is set
- **Where:** `npm run dev:start -- --emulator <serial>` from an agent session that started before the owner set `ANDROID_HOME`, 2026-11-14.
- **Cause:** a program keeps the environment it started with; the variable was set for the user later. The message names the SDK it found at `%LOCALAPPDATA%\Android\Sdk` and does not use it.
- **Fix:** open a new terminal or session, or give it for the one command (Bash: `ANDROID_HOME='C:\Users\leofo\AppData\Local\Android\Sdk' npm run dev:start -- --emulator <serial>`).

### Uncaught Error: java.io.IOException: Failed to download remote update
- **Where:** Expo Go 58.0.5 on an Android emulator (`emulator-5554`, Android 37), opened at `exp://10.0.2.2:8101`, 2026-11-14. Expo Go showed a spinner, then "Something went wrong" after 60 s; the dev server's log showed no bundle request.
- **Cause:** confirmed by changing only the address. Expo Go's connection to `10.0.2.2:8101` stayed in `SYN_SENT` (`adb shell netstat -tn`), while `nc 10.0.2.2 8101` from `adb shell` was answered at once: an app's traffic goes over the emulator's Wi-Fi network with its own routing table, and the shell's test does not. With `adb -s <serial> reverse tcp:8101 tcp:8101` (and the server's port) and `exp://127.0.0.1:8101`, the bundle was requested and built in 2 s and the app connected. Why the Wi-Fi path does not reach the host is not known.
- **Fix:** `npm run dev:start -- --emulator <serial>` reverses the slot's two ports on that emulator and opens `127.0.0.1`. After a failed open, force-stop Expo Go on that emulator (`adb -s <serial> shell am force-stop host.exp.exponent`, which clears nothing) before opening again, or the old error screen stays on top.

### app: asked for this machine only, but pid <id> also answers at http://<address>:<port>, an address other machines can reach (it may have been started for phones)
- **Where:** the first `npm run dev:start` in a checkout whose services were started by the dev tools from before phone mode, which listened on every interface; seen in tests, and expected in the main checkout after phone mode lands.
- **Cause:** confirmed by reading: the running services are kept only if they serve this machine only, and the old tools started the app's dev server without `--localhost` and the server on `0.0.0.0`.
- **Fix:** `npm run dev:stop` in that checkout, then `npm run dev:start`.

### Symptom: after `npm run dev:start -- --emulator <serial>`, the emulator shows the app from an earlier run, "No connection to the server. The app keeps trying."
- **Where:** `emulator-5554`, 2026-11-14, opening the app again after a `dev:stop` and a new start. The dev server's log showed no bundle request after the start; the app's log showed the same process since the earlier run, its connection "offline".
- **Cause:** confirmed: Expo Go brings an open copy of a project forward when asked to open the same address, with the code it last loaded. After a force-stop, a VIEW sent at once is lost while Expo Go starts cold (the emulator showed Expo Go's home); with `am start -W` before the VIEW, the bundle was requested and built.
- **Fix:** the emulator command force-stops Expo Go on that emulator (no data cleared), starts its home with `am start -W`, then opens the app. Seen working the same day.
- **Also seen:** the app's connection stayed "offline" after its server came back, while its banner said "The app keeps trying". That is the app's, not the tools'; not diagnosed.

### Symptom: on a real phone the app loads, then says "No connection to the server. The app keeps trying." and never connects
- **Where:** an iPhone in Expo Go, on the main checkout's app at `exp://192.168.1.87:8100`, 2026-11-15 just after midnight, the first try on a real phone. The app's log (`.dev/logs/app.log`, "iOS Bundled") showed its position read, then "no reply in time" for every report and "whoami fetch failed: Fetch request has been canceled".
- **Cause:** confirmed by the lead with `netstat -ano`: the app listened on `0.0.0.0:8100`, started in phone mode, while the server listened on `127.0.0.1:3100` only, started for this machine by a landing an hour earlier. The phone loaded the app from the network and could not reach the server. `npm run dev:start -- --phone` keeps a service it finds running and checks it at the phone's address; the server failed that check, so the command ended with an error and printed no QR code, but the app it had started stayed up.
- **Fix:** `npm run dev:stop -- server`, then `npm run dev:start -- --phone --address <ip>` with the address the phone already uses (the app's manifest names it: `hostUri`). The phone's app logged "offline" to "connected" two seconds later, with no reload. Two addresses on one machine (here Ethernet and Wi-Fi) make phone mode ask for `--address`. While phones are tried on the main checkout, a landing restarts its services with the same `--phone --address`, or it cuts the phones off again.

### services.cpp:89 failed to connect to socket 'tcp:8101': cannot connect to 127.0.0.1:8101: No connection could be made because the target machine actively refused it. (10061)
- **Where:** the adb server's own log, `C:\Users\leofo\AppData\Local\Temp\adb.log`, one line every 2 seconds, with the same for the slot's server port (`tcp:3101`), from the moment a slot's services stopped while its app was open on an emulator. Meanwhile every `adb` command, `adb devices` included, hangs with no output. Seen on 2026-11-14 at 16:54 and again later the same day, the second time on adb server 33772.
- **Also seen as:** `adb devices` that prints nothing and does not end, and `host:version` sent to port 5037 getting no reply within 10 s, at about 17:38 and 17:39:50 on 2026-11-14 from another builder's worktree, on server 33772; the server before it, 28524, hung the same way at about 16:54 (`docs/ANDROID-SETUP.md`).
- **Cause:** confirmed by the lead on 2026-11-14. `dev:start -- --emulator` had set `adb reverse` rules for the slot's two ports on the emulators, and Expo Go kept retrying its dev server and its socket through them after the ports closed. The adb server connects to the host's port on its main thread, a refused connection on Windows takes about 2 seconds, and the retries came back to back, so nothing else was answered. Starting the slot's services again made `adb devices` answer at once; force-stopping Expo Go and removing the rules, then stopping the services, kept it answering, with no new line in its log, without restarting the server. Removing the rules alone is enough: Seen on `emulator-5554` on 2026-11-14, after the stop was made to leave the app alone: the app opened with the tool, `dev:stop` removed the slot's two rules (`reverse --list` empty for them), Expo Go stayed open, and a minute later `adb devices` answered at once and the adb server's log had no new refused line. Held by tests only, not run on an emulator: `npm run dev:stop -- --forget emulators`, the second version check before the open, a damaged record, and a removal that fails or times out.
- **What the tools say meanwhile:** `The adb server at 127.0.0.1:5037 accepts connections but does not answer`, from `dev:start -- --emulator` and `dev:stop`; and `adb gave no answer within 30 s` from any `adb` command they run.
- **Fix:** `npm run dev:stop` now removes that slot's two rules (`reverse --remove tcp:<port>`) before it stops the services, as does a `dev:start -- --emulator` that fails after a reverse, and leaves the app on the emulator open; `--emulator` needs the slot's server, so no rule points at a port nothing serves; every `adb` command the tools run has a time limit. With the adb server hung: start the slot's services again with plain `npm run dev:start` (with `--emulator` it would refuse at its server check), which lets the server answer at once, then `npm run dev:stop`, which removes the rules now that adb answers and drops the tools' record. Or by hand, with the adb server answering: `adb -s <serial> reverse --list`, then `adb -s <serial> reverse --remove tcp:<port>` for each of the slot's ports. Only after the rules are removed by hand, `npm run dev:stop -- --forget emulators` drops the tools' record: forgetting it while the rules stay set leaves the next `dev:stop` nothing to remove, and the hang comes back. Never `reverse --remove-all`, which takes other slots' rules, and never a restart of the server unless a person says so.

### Symptom: "The device could not find its position" or "Your phone couldn't find where it is." on Android, with a position set on the device
- **Where:** the chat screen in Expo Go on both Android emulators, 2026-11-14, with `adb emu geo fix` set and reported by `dumpsys location`.
- **Cause:** confirmed on `emulator-5556` (`docs/android-position-trial.md`). The network provider was off; that answering "No thanks" to Google's Location Accuracy turned it off is a suspicion, not seen. In seven attempts at Balanced the reading did not come: no answer for 30 s, then `ERR_CURRENT_LOCATION_IS_UNAVAILABLE`, "Current location is unavailable. Make sure that location services are enabled". The app had already given up at its own 10 s. Balanced did get a reading twice, just after High readings, apparently from the gps fix those left behind (reasoned, not confirmed). The app threw the library's error away, which is why nothing showed it. Seen on an Android emulator only: not run on a real Android phone, not run on an iPhone, and not run with the network provider on.
- **Fix:** on Android the app asks for High when the provider report says network is off and gps is on (`accuracyFor` in `apps/mobile/src/lib/deviceReading.ts`), and logs the library's error code ("device position failed"). The first read on opening can still fail with `ERR_LOCATION_SETTINGS_UNSATISFIED`, "Location request failed due to unsatisfied device settings", when Google's dialog is answered "No thanks"; the read when the app returns to the front then finds the position. The debug screen's "Device position readings" section shows each attempt.

### Symptom: "The device could not find its position" or "Your phone couldn't find where it is." at once, after agreeing to a permission or settings dialog that was open more than 10 seconds
- **Where:** reasoned from the code and not seen, 2026-11-14, by the reviewer of the Android position fix. The places are `apps/mobile/src/lib/positionSource.ts` (`withDeadline`'s timer, in `chooseWith`) and `apps/mobile/src/lib/positionKeeper.ts` (the in-flight check in `report`).
- **Cause:** React Native stops JavaScript timers while the activity is paused, and a system dialog pauses it (`node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/modules/core/JavaTimerManager.kt`: `onHostPause`, and `doFrame` returning while paused). A timer's due time is absolute, so the app's 10-second wait is overdue the moment the dialog closes. A person who takes more than 10 seconds over the dialog and then agrees is told at once that the device could not find its position. The read on coming back to the front is probably dropped, because that report is still in flight, so they wait for the next 30-second tick.
- **Fix:** none yet. The Android position fix leaves it as it is.

### Expo Go isn't responding
- **Where:** Expo Go 58.0.5 on `emulator-5556`, 2026-11-15 from 01:43, opening a worktree's app with `npm run dev:start -- --emulator emulator-5556` and its gallery with `adb -s emulator-5556 shell "am start -a android.intent.action.VIEW -d 'exp://127.0.0.1:<8100 + slot>/--/gallery?board=parts' host.exp.exponent"`. The system's log (`adb -s <serial> logcat -d -b events`, `am_anr`) says `Input dispatching timed out (... host.exp.exponent/host.exp.exponent.experience.HomeActivity is not responding. Waited 5001ms for FocusEvent(hasFocus=true))`, or the same for `ExperienceActivity`. After "Wait" the dialog comes back about 4 seconds later, with no new `am_anr`, until the app's window answers; taps and swipes meanwhile go to the dialog.
- **Cause:** confirmed by the traces Android keeps of each (`adb -s <serial> shell dumpsys dropbox --print data_app_anr`): Expo Go's main thread was drawing React views (`ReactScrollView.draw`, `ReactViewGroup.drawChild`, `BlendModeHelper.needsIsolatedLayer`) for longer than the 5 seconds the system waits for input. Twice it was on opening, before the gallery was loaded, once on Expo Go's own home screen; the emulator had 0.1 GB free of 4 GB and 0.6 GB in swap. With the parts board's table of all 930 figures mounted, Expo Go held 7,562 native views (`dumpsys meminfo host.exp.exponent`), and every swipe on the board timed out the same way: the board did not scroll. Google's "Location Accuracy" dialog, which the app's first position read opens, can stand unanswered under it and keeps the cycle going. With the table down (1,606 views) the board still took no input: `adb -s <serial> shell dumpsys gfxinfo host.exp.exponent` gave 45 frames, every one slow, half over 1,400 ms and the slowest tenth 4,950 ms, the GPU's share as long, with `ro.hardware.egl` reading `emulation`. So that emulator drew slowly whatever the app showed, and thousands of views made it worse.
- **Also seen:** on `emulator-5554`, 2026-11-15 from 04:56, with Expo Go holding 147 views (`dumpsys meminfo`): `dumpsys gfxinfo` gave a median frame of 200 ms and a median GPU time of 4,950 ms, and the trace's main thread was in `HardwareRenderer.setStopped` under `ViewRootImpl.performDraw`; `ro.hardware.egl` read `emulation`, with 0.14 GB free of 4 GB. Two traps while answering it: a tap at "Wait"'s place that lands after the dialog has gone presses whatever the page has there (on a scene with the name sheet open it pressed the dim and closed the sheet), and a key sent while the dialog has focus goes to the dialog, not the app. After `npm run dev:start -- --emulator` reopened Expo Go a quarter of an hour later, the dialog did not come back.
- **Also seen** 2026-11-15 on `emulator-5556`, just after `settings put system font_scale 1.3` while Expo Go opened a worktree's app (2.0 GB of 4 GB available): the dialog and Google's "Location Accuracy" took focus in turn, so a fixed sequence of taps landed on the wrong one, and once Android's own "Application Not Responding: system" stood. What worked was one device command looping over `dumpsys window | grep mCurrentFocus` and answering whichever had focus, "Wait" or "No thanks". The app's window then had focus for a few seconds at a time; a picture taken 0.15 s after "Wait" showed the app clear, where 0.4 s was too late, and a `uiautomator dump` caught only the dialog.
- **Fix:** answer each dialog as it takes focus, read with `adb -s <serial> shell dumpsys window | grep mCurrentFocus`: "Wait" on Expo Go's, "No thanks" on Google's. Send a key only while the focus line names Expo Go's `ExperienceActivity`, and choose a scene where "Wait"'s place on the page presses nothing. The parts board mounts its 930 figures only when its press is pressed. A board or a screen that must scroll on an emulator keeps its native views in the hundreds, not the thousands. When the emulator takes no input at all, a picture can still be had: change what the board shows first in the code, let Fast Refresh draw it with no input, then answer "Wait" and take the picture in one device command, `adb -s <serial> shell "input tap <Wait's place>; sleep 0.4; screencap -p /sdcard/<name>.png"`; put the code back afterwards.

### Symptom: on Android a key in a wrapping row stands far taller than 48 and the item wrapped below it is drawn over what follows
- **Where:** the parts board on `emulator-5556`, 2026-11-15: two `KeySurface` samples, in boxes 280 and 160 wide, in one row with `flexWrap: "wrap"` and `alignItems: "center"`, too wide for the phone's line. The first key came out about 88 high, and the second, wrapped to a new line, lay over the next sample's label. In the browser both fitted one line and looked right.
- **Cause:** not confirmed beyond this: the row's height on Android did not take in its wrapped line, and the key, which grows to fill the box it is placed in, filled the first line's taller cross size. In a column the same keys are 48 high on Android.
- **Fix:** on a board, stack samples that may not fit one line in a column. A part that grows to fill its box (`KeySurface`) is placed in a box whose height is set, or in a column.

### Symptom: on Android a key's words run past its right edge where the browser wraps them
- **Where:** the parts board's narrow key on `emulator-5556`, 2026-11-15: a `Figure` and an `AppText` side by side in a `KeySurface`, which lays its children in a row.
- **Cause:** confirmed by the fix: on Android a text in a row keeps the width of its words and does not shrink to the row, so it wraps late and overflows; the browser's text box shrinks.
- **Fix:** put the words in a box with `flexShrink: 1`. Seen right on the emulator afterwards.

### Symptom: the conversation's list in the browser never settles: it draws a stretch from the middle of the conversation, and its rows and scroll position repeat every few hundred milliseconds
- **Where:** `/gallery?scene=long-conversation` (303 rows) in the browser, 2026-11-15, with the list started from its newest rows by `initialScrollIndex` and `windowSize` 5 (`apps/mobile/src/components/Transcript.tsx` while it was being built).
- **Cause:** confirmed by reading the list's own state from its instance and by the fix. In the web build a view's layout is reported through `ResizeObserver` (`react-native-web/dist/modules/useElementLayout`), which sees a change of size and never a change of place. Started at row 271, the newest rows were measured at offsets 0 to 1300 before the spacer for the 271 rows above them stood, and kept those places. The list then took the view, at offset 820, to be rows 7 to 52, drew those, lost the newest, went to its end again, and so on.
- **Fix:** no `initialScrollIndex`. The list draws its first rows from the oldest and then goes to its end, laid out unseen until its last row is in view. Seen settled at its end and staying where it is scrolled, both ways. `docs/zones/mobile.md` has the rule and the opening.

### Symptom: loaded afresh in the browser, the conversation stops short of its end, its last rows hidden under the composer
- **Where:** `/gallery?scene=two-hundred` loaded afresh, 2026-11-15: the list stood 56 above its end. Opened from the gallery's own list of scenes it stood at its end.
- **Cause:** confirmed by the fix. The fact face arrives after the list has gone to its end, and every row grows by about a pixel. The browser keeps the rows in view where they are (scroll anchoring) and sends a scroll event before the list hears of its content's new size; judged against the new size, the view stood 56 short of the end, so the list stopped following it.
- **Fix:** `useTranscriptFollow` in `apps/mobile/src/hooks/useTranscriptFollow.ts` counts the view at the end when it reaches the end of the content as last laid out or as it is now. Seen at its end on a fresh load afterwards.

### Symptom: at the log's 300 lines, a conversation following its newest line stops following after one new line, and the new line lies just under the view
- **Where:** the reading-older board's played `long-conversation` in the browser, 2026-11-15, with the list following only while it stands at its end (`apps/mobile/src/hooks/useTranscriptFollow.ts` while it was being built). The page then took the list for reading older.
- **Cause:** confirmed by recording the list's scroll events and by the fix. At 300 lines a new line drops the oldest. The browser's scroll anchoring answers the row gone above by moving the scroll up by its height (42), and sends that scroll before the list hears of its content's new size; judged against the size last laid out, the view stood 42 short of its end, so the list stopped following. The list that followed every new last row whatever the reader was reading never met it.
- **Fix:** a change of the rows is followed in the commit itself, from where the view stood as it came (a layout effect on the rows), not from the scroll that follows it. Seen afterwards: every scroll event after the opening reads 0 from the end through twenty drops.

### Symptom: in the web build, with the room page following the keyboard, a click on Send sends nothing and the draft stays in the field
- **Where:** the room page in a 390 × 844 frame in the Chromaphore browser, 2026-11-15, with the keyboard simulated by overriding `visualViewport`'s height, while `keyboardInsetOf` counted the keyboard as up only while a text field had focus.
- **Cause:** confirmed by the fix. react-native-web calls `onPress` from the browser's `click` (`node_modules/react-native-web/dist/modules/usePressEvents/PressResponder.js`, `onClick`), and a click whose button went down and up over different elements goes to their common ancestor. Pressing the mouse on Send moved the focus off the field, the inset went to 0, and the page grew back before the button came up: the field, holding a draft of two lines, went from 408–508 to 744–844, and Send with it.
- **Fix:** the rule never asks which field has focus: the page moves only when what the browser shows changes. The same click then sent the draft and the page stayed where it was. A layout that changes on focus or blur moves what is being pressed: keep it off a press's path.

### Symptom: "When I start typing a message the top buttons (where it says 'you are …') move down to be right above the keyboard. Basically the entire UI collapses to a tiny size and the entire transcript is blocked."
- **Where:** the owner's iPhone, Safari, the published web build, 2026-11-15, while the room page gave up for the keyboard what `keyboardInsetOf` (`apps/mobile/src/lib/keyboardInset.ts`) measured from `window.visualViewport` (`apps/mobile/src/hooks/useKeyboardInset.web.ts`, applied in `apps/mobile/src/components/PageFrame.tsx`). It had been tried only with a keyboard simulated in a desktop browser.
- **Cause:** not confirmed. One guess, unchecked: the padding moves the focused field, Safari pans what it shows again, and the two chase each other.
- **Fix:** taken out. The web hook gives no inset, so in a browser the page gives up nothing for the keyboard and the browser does whatever it does by itself. `keyboardInsetOf` and its tests stay, unapplied. Not run on an iPhone since.

### Symptom: in the web build a press given `accessibilityState={{ expanded: true }}` is not announced as expanded, and its element has no `aria-expanded`
- **Where:** the top bar's board in the browser, 2026-11-15: an open name key read `aria-expanded` as `null`.
- **Cause:** confirmed by reading `node_modules/react-native-web/dist/modules/createDOMProps/index.js` and by the fix: react-native-web 0.21 writes `aria-expanded` from the `aria-expanded` or `accessibilityExpanded` prop, and reads `accessibilityState` only for `disabled` (`modules/AccessibilityUtil/isDisabled.js`, and `TouchableWithoutFeedback`).
- **Fix:** give a press its state with the `aria-*` props (`aria-expanded={isOpen}`), which React Native 0.88 reads too. Seen in the browser afterwards: the open key is listed as expanded.

### Symptom: "People are getting stuck on the 'app can't put you in a room without location' screen even after turning on permissions. They got it working in the Instagram integrated browser but not in Safari. Seems like the app either doesn't check again or the second browser session is tripping things up."
- **Where:** the owner's report from iPhones on the published web build, 2026-11-15. Reproduced in this repository's web build in the Chromaphore browser, with `navigator.permissions.query` and `navigator.geolocation` replaced from the console and the page's own script run again over them.
- **Cause:** the app's side confirmed by reading and by the reproduction; what Safari's Permissions API really answers on those iPhones is not confirmed. The installed `expo-location`'s web code (`node_modules/expo-location/build/ExpoLocation.web.js`, `getPermissionsAsync`) trusts `navigator.permissions.query`: when it says `denied` the app was refused without `navigator.geolocation.getCurrentPosition` ever being called, at open, at every report and after a reload; when it says `prompt`, the open's report worked but every later report, which does not ask, answered "refused" within 30 s; when the Permissions API is absent, it threw and the page said the phone couldn't find where it is, for good. Nothing on the page asked again.
- **Fix:** in the web build the browser's own call decides (`apps/mobile/src/lib/browserLocation.ts`, `devicePermission.web.ts`): asking always calls `getCurrentPosition`, only `PERMISSION_DENIED` is refused, and once a call on the page gave a position, later reports read without asking. The refused page in a browser has a Try again key that asks again. Each check is in the debug screen's record of device readings: what the Permissions API said, whether the call was made, and its error. Seen recovering in all three stand-ins; not run on an iPhone.

### `error TS2339: Property 'base64' does not exist on type 'File'.`
- **Where:** `npm run check:types`, the web type program (`apps/mobile/tsconfig.web.json`), for a `.native.ts` file that uses `expo-file-system` 58 (2026-12-19). The native program accepts the same file.
- **Cause:** confirmed by reading the package and by the fix: its web declarations are of a file that can do nothing, and the web program compiles `.native.ts` files too.
- **Fix:** `apps/mobile/src/lib/voiceFile.ts` is the one file that imports the package, and spells the part of a phone's file it uses.

### Symptom: ffmpeg writes no file: `The encoder 'aac' is experimental but experimental codecs are not enabled, add '-strict -2' if you want to use it.`
- **Where:** making a test recording with the old ffmpeg that comes with a Python package (2026-12-19).
- **Fix:** add `-strict -2` before the output's name.

### `Render Error: undefined is not a function`, pointing at an array's `toSorted` (logged first as `screen failed {"module":"errorBoundary","error":{"name":"TypeError", ...`)
- **Where:** the room page on Vrishin's iPhone, in Expo Go, as the app opened (2026-12-19). The same page ran in a browser, and every test and type check passed.
- **Cause:** confirmed by the source line in the phone's own error page: the JavaScript engine in Expo Go has no `Array.prototype.toSorted`. Node 24 and the browsers have it, and the app's type programs declare it.
- **Fix:** the one use is gone, and the lint refuses `toSorted`, `toReversed`, `toSpliced` and an array's `with` in `apps/mobile` and `packages/shared`; only the first is known to be missing. The server may use them. `expo-router` calls `toSpliced` itself, when a screen is preloaded, which this app never does. **A check in Node or a browser does not show that a newer built-in exists on a phone.**

### Symptom: a voice note recorded on an Android emulator is silent, its waveform a row of dots
- **Where:** an Android 15 emulator on Vrishin's Windows machine, emulator 37.3.10, 2026-12-19. The recording was sent and arrived, and ffmpeg measured it at -91 dB. It was started with `-allow-host-audio`.
- **Cause:** confirmed by the fix: the emulator's virtual microphone does not take the machine's own until it is told to, and `-allow-host-audio` only permits it.
- **Fix:** once it has booted, `adb -s emulator-5554 emu avd hostmicon`, after each start. The next recording held the room's sound.

### Symptom: on Android, with the keyboard open, the message box stands a whole keyboard too high, with an empty stretch between it and the keyboard
- **Where:** the room page on an Android 15 emulator, Expo Go 58.0.7, `react-native-safe-area-context` 5.11.1 (2026-12-19). The page drawn before it read the same value, so it would have done the same there; that was not tried.
- **Cause:** confirmed by logging both values as the keyboard opened: `useSafeAreaInsets().bottom` went from 24 to 336, the keyboard's height, after the root layout's `KeyboardAvoidingView` had already made the page that much shorter. The page gave the inset up as if it were the phone's own bar. What puts the keyboard into the inset is not known; the library asks Android for the bars only.
- **Fix:** `useFootInset` (`apps/mobile/src/hooks/useFootInset.ts`) takes an inset taller than any phone's bar, 100, for the keyboard's and keeps the last one that was a bar's. The root layout and the room page both use it.

### Symptom: on a phone, a key on a scrolling page is many times its height, with its word off the screen
- **Where:** "Close this poll" on the polls page, on Vrishin's iPhone and then on an Android 15 emulator (934 pixels high there), Expo Go 58.0.7, 2026-12-19. The same page in a browser was right.
- **Cause:** confirmed by taking the one line out: the key's face had `flexGrow: 1`. React Native's layout stretches a growing child to the free height of the page around it even when its own parent is only as high as its content; a browser does not.
- **Fix:** the face in `BrickKey.tsx` does not grow. Look at a page with a growing child inside a scroll view on a phone, not only in a browser.

### Symptom: on an iPhone, the tops of large numbers and letters are cut off flat
- **Where:** the vote counts on the polls page, on Vrishin's iPhone in Expo Go, 2026-12-19. Not on Android or in a browser.
- **Cause:** read in React Native 0.88 (`RCTApplyBaselineOffsetForRange` in `RCTAttributedTextUtils.mm`) and matched by measure: a line height under the font's own (1.27 of the size, for Overpass) is not centred on iOS. The text stands on the line's lower edge, and the view cuts what reaches above it. A line of 30 for a size of 30 loses 3, as in the picture.
- **Fix:** `tightLineSpace` (`src/theme/theme.ts`), which `BrickText` adds on iOS. Not yet seen on an iPhone.

### Symptom: on Android, a text field takes one letter, then loses the focus, and what is typed next goes nowhere (in Expo Go the letter `i` opens the inspector)
- **Where:** the poll's question, on an Android 15 emulator in Expo Go 58.0.7, 2026-12-19, with `lineHeight: undefined` in the field's style.
- **Cause:** confirmed by putting the line height back and changing nothing else. Why a field without one does this was not looked for.
- **Fix:** a field keeps its role's line height.

### `TypeError: Cannot use 'in' operator to search for 'key' in undefined`
- **Where:** the web build, Enter pressed on a focused `Pressable` with a long press, in headless Chrome, 2026-12-19.
- **Cause:** react-native-web calls `onPress` for a key with the browser's own event, which has no `nativeEvent`, though the type says it has.
- **Fix:** `event.nativeEvent ?? event` (`components/brick/useHoldToReact.ts`).

### `[runtime not ready]: TypeError: Cannot read property 'EventEmitter' of undefined`
- **Where:** the first time the app is opened in Expo Go after an Android 15 emulator starts, on both starts of 2026-12-19. Never at a later open, and not on Vrishin's iPhone.
- **Cause:** not confirmed. It comes before any of the app's own code runs.
- **Workaround:** open the app again.
