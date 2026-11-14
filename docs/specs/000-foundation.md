# Spec 000: Foundation

Author: the lead (Claude), 2026-11-13, corrected the same day after an independent review. It holds no product decision and is not a feature: each part lands after its review, and the owner is told.

## What it is

The shared base every feature builds on. Parallel agents working from a shared base stay consistent; parallel agents each inventing one do not.

It is in two parts so that it does not hold up the work the owner ranked first:

- **Part A** is small and comes before anything else. When it lands, spec 001's calculations and sandbox can start.
- **Part B** is built beside spec 001. No other spec starts until Part B has landed.

It carries no feature: no rooms, no chat, no clustering.

## Part A: before anything else

1. The four workspaces of `CLAUDE.md`. In Part A, `apps/mobile` and `apps/server` are empty shells that Part B fills; `apps/sandbox` is an empty page that imports `packages/shared`. `packages/shared` is consumed as source, with no build output of its own, and resolves the same way under the type check, the test runner and the sandbox's bundler.
2. A formatter config, and one whole-repository format. (`.gitattributes` already fixes LF line endings.)
3. `npm run check`: the type check, the linter on its strict type-checked preset, the format check, and the tests. It takes no argument that narrows it, and it fails when no test ran.
4. In `packages/shared`: the `Position` type, the distance function on a sphere of radius 6,371,000 m, and the fixture helper that places a position a given distance and bearing from another.
5. A first test, on the distance function.

**Part A is done when:** on a fresh clone, `npm ci` then `npm run check` passes with a test count above zero, and with every test file removed it fails.

## Part B: beside spec 001

**The contract**

6. `packages/shared/src/protocol/`: one file per feature, each holding that feature's message names, payload types, error codes and the schema the server validates incoming messages with, and an index that names each file on one line. It starts with the least that proves the path: a user reports a position and the server acknowledges it.

**Who a user is**

7. A user id made at random the first time the app opens and kept on the device, through one storage module that also works in the web build. A test, and the address bar in the web build, can set it. How a user is named to others is a product question and is not built here.

**The position override**

8. A way to send a made-up position in place of the real one, on every platform, visibly marked while it is on. In the web build it can also be set from the address (a user id and a position), so that two browser tabs are two users at two places without a tap.

**The server and the app, as skeletons**

9. Server: `main.ts` holding wiring only; a handler index that names each feature's handler file on one line; one wrapper around every handler that logs a failure with its cause and replies exactly once; the logging module, with its list of fields never to print; the config module.
10. App: the root layout with an error boundary; the socket client with its connection state; the config, logging and wording modules; `tokens.ts`, two or three shared components, and one reference screen that uses nothing else.
11. A component that cannot run in the web build has a web stand-in beside it, so the web build always bundles.

**Running it**

12. In development the app finds its server at the host its own bundle was loaded from, on its slot's server port. A phone, an emulator and a browser each then reach the right machine without a setting. Checked on a real phone.
13. `npm run dev:start` and `npm run dev:stop`: start the server and the app's dev server on the worktree's slot ports, write the ids of the processes they started to a file in the worktree, and stop exactly those. They never stop anything by port or by name.
14. The server answers `/whoami` with its worktree, slot, branch, commit, whether the worktree has uncommitted changes, its process id and its start time. The app has a debug screen showing its worktree, slot, branch and the server address it is using.

**Tests**

15. A harness that starts the real server inside the test process on a port the system picks, with scripted clients at chosen positions, made-up users, and a clock the test sets.
16. `npm run check` also bundles the app for the web, and runs Expo's own dependency check.

**The tools for parallel work**

17. A slot tool. Slots are keyed by worktree path and kept in git's common directory, which every worktree shares and which is not committed. A slot is claimed by creating its entry atomically, and is free again when `git worktree list` no longer shows that path. The tool writes the slot's ports into the worktree's `.env`, and hands out emulator serials the same way.
18. A worktree setup script, registered with T3 Code to run when a worktree is created: `npm ci`, a `.env` made from `.env.example`, and a slot claimed.
19. A land script:
    - it refuses unless the main checkout is on `main` with no changes to tracked files, the branch holds everything `main` holds, and `npm run check` passes in the branch's worktree with tests run;
    - then it merges without fast-forward, and runs `npm ci` in the main checkout if the lockfile changed;
    - then it removes the worktree and deletes the branch. If the removal fails because a process still holds the folder, it stops and says so. It never forces.
20. Starting the app on a chosen Android emulator: the dev server started alone, the app opened on one emulator by its serial, and a position set on it.

**The checks**

21. Every `[checked]` mark in `docs/CONVENTIONS.md` either wired and shown to fail on a planted violation, or corrected to `[convention]` with the reason.

**The docs**

22. `CLAUDE.md` and `docs/PLATFORM.md` corrected wherever what was built or found differs from what they say, with every "planned" mark removed. Every failure hit on the way is in `docs/KNOWN-ERRORS.md`.

## Cases for Part B

1. A raw colour in a component, a `console.log` in the server, an import from one app into another, a platform import inside `packages/shared`, and a call to the clock inside `packages/shared` each fail `npm run check`.
2. The web build opens in two browser tabs as two users at two made-up positions, and the server receives both. Each tab shows that the override is on.
3. Two worktrees get different slots and run their dev servers at once. Each `/whoami` names its own worktree and process, and neither answers for the other.
4. After `dev:stop`, the processes `dev:start` recorded are gone and no other process was touched.
5. The land script refuses a branch that `main` has moved past, a branch whose check fails, and a branch with no tests run.
6. The app opens on an Android emulator chosen by serial, shows the reference screen, and reaches its server.
7. The app opens in Expo Go on an Android phone and on an iPhone, and reaches its server. An agent cannot run this: it is written as "not run" until a person has done it.

## What must not happen

- A feature slipped in.
- A library that Expo Go does not already contain.
- A check listed as wired that was never seen to fail.

## Not in this spec

- The room clustering and the sandbox page (spec 001). The sandbox workspace exists here as an empty page that imports `packages/shared`.
- The chat, how users are named, push notifications, anything kept after a restart.
- Where the server is deployed.

## Open, for the build

- The socket library is socket.io (`docs/DECISIONS.md`). It is checked on a real phone in Expo Go before the protocol is written around it, and plain WebSockets are the fallback.
- Whether Expo's tooling resolves workspaces on the pinned SDK without extra configuration.
- Whether the dev server prompts when its port is busy, and where it keeps its cache. A prompt would hang an agent, and a cache shared between worktrees would let one worktree's clean-up reach another's.

The pinned SDK is newer than any agent's training. A builder reads the installed packages' own types and the documentation for that version, and does not write Expo code from memory.

This spec contains designs of the lead's own (the slot tool, the land script, the dev scripts, the position override), so it goes through the design check before a builder is briefed.
