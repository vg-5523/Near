# Conventions

The rules every change to this repository follows. Most are the owner's NoDriver conventions translated from Java to TypeScript, React Native and Node (translated by the lead, 2026-11-13, at the owner's request). `docs/DECISIONS.md` lists what was left behind and why.

Some rules here have no original in the owner's conventions. They are the lead's own, for problems this stack has, and are marked **(lead)**.

Each rule ends in a mark that says what holds it:

- `[checked: <check>]` means `npm run check` fails a violation, through the named compiler option, lint rule or test-runner setting.
- `[convention]` means nothing enforces it: keep to it by hand, and a reviewer reads for it.

The checked set is kept small on purpose: the build has one day, and each check has to be wired and seen to fail on a planted violation before it counts. The marks below were proven that way as `docs/specs/000-foundation.md` landed (2026-11-13 and 14). A mark says exactly what its check covers, and what it leaves to a reviewer.

## 1. Layers and imports

- Imports point only downward: `packages/shared` at the bottom, the three apps above it, and no app imports another. A relative import never leaves its own workspace. [checked: the repository's own lint rule, `proximity/workspace-imports`. A workspace's declared dependencies check nothing: npm links every workspace at the root, so each resolves from anywhere.]
- `packages/shared` is pure. It imports no platform and does no I/O: no Node, React, React Native, Expo or socket library. It reads no clock and uses no randomness: the time is handed to it. [checked: its `tsconfig` has no DOM or Node types; `proximity/workspace-imports`, which fails every library that is not on that workspace's allow-list in `eslint.config.js`; `no-restricted-globals` for `Date` and `globalThis` and `no-restricted-properties` for `Math.random` in that workspace]
- A relative import carries its `.ts` extension in `packages/shared`, `apps/server` and `scripts/`, because Node loads those as source and accepts nothing else. In `apps/mobile` a relative import carries no extension: Metro returns an exact path before it looks for a platform variant, so `./x.ts` would load one file on every platform. A module with platform variants is `x.native.ts` and `x.web.ts`, with no bare `x.ts`. **(lead)** [checked: the compiler's `nodenext` resolution in the first three, and `proximity/workspace-imports` for the `./x.js` the compiler would accept; in `apps/mobile` a missing variant fails the type check, since one tsconfig resolves `.native` and another `.web`, and the rest is convention]
- Inside the mobile app the order is: route files in `app/`, then feature components, then hooks, then `src/lib` (the socket client, config, log, storage), then `packages/shared`. [convention]
- A lower module never reaches up for a running instance. `apps/server/src/main.ts` and the app's root layout build the shared instances and hand them down. Nothing imports from `main.ts`. [convention]
- When lower code must trigger something higher, it takes a callback or declares the type it needs, and the higher code supplies it. [convention]
- `main.ts` and the root layout hold wiring only. [convention]
- On the server, only the rooms feature reaches its store, view and offer: nothing outside `apps/server/src/rooms/`, `handlers/rooms.ts`, the rooms tests `handlers/rooms.*.test.ts` and `testing/` imports from `apps/server/src/rooms/`. Every other feature reaches the rooms through the `start.rooms` it is handed. (The lead's order, 2026-11-14.) [checked: `no-restricted-imports` with a `regex` pattern in `eslint.config.js`, which matches a static import as written, relative paths included. A dynamic `import()` is not checked; it would reach code only, never the data, since the store lives in the rooms feature's closure.]
- A feature other than the rooms feature sends to members with `rooms.sendToRoom` and `rooms.sendToMember`, which take room ids and member keys, never with `sendToUser`. (The lead's order, 2026-11-14.) [checked: `no-restricted-syntax` for the identifier `sendToUser` everywhere in `apps/server/src/` except `rooms/`, `handlers/rooms.ts`, `transport.ts`, `feature.ts` and `testing/`, so a domain module a feature uses is covered too]
- A rule is switched off only on one line, with the reason: `// eslint-disable-next-line <rule> -- <reason>`. A disable with no reason, or one that no longer silences anything, fails. [checked: `@eslint-community/eslint-comments/require-description`, `reportUnusedDisableDirectives`]
- The type system is not bypassed: no `any`, and no `@ts-ignore` or `@ts-expect-error`. A cast with `as` appears only where a value has just been validated. **(lead)** [checked: the linter's strict type-checked preset, with `@typescript-eslint/ban-ts-comment` set to refuse `@ts-expect-error` as well; convention for casts]

## 2. Where new code goes

The table is in `CLAUDE.md`. For each kind of addition there is one place it goes and a named place it must not, so that parallel agents put the same kind of thing in the same spot. [convention]

- A colour is written only in `apps/mobile/src/theme/tokens.ts`. [checked: a `no-restricted-syntax` rule in `eslint.config.js`, for a string that is a hex colour or an `rgb(`, `rgba(`, `hsl(` or `hsla(` value, in `apps/mobile` outside that file. A named colour, a colour inside a longer string and one built from parts are not caught: a reviewer reads for them. The plugin first named here does not support the installed linter.]
- A size, a gap, an inset, a face and a weight in a style come from the theme: a token in `apps/mobile/src/theme/tokens.ts`, or a measure in the part's own file, `apps/mobile/src/theme/parts/<part>.ts`. Only 0 and 1 are written plainly, and `flex`, `flexGrow`, `flexShrink`, `zIndex` and `aspectRatio` take any number. A measures file may hold a number and never a colour, since the colour rule excepts `tokens.ts` alone. (The lead's decision on the Lineage build plan, 2026-11-14.) [checked: `proximity/style-tokens`, in `apps/mobile` outside `apps/mobile/src/theme/` and test files, for a number other than 0 or 1, and a string for `fontFamily` or `fontWeight`, written in the object handed to `StyleSheet.create` or `themedStyles`, or in a JSX attribute named `style` or ending in `Style`. It follows objects and arrays at any depth, spreads, both branches of `? :`, `&&`, `||` and `??`, arithmetic (`space.md * 2` fails on the 2), a template's expressions, `as` and `satisfies`, and what a function written there returns. A reviewer reads for what it cannot see: a number that arrives through a variable, a spread variable, a property read or a call (`scale(12)`, `sizes[2]`); a number in a prop that is not a style, such as `hitSlop` or a drawing's `size`; a number inside a string (`"50%"`, `"12px"`); a style built by any other call, or by `StyleSheet` under another name; any style in a file under `apps/mobile/src/theme/`, so a part's component never goes in that folder; a face or a weight given as a prop rather than in a style; a style passed through a JSX spread (`<View {...props} />`); a style inside another prop's object (`options={{ headerTitleStyle: { fontSize: 18 } }}`); and a `return` inside a loop of a style function.]
- `PALETTES` is read only inside `apps/mobile/src/theme/`; a component takes its colours from the theme it is given. (The lead's decision on the Lineage build plan, 2026-11-14.) [checked: `proximity/style-tokens`, for an import, a re-export, a destructuring and a property read named `PALETTES` in `apps/mobile` outside that folder and test files. A read by a computed name, `tokens["PALETTES"]`, is left to a reviewer.]
- Only `apps/mobile/app/gallery.tsx` loads `apps/mobile/src/gallery/`, by a `require` inside its `__DEV__` test, and names its types by `import type`: a value import of it anywhere else would put the gallery's fixtures in the built bundle. (The lead's decision on the Lineage build plan, 2026-11-14.) [checked: `proximity/style-tokens`, for a static import, a re-export, a type import, `import()`, `import x = require()` and a plain `require()` whose relative specifier resolves into that folder, from any file in `apps/mobile` outside it, the theme included, except test files. In the route itself it refuses a value import, a value re-export, `import()` and `import x = require()`, and lets through `require()` and the type-only forms (`import type`, `export type`, `import("…")` in a type). It does not see whether the route's `require` is inside the `__DEV__` test, nor a specifier built at run time: a reviewer reads for both.]
- Each feature has its own protocol file and its own handler file, and each screen its own route file, so that two features do not edit the same file. **(lead)** [convention]

## 3. Naming

- Types are nouns in the domain's words, and a domain noun carries no suffix: `Room`, `Message`, `Member`, `Position`. [convention]
- A suffix or prefix means exactly this: `use*` a React hook; `*Screen` the component a route file renders; `*Card`, `*Row`, `*Sheet`, `*Bar` interface components; `*Props` a component's props; `*Store` an owner of in-memory state on the server; `*Client` an outbound connection; `*Error` an `Error` subclass; `*Event` and `*Payload` wire types in the protocol; `*Result` an immutable answer. [convention]
- No type is named `*Manager`, `*Helper`, `*Util`, `*Utils`, `*Impl`, `*Base` or `*Data`, and no file is named `utils` or `helpers`. They name no responsibility. [convention]
- One word per concept, and these are the words:
  - **user**: someone with the app. Never "person" in a name.
  - **group**: what the clustering calculation outputs. **room**: the lasting chat a group is matched to. Never "channel" or "cluster" for either.
  - **member**: a user in a group or room. **founding member**, **eligible**, **unplaced**: as `docs/specs/001-room-clustering.md` defines them.
  - **position**: where a user is. Never "location" or "coords" in our own names; a library's own word stays at its boundary.
  [convention]
- A position is one type, `Position`, with `lat` and `lng` in degrees. Map libraries and GeoJSON use `[lng, lat]` order: convert at the library's boundary and nowhere else. **(lead)** [convention]
- A number that carries a unit says so in its name: `linkDistanceM`, `accuracyM`, `activeWindowMs`. Distances are metres. Times are epoch milliseconds, made by the server. **(lead)** [convention]
- Booleans read as predicates: `isEligible`, `hasRoom`. A library's own prop names are exempt. [convention]
- `set*` is for a React state setter or a store's mutator. Elsewhere name the action: `joinRoom`, `markRead`. [convention]
- Different behaviour gets a different name, never a boolean parameter that switches it or an overload that changes it. [convention]
- A wire spelling is a contract, so it is spelled once: message names, payload shapes and error codes in `packages/shared/src/protocol/`, and each app's environment names in its one config module. [checked: the type check, since both sides import the same types]
- `*.test.ts` or `*.test.tsx` is a test file. A manual program is `scripts/*.probe.ts`, a name the test run never matches. [checked: the test runner's include pattern]

## 4. Modules and functions

- Composition over inheritance. Components are functions; reuse is through props, hooks and plain functions. A class is for an `Error` subclass or a server store. [convention]
- A module has one reason to change, and its header's "Owns" line says what that is. [convention]
- A declaration stays private to its module unless something outside needs it. What is exported is a contract and carries a doc comment. [convention]
- Exports are named. A default export appears only where the framework requires one: a route file, a config file. **(lead)** [convention]
- A module-level instance is created only by a composition root. The named exceptions are the logger and the config module. [convention]
- A function over 150 lines fails, a component included. Test files are exempt: a `describe` callback is not what the rule is for (the lead's call, 2026-11-13). [checked: `max-lines-per-function`]
- A file over 500 lines is a question for whoever reviews a change to it: split it if its parts change for different reasons, leave it if it is many small independent things that belong together. [convention]
- Wire types and answers are immutable: `readonly` fields and `readonly` arrays. Mutable state lives only in a server store or in React state. No `export let`. [convention]
- When a function can return nothing, its type says `| null` and the first sentence of its doc says when. Absent values on the wire are `null`, never `undefined`. **(lead, for the wire)** [checked: `strictNullChecks` for the type; convention for the rest]
- An indexed read may be missing, and no value is forced with `!`. **(lead)** [checked: `noUncheckedIndexedAccess`, `@typescript-eslint/no-non-null-assertion`]
- A number with a meaning has a name and is written once. The room parameters are server settings, not literals. [convention]

## 5. Errors

- An error is a typed `Error` subclass, and a rethrow keeps its cause: `new RoomError("...", { cause })`. Only errors are thrown. [checked: `@typescript-eslint/only-throw-error`; convention for the cause]
- A refusal is not an error. Something the other side may reasonably say no to travels as a typed code from the protocol, in the reply. The server never sends a sentence. **(lead, from the owner's rule that only the layer that knows its reader writes sentences)** [convention]
- A lost connection is a state of the client (`connected`, `reconnecting`, `offline`), not an error on one call that a refusal handler could swallow. **(lead)** [convention]
- No promise is left unhandled, and no async function is passed where its failure would be lost. **(lead)** [checked: `@typescript-eslint/no-floating-promises`, `@typescript-eslint/no-misused-promises`]
- Catch broadly only at a boundary, where the error is logged with its cause and mapped: on the server, the one wrapper around every handler and the process's last-resort handlers; in the app, the error boundary, the wrapper for async event handlers and the socket client's dispatcher. Everywhere else catch only what you can act on, or let it propagate. [convention]
- Never rewrap a failure as "something went wrong". The log line and the code name the operation that failed. [convention]

## 6. Logging and private data

- One logging module per app, started before anything else. Each module takes a child logger as its first statement after the imports. [convention]
- Levels: `error` something failed and a person must act; `warn` degraded but continuing; `info` one line per lifecycle event; `debug` the step-by-step a reader needs to reconstruct a run; `trace` only behind a `DIAG` register entry. [convention]
- A failure the code survives is `warn` with the one-line cause; a failure a person must act on is `error` with the error object, so its stack prints. [convention]
- A message is a constant string that says what happened, and the details are fields beside it. Never a template string, never a bracketed prefix. The reader is an agent searching the log. [convention]
- Lines about one connection or one room carry its id. [convention]
- Nothing outside the logging modules, `scripts/` and tests writes to the console. [checked: `no-console`, with each app's one logging module, the root `scripts/` and test files exempt]
- A log line, an error message and an agent's report never carry a secret, a user's precise position, or the text of a message. Log ids, counts and sizes. Never log a whole payload. The logger also drops a named list of fields as a second guard, which is not a check. **(lead, for positions and message text)** [convention]
- A user id is a secret: `docs/specs/002-core-loop.md` defines it so. It is never sent to another user, never printed in a log line and never put in an error's message. An error that concerns one user carries the id as a field, not in its text, and a log line names a connection by the server's own connection id. "Log ids" above means the ids of connections and rooms. (Recorded by the lead, 2026-11-13, from the owner's spec.) [convention]
- Screenshots and fixtures use made-up users and made-up positions, never a teammate's real ones. [convention]

## 7. Concurrency

This section replaces the owner's threading rules, which have no direct counterpart here. It is the lead's. **(lead)**

- A component renders and handles events. Network, storage and socket calls live in hooks or `src/lib`, never in a render body. [convention]
- Something that can ask twice ignores the stale answer: an effect cleans up, or the request carries a generation. Switching rooms is where this bites. [convention]
- On the server, a read-then-write of room state never spans an `await`. Where it must, one queue per room runs the writes in order. [convention]
- Every listener, timer and subscription is removed when its screen or connection goes away. [convention]
- The server's state lives in memory and is lost on restart. The client re-sends its position after it reconnects. [convention]

## 8. Documentation

- If the code holds a fact, do not restate it: no count, list, version or limit copied into a doc or comment. [convention]
- A doc names only what exists. [convention]
- Prose covers what code cannot say: why, invariants, traps and procedure. A type is never restated in prose. [convention]
- Every change states how it was verified. [convention]
- Every file starts with a header, and every export has a doc comment whose first sentence stands alone:
  ```ts
  /**
   * One sentence: what this is, in the domain's own words.
   *
   * Freeform: what the code does not show (why it exists, what it assumes,
   * what would break it). Rationale, never history.
   *
   * Owns: the state and decisions that live here.
   * Delegates: what it hands to which collaborator.
   * Concurrency / Lifecycle / Invariants: only when non-trivial.
   * Extend: how to add a case.
   */
  ```
  "Owns" goes on a module with state or decisions of its own. The other labels appear only when there is something to know, so their absence means there is nothing. [convention]
- A function's doc: the first sentence is the contract; a parameter is described only when its name does not say it; `@throws` only when the caller must act. [convention]
- Code comments say what is. They carry no dates, no people's or agents' names, no reference to a task, a review or a conversation, and none of the words that tell what changed instead of what is ("previously", "used to", "moved from", "legacy", "for now", "MVP", "follow-up", "temporary"). A comment may name the spec rule or case it implements, since a spec in this repository defines behaviour and is not history. [convention]
- Docs under `docs/` also say what is, with one deliberate exception: a rule or a decision carries who made it and when. (The lead's call, 2026-11-13: the owner's global rule asks for that, and with several teammates deciding things, who decided matters.)
- Diagnostic code kept on purpose carries `DIAG(<id>)` and has a row in `docs/diagnostics.md` with its removal condition. It is deleted whole when that condition is met. [convention; `git grep "DIAG("` before a demo]
- Dead code is deleted once the type check and the tests pass without it. [convention]

## 9. Tests

- One test runner per workspace. [convention]
- The test run needs no device and no network: pure tests, and the real server started inside the test process on a port the system picks. That is the one exception to the slot ports of `docs/PARALLEL.md`. [convention]
- A test never reaches a deployed server, real credentials or a real position. [convention]
- A spec's cases are its tests: one test per case, named by the spec and the case number. [convention]
- A story across several clients (two report positions, one sends, both receive) is one test that checks as it goes and reports every failure, not only the first. [convention]
- A test run that executes no tests fails. [checked: the runner's default, with no `--passWithNoTests`]
- Behaviour guessed from a library's documentation is measured on a device before it is relied on. [convention]

## 10. Enforcement

- `npm run check` is the one gate: the type check, the linter, the format check, the tests, the sandbox's bundle, the app's web bundle, and Expo's own dependency check. It takes no arguments: given one, it refuses to run. The land script runs it. It builds no bundle for a phone, so code that only a phone loads is type-checked and linted and never bundled.
- Line endings are LF, fixed by `.gitattributes`. The formatter covers code and config from the foundation's first change on, so that no later change rewrites every line of a file. It does not cover Markdown: docs are edited by people and by sessions that do not run the gate, and a doc edit must never be able to fail it (the lead's call, 2026-11-13). [checked: the format check]
- A new check is proven on a planted violation before its mark says `[checked]`: it fails on the violation, then passes without it.
