# Parallel work on one machine

Several agents build at once, beside the owner's other projects and programs. These rules keep them from damaging each other. Most come from the owner's Chromium and NoDriver projects, where each answers a real incident (adapted by the lead, 2026-11-13, at the owner's request). A rule that is the lead's own says so.

A mobile project in git worktrees shares almost no files between agents. What stays scarce is outside the repository: ports, emulators, phones, cloud builds, the deployed server, and the few hub files.

Parts of this file describe tools the foundation builds (`docs/specs/000-foundation.md`). Each says what to do before that tool exists.

## Worktrees

- Every builder works on its own branch in its own worktree, made by `delegate_task` with `isolation: "worktree"`.
- The main checkout is for people: it is where a teammate runs what has landed. No agent edits, builds or commits there. The one exception is the lead, which commits docs-only changes there, straight to `main` (the owner, 2026-11-13).
- `node_modules`, the `.env` and local data are per worktree. A new worktree gets them from the setup script. Install with `npm ci`, never `npm install`, which can rewrite the lockfile.
- Commit on the branch as work finishes. Other sessions find overlap by reading committed work, so an uncommitted edit is invisible to them.
- After an agent fails, its worktree may hold half-written files: read `git status` there before reusing it.

## Slots and ports

Each worktree has a **slot**, a number, for as long as the worktree exists. The main checkout is slot 0.

| Service | Port |
|---|---|
| The app's dev server, which also serves the web build | 8100 + slot |
| The Node server | 3100 + slot |
| The sandbox page | 5100 + slot |

- A builder claims its slot with the slot tool when it arrives. The tool keeps slots by worktree path in git's common directory, which every worktree shares, and a slot is free again only when its worktree is gone. Before the tool exists, the lead gives each builder a number in its brief and keeps the list in a file in that same directory.
- Use your slot's ports and no others. Never look for a free port and take it: on Windows two servers can bind the same port, and requests then reach the wrong one. The owner's other projects have hit this.
- The one exception is a test, which starts its own server on a port the system picks and talks to nothing else.
- Never use 8780, which another of the owner's projects needs.

## Prove it is yours before you trust it

A stale server, a cached bundle or another worktree's app can answer in place of yours and look right.

- The server answers `/whoami` with its worktree, slot, branch, commit, whether there are uncommitted changes, its process id and its start time. Read it before a result counts, and check the start time is after your last change to the server.
- The app's debug screen shows its worktree, slot, branch and the server address it is using. Confirm them before a check on a device counts.
- "Bundled" in the dev server's log is not the phone running the new code. When in doubt, reload the app.

## Processes

Stop a process only if your own run started it (an id it recorded, or walking down from its own process) or the owner named it. Never choose one by its name, its port or words on its command line: the owner's programs and other sessions' share them. Report what you cannot trace and leave it running. (The owner's global rule, from an incident where a clean-up stopped four browsers belonging to two other sessions.)

Start and stop this project's servers with `npm run dev:start` and `npm run dev:stop`, which record the ids of what they start and stop exactly those. On Windows `npm` and `npx` are wrappers, so the id you see when you start one by hand is not the server's.

On this project the rule forbids, by name:

- `taskkill /IM node.exe`, which stops every agent's servers, and the agents themselves
- `npx kill-port` and anything else that kills whatever holds a port
- `adb kill-server`, which drops every agent's device connection
- closing an emulator you did not start
- `adb uninstall` or clearing app data on a phone or emulator another agent is using

If a server is left running by an agent that died, report it. A person decides.

## Emulators and phones

- An emulator runs one app at a time, so it belongs to one agent at a time. At most two run on this machine (the lead's limit, 2026-11-13, from its 32 GB of memory; change it when measured). The slot tool hands out emulator serials; before it exists, the lead does. Every `adb` command names its serial with `-s`.
- Start the app's dev server on its own and open the app on your emulator by serial. Do not let the dev server choose a device: it may pick another agent's. (Not yet tried here.)
- A person's phone is theirs. It attaches to one dev server at a time. An agent never installs, uninstalls or clears anything on a phone.
- One native build at a time on a machine. A native build is rare here, since the app runs in Expo Go (`docs/PLATFORM.md`).

## Hub files

A hub file is one that two branches cannot both change without a conflict that is hard to resolve: every `package.json`, the lockfile, the app config, the TypeScript, lint and format configs, and `apps/mobile/src/theme/tokens.ts`.

- A builder changes a hub file only when its brief says so.
- A builder that needs a dependency, a config value or a token does not add it. It reports the need, and the lead orders it on a small branch of its own, landed before the work that depends on it.
- Dependencies are added one branch at a time. An app dependency is added with `npx expo install`, so its version matches the SDK.
- No library that needs native code beyond what Expo Go includes, without the owner's word: one such library forces a new build onto every phone.

Everything else is kept from colliding by its shape, not by permission (the lead's design, 2026-11-13): each feature has its own protocol file and its own handler file, and each screen its own route file. The only shared lines are the one-line entries in the protocol index and the handler index, which a builder adds in its own branch. A feature's protocol file, its server side and its app side change together in one branch.

When two agents must change one file, each owns a named part of it and only one owns the imports.

## What needs the owner's word

An agent builds, runs, tests and commits in its own worktree without asking. These need the owner:

- anything that spends money: a paid plan, a cloud build
- installing system software, turning on a Windows feature, or restarting the machine, which ends every other session
- publishing or deploying: the shared server, a store submission, an update pushed to phones
- `expo start --tunnel` or any other tunnel, which puts a dev server at a public address
- signing in to any account from the command line, and anything that touches credentials or signing
- pushing to any git remote
- the app's identifiers (its bundle id, package name and project id), which are fixed once and never changed
- deleting a branch or worktree that is not yours, and any command that discards work (`git reset --hard`, `git clean`, `git checkout --`, `git stash` on someone else's changes)

Secrets live in a git-ignored `.env`. They never reach a commit, a log line or an agent's report.

## Landing

`main` moves only through the land script, one branch at a time, after review and approval (`.claude/skills/spec-pipeline/SKILL.md`, step 7). The lead's docs-only commits are the exception (the owner, 2026-11-13): a branch that is about to land merges `main` in first, as always, and so picks them up.

- Before landing, merge `main` into the branch and verify again. The script refuses a branch that `main` has moved past, so the tree that was verified is the tree that lands.
- The script runs `npm run check` in the branch's worktree and refuses on a failure, or on a run that executed no tests.
- Anything numbered in sequence, such as a spec, takes the next free number when two branches meet.
- The script removes the worktree and deletes the branch, so the list of open branches stays true. It never forces a removal.

Before the script exists, the lead lands by hand in the same order: merge `main` in, check, `git merge --no-ff` from the main checkout, remove the worktree.

## Before a demo

Read the server address on the app's debug screen on each phone that will be shown. An app pointed at a laptop works only on that laptop's network.
