# Handoff, 2026-11-23

Written by the lead (an agent session, Claude Fable 5.2) on 2026-11-23, when the project's first owner, Leo Rodarte, asked for the project to be shared with a teammate on GitHub "so that he can continue without me". It is for that teammate and for any agent they start. Nothing of the agents' conversations travels with the repository: what is not written in this repository is gone. This page says where everything stands and where to read on.

**"The owner" in every record here means Leo,** up to this date. Whoever continues takes the owner's role as `CLAUDE.md` describes it. That is the lead's reading of "continue without me", not something the first owner wrote down.

## Read in this order

1. `CLAUDE.md`: what the project is, the layers, where new code goes, the done checklist.
2. This page.
3. `docs/DECISIONS.md`: every decision, who made it and when. Its last section, "Open", lists what nobody has settled.
4. `docs/zones/`: what a newcomer gets wrong in each part of the code. `docs/zones/rooms.md` and `docs/zones/mobile.md` first.
5. `docs/DEPLOY.md` before touching the published link, and `docs/KNOWN-ERRORS.md` when anything fails.

## The first day, as the lead would spend it

1. Clone, `npm run setup`, `npm run check`. From a fresh clone on 2026-11-23, on Windows, all seven steps passed with 2,768 tests.
2. Read `CLAUDE.md`, this page, and the "Open" section of `docs/DECISIONS.md`. The questions left unanswered there are yours to decide.
3. Ask the first owner for what only they can give, in the table below, while they can still be asked.
4. Open the published link on an iPhone, type, reload, and take a picture of each of the three cards on the debug screen. That answers three of the open questions at once.
5. For a first piece of work, land `t3/transcript-reading-older`, as "Landing a branch with git alone" below says. The pile and two of the other branches build on it.

## What exists today

**The app, Blip** (called Near for a while until 2026-12-22). A chat that puts each person in a room with the people physically around them. One TypeScript repository: `packages/shared` (protocol and the room calculation), `apps/server` (Node, socket.io, all state in memory), `apps/mobile` (Expo, runs in Expo Go and as a web build), `apps/sandbox` (a browser page of draggable dots).

**On `main`** (the gate ran 2,768 tests at the last landing, `b4f9086`, on 2026-11-23; the last landing that changed the app or the server was `29e9b41`, on 2026-11-15):

- Rooms formed from positions: people within 50 m chain into a room; a lone person looks up to 1 km; a room is never wider than 1 km; a change of room holds for a minute; rooms that meet merge and keep their conversations (`docs/specs/001-room-clustering.md`, `docs/specs/002-core-loop.md`, and the width design in `docs/plans/room-width-design.md`).
- Names the server gives for each room (spec 004), the room's rough size (003), messages, a send limit (007), polls with a line in the chat when one opens (005), a word filter each person can switch off (006), and rough positions ignored (008). The specs are in `docs/specs/`.
- The new look, called Lineage, on the room page at `/`: top bar, conversation, composer and its strip, sheets for members and for the name, polls behind a key, the pages with no room. The old page is kept at `/plain`. A gallery of the look's scenes is at `/gallery` in a development bundle.
- Blip's logo as the app icon, the web icon and a mark on the pages with no room.
- For the published web build: the server serves the web export; a browser is asked for its position by its own call, with a "Try again" key when refused; the conversation is kept over a reload in the browser tab; limits against a flood.
- Three diagnostics on the debug screen, each with a row in `docs/diagnostics.md` saying when it can be deleted: device readings, the browser's keyboard, and the page's session. Two more are registered there: the recording trial and the caller's address tag in `/whoami`.

**Published.** The web build is live at https://blip-production-c5c6d3cc.up.railway.app, on Railway, open to anyone with no invite code (the owner's decision of 2026-11-15, against the lead's recommendation; `docs/DECISIONS.md`). It runs the code of `29e9b41`, deployed 2026-11-15 at 13:33 EST. On 2026-11-23 at 17:55 EST it still answered, the same process since that deploy. It costs the first owner money for as long as it runs. Read "What a public link exposes" in `docs/DEPLOY.md` before sharing it further.

## What only the first owner can hand over

None of this is in the repository, and none of it can be.

| Thing | Where it is | What the teammate needs |
|---|---|---|
| The GitHub repository | Made on 2026-11-23, private, under the first owner's account | To be invited, or to have it transferred |
| The Railway project `blip` (environment `production`, service `blip`) | The first owner's Railway account, on their card, with a hard spending limit they set (the amount is not recorded) | Either an invitation to that project, or a project of their own, which gets a new address. Until one of the two, nobody can deploy: the deploy token the lead used was held only on the first owner's machine and is gone. Only the first owner can take the link down or stop what it costs; nobody agreed when that happens |
| The Expo account | The older docs call it the team's shared Expo account. It is the account that was signed in on the first owner's dev machine, and its sign-in details are the first owner's to give. Expo Go on an iPhone opens a project only when the phone and the dev machine are signed in to the same Expo account (`docs/PLATFORM.md`, `docs/PHONES.md`) | Either that account's details from the first owner, or an account of their own, which every tester's iPhone then has to sign in to |
| The Devpost page | https://devpost.com/software/blip-k6tswh, the team's submission. The text last prepared for it is `docs/plans/demo/devpost-final.md`; whether it was pasted in is not known to the lead | Edit rights, if it is to change |
| The website blipapp.us | Vrishin owns the address (they said so on 2026-12-22); its DNS is at Porkbun. On that day it showed a showcase page for Blip, hosted by ChatGPT and not in this repository; the logo was taken from its favicon | Nothing: the app is to be published there (`docs/DECISIONS.md`) |

## On a new machine

- **Node 24.16 or later on the 24 line.** The first machine's installed Node 24.15.0 crashed test workers on Windows (`docs/KNOWN-ERRORS.md`), so a second copy, 24.22.3, was put first on the path for every command. Anywhere the docs say `C:\Users\leofo\tools\node24`, read "a good Node 24".
- `npm run setup`, then `npm run check`. The gate is types, lint, format, tests, both bundles and Expo's dependency check. A change is not done until it passes and its output has been read.
- `npm run dev:start` starts the server and the app on this checkout's ports; `docs/PARALLEL.md` and `docs/PHONES.md` say how, and how a phone reaches it.
- **Everything here has only ever run on Windows 11,** except the hosted build and start, which ran on Railway's Linux. The tools that start and stop dev services refuse on anything but Windows (`scripts/lib/processes.ts`). On a Mac or Linux the gate has never run: expect to find out.
- **Without Windows, the app can still be run the way the host runs it.** `docs/DEPLOY.md`, "Running the hosted shape on this machine", builds the web page and starts the one server that serves it. Those two commands are the ones that ran on Railway's Linux, and they need none of the Windows-only tools.
- `docs/PLATFORM.md`, `docs/ANDROID-SETUP.md`, `docs/PHONES.md` and `docs/PARALLEL.md` describe the first owner's machine: its paths, its firewall, its emulators, its network address, a port another of their projects needed. Read them for what to set up, not for where things are.
- `package.json` asks for Node `24`, which also admits 24.15.0, the version that crashed; nothing pins a version.
- A plain `npm install` rewrites three lines of `package-lock.json`: the root `package.json` gained `engines` without the lockfile's own entry being made again. Use `npm ci` (setup does), and have the lockfile made again on a small branch of its own when it suits.

## Work that is built and has not landed

Four branches, each built by an agent, reviewed by a fresh agent, and fixed. They were held back during the hackathon's judging so that the app did not change under the judges; the question of when to land them was put to the first owner and never answered. Each is pushed to GitHub. Each forked from `main` at `99181c6`, and `main` has moved on by more than fifty commits since; a trial merge of each on 2026-11-23 has conflicts. So each needs `main` merged in, its conflicts resolved by someone who has read both sides, the gate, and a second read of the merge before it lands. None has run on a phone.

| Branch, head | What it is (task in `docs/plans/ui/phase4/plan.md`, section 6) | Review | What to know when merging |
|---|---|---|---|
| `t3/transcript-reading-older`, `a3ddeec` | S1. Scrolled up, new messages no longer pull the reader down; a key shows how many arrived below and returns to the newest. A behaviour change | "Land after fixes"; the fix round is in. The fix round itself was not read by a reviewer | It reshapes the page model: the input `lastKeyInView` became `list`, and there is a new action, `noteView`. Meant to land first, since the pile (PL2) reads it. Left: the page's outer frame still redraws while scrolling; past 300 lines the web list's idea of the last row in view drifts; nothing was set for the phone's list to keep its place |
| `t3/room-change-cards`, `056c746` | C1. A card and quiet rows tell the reader they joined, moved, took another name or are alone, and who arrived and left; a page for a room that ended. A behaviour change | "Land after fixes"; the fix round is in and the lead read its main code | Adds a required `change` input to the page model, so anything that builds those inputs needs one line. The ended page says only "You're no longer in a room." (the lead's wording, in `docs/plans/ui/phase3/words.md`) |
| `t3/defer-location-prompt`, `3f2e70b` | B1. A first screen, "Blip puts you in a chat with the people around you.", with Continue; nothing asks for location before Continue. A behaviour change. The owner chose that it shows on every open while the phone or browser would still ask | "Land after fixes"; the fix round is in and the lead read it | **Two traps against the location fix now on `main`** (`64e2d1f`). Its own permission calls go straight to the location library: keeping its side of the conflict in `apps/mobile/src/lib/position.ts` silently undoes the web fix. And its "would the system still ask" treats a browser's "denied" as no question ahead, while `main`'s opening ask now calls the browser anyway: in a browser, "ahead" has to mean "not granted", or the question comes before Continue |
| `t3/open-settings-retry-send`, `9cd0638` | B2 and B3. An "Open settings" key on a phone's refused pages; a "Try again" key under a message that was refused or not delivered, reading "Send to this room" when the message was written in a room the reader has left. B3 is a behaviour change | "Land after fixes", two fix rounds, then a re-check: "land" | It adds the room to each of the reader's own unsent lines in the message log, so tests on the other branches that build such a line by hand stop compiling until they name it (`listPlace.test.ts` on the first branch, `roomChange.test.ts` on the second). Its key shares a slot on the pages with no room with `main`'s "Try again" for location. When it lands, spec 002's rule 10 ("Nothing is sent again") and `docs/DECISIONS.md` need the new rule written in |

A fifth branch, `t3/server-invite-code`, holds nothing: the owner decided against an invite code and the builder was stopped before it committed. `docs/DECISIONS.md` said its unfinished work was kept on the branch; that was the lead's mistake, corrected there.

## Landing a branch with git alone, and GitHub after

The docs say a worktree is made by a tool the first owner had. Plain git does the same, and `npm run land` accepts it: the lead tried it on 2026-11-23 in a fresh clone, with a worktree made by hand and a one-line change, and the landing ran the gate, merged, and removed the worktree and the branch.

From the main checkout, for a branch that is on GitHub:

```
git fetch origin
git worktree add ../<a new folder beside the checkout> <branch>   # git makes the local branch from origin's
cd ../<that folder>
npm run setup              # installs for this worktree and gives it ports of its own
git merge main             # resolve the conflicts, having read both sides
npm run check              # the gate, in the worktree
cd <the main checkout>
npm run land -- <branch>   # the gate again in the worktree, the merge, then the worktree and the local branch removed
```

`npm run land` refuses a branch with no worktree, a worktree with uncommitted changes, a branch that does not hold all of `main`, and a main checkout with uncommitted changes. Let it remove the worktree; `docs/PARALLEL.md` says why not to do that by hand. On Windows it often cannot delete the worktree's folder and says so ("could not delete its folder"): the landing has succeeded all the same, and the leftover folder can be deleted later. It never pushes, so after a landing:

```
git push origin main
git push origin --delete <branch>
```

**About pushing.** `CLAUDE.md` and `docs/PARALLEL.md` say nothing is pushed to a remote without the owner's word. That was written when the repository had no remote. You are the owner now: an agent you start will stop at a push and ask, and it is right to, until you tell it what may be pushed. Pull requests are not part of this process: the gate and the review happen on your machine, before `npm run land`. Reviewing on GitHub instead would be a change to the process, and yours to make.

## What is not built

- **Of the new look** (`docs/plans/ui/phase4/plan.md`, section 6, "After the switch"): the growing pile beside the room's line (PL2; its rule is on `main`; its drawing waits on S1 landing and on V1c, the reading of each scene's piles from the mockup, which is not built either); "Use it here" for a replaced tab (B4); the merge drawn on the line (X1); figure numbers given by the server (X2; the owner chose that a number is never reused in a room, and the spec, `docs/plans/specs-intake/lead-x2/figure-numbers-spec.md`, is to be rewritten to that before it is built); the room's name in the bar (X3, after call signs); the nearest area (X4); motion (B5); text at twice its size (C2); the keyboard in a phone's browser (C3: tried, collapsed the page on an iPhone, taken out; see below); the log following a reply at once (R1); a screen reader (C4, which runs alone); the clean-up (Z1); and the rest of the switch: the dark appearance, and deleting the old page.
- **The teammates' specs.** Ethan handed in 20; three are built (polls, the cuss filter and, since 2026-12-19, Shout) and he dropped two. Where each of the others stands, with his answers and the owner's decisions, is in `docs/plans/specs-intake/` and in `docs/DECISIONS.md`. Vrishin's voice memos are built since (2026-12-19, `docs/specs/009-voice-memos.md`).
- **A board of the oldest rooms, a private location share, reporting:** decided or asked for in `docs/DECISIONS.md`, none built. Room call signs, a way to pause, Shout and silencing one person are built since (2026-12-19, specs 010 to 014), and after them reactions, waves, how lively a room is, Light up and ready-made polls (the same day, specs 015 to 019).
- **Reaching the teammates.** The process sends a spec's questions to its author. Who wrote which spec is in `docs/plans/specs-intake/`; how to reach each person was never written down, because the first owner did that themselves.

## What nobody has seen

Agents built and checked nearly everything in a desktop browser and in tests. Each of these is unconfirmed:

- **The published link on an iPhone, after its fixes.** The first owner found three faults there on 2026-11-15: the page collapsing when the keyboard opened, messages lost on a reload, and people stuck on the "can't put you in a room without your location" page. Each got a change and a deploy the same day; none was tried on an iPhone afterwards. The debug screen (press and hold the page's top-left corner) has three cards made to answer exactly these.
- **The keyboard in a phone's browser.** The change that moved the page above the keyboard was taken out, its cause unconfirmed. What Safari does by itself now is not seen. The record on the debug screen is what a second attempt should start from.
- **The limits per address.** They count clients by the address Railway's edge names in `X-Real-IP`. From one machine a forged header got the same tag, which fits the edge overwriting it but would also fit every client sharing one key. A request from a second network getting a different tag (`/whoami`, the `addressTag` field) is what tells the two apart, and nobody made one. If the tags are the same, set the four per-address limits to `off` (`docs/DEPLOY.md`, "Limits").
- **The new look on Android.** It has not run on an emulator or an Android phone since the room page was switched. The first owner reported three or more phones in one room working on 2026-11-15, without saying which phones.
- **Voice memos on an Android phone.** Recording, sending, playing and the jump to a part of a note have run on Vrishin's iPhone and on an Android 15 emulator (2026-12-19), and on no Android phone.
- **Reactions, waves, Light up, how lively a room is and ready-made polls on an Android phone.** They have run in Chrome, on an Android 15 emulator and on Vrishin's iPhone in Expo Go (2026-12-19), and on no Android phone. Not reported from the iPhone: being the one who is asked to light up, reacting to a voice note, the emoji search with the keyboard open, and dark mode. Not seen anywhere: that a lit screen stays awake, because Expo's development mode keeps every screen awake by itself.
- **`railway.json`.** Railway did not read it; the deploy ran on the root `build` and `start` scripts. Its health check and restart policy are not in force.

## What was outside the repository, and is now in `docs/plans/`

The first owner's machine kept the plans, the design of the look, the mockups, the teammates' specs with their reviews, the designs for merges and for the width limit, the demo material and the first pictures from emulators in a folder outside the repository. It is copied into `docs/plans/` so that it travels. `docs/plans/README.md` says what is there, what was left out, and the one rule for reading old paths. In short:

- `docs/plans/ui/phase4/plan.md` is the plan for building the look into the app, still in force for what is not built.
- `docs/plans/ui/phase3/mockups/e/` is the mockup of Lineage: the source the app's look is measured against. `scripts/lineage-vectors.ts` and `scripts/lineage-scenes.ts` are run on the folder above it, `docs/plans/ui/phase3/mockups` (`docs/zones/tools.md`); both checks passed against this copy on 2026-11-23.
- `docs/plans/ui/phase3/words.md` is the list of sentences for states the app had no words for.
- `docs/plans/specs-intake/` holds every spec a teammate handed in, with its reviews.
- `docs/plans/demo/` holds the demo video, the flow chart of how rooms form, the text for Devpost, and the script that records a demo.

The whole outside folder as it stood, with the pictures that were not copied, is one archive attached to the GitHub repository, on the release named `handoff-2026-11-23`.

## How the work was done, and what of it is yours to keep

One person talked to one agent session, the lead. The lead wrote no code: it read specs, started builders in separate worktrees, ran the gate itself, started fresh read-only reviewers, sent findings back as fix rounds, and landed with `npm run land`. The procedure is `.claude/skills/spec-pipeline/SKILL.md` (mirrored for Antigravity in `.agents/skills/`), with `docs/REVIEW.md` and `docs/SPEC-INTAKE.md`. Which model did which job is in `docs/MODEL-ROSTER.md`.

It leaned on tools the first owner had: T3 Code (its `delegate_task` starts an agent in a worktree under a `.t3` folder), Claude Code, Antigravity, and Chromaphore, a browser on that machine which the agents drove for their trials and which `docs/KNOWN-ERRORS.md` names in several entries. Without them, read the procedure as a description of roles: someone builds on a branch, someone else who has not seen the builder's reasoning reads the diff, and nothing lands without the gate.

Some rules in `CLAUDE.md` and `docs/DECISIONS.md` were the first owner's way of working, not facts about the code. They are yours to keep or drop:

- Every question for the owner went on one page, the review queue, never into the thread. The page was built on the first owner's machine from `docs/plans/ui/phase3/queue.json` by `docs/plans/ui/phase3/make_gallery.py`, and a copy of it as it last stood is `docs/plans/ui/phase3/pictures/index.html`; the items still open when the project changed hands are listed in `docs/DECISIONS.md`, under "Open", and they are yours to decide now.
- Messages to the owner were kept to a few lines with no question in them.
- The owner approved every whole feature; fixes and minor changes landed without them.

Rules that are about the code and its safety are worth keeping whoever works on it. Some stood only in a file of the first owner's machine, so they are written here: confirm a cause before a fix that changes behaviour, and ship only instrumentation when nothing confirms it; say what each fix could break; a passing check proves nothing until it has been seen to reach the code it tests; stop only processes your own run started; and a plan or a record meant to last goes where it will not be lost, which is now `docs/plans/`. The mistakes that taught these are in `docs/plans/process-log.md`.

## With Claude Code and nothing else

The first owner asked, the day after the handoff, whether the way this was built would survive someone picking it up with plain Claude Code from this page. The lead's answer (2026-11-24), from reading what Claude Code loads and from one trial:

- **What is held by code survives whatever tool is used:** the gate (`npm run check`), the lint rules for the layers, the tokens and the rooms' seam, the tests, and `npm run land`, which lands only a tree the gate has passed.
- **What is held by words survives as far as they are read.** Claude Code loads `CLAUDE.md` by itself in every session, and offers the `spec-pipeline` skill from `.claude/skills/`. Until 2026-11-24 three things were not in either: the rule to confirm a cause before a fix, which stood only on this page; how to run the procedure's steps without the first owner's tools; and what to do about a review by another provider's model when there is only one provider. `CLAUDE.md` now has a section, "How work is done here", and the skill ends with "With Claude Code and nothing else".
- **One thing would have broken on the first day.** Claude Code makes its worktrees inside the checkout, in `.claude/worktrees/`, and one of them made the main checkout's gate fail on files that were not part of any change. The gate now leaves that folder alone (`540c6dd`).
- **What does not survive:** a builder and a reviewer on two different providers, unless the teammate has both; the review queue page; the browser the agents drove for their trials; and the habit, which nothing enforces. No hook stops an edit on `main`, and nothing on GitHub runs the gate. A check that GitHub runs on every push would be the one thing that makes the gate impossible to skip; it was put to the first owner on 2026-11-24 and is theirs, or the teammate's, to add.

## Small things worth knowing

- `zod` is imported by the app, and `apps/mobile/package.json` does not list it. It resolves through the workspace, since `packages/shared` and the server list it; a hub change would list it for the app too.
- A deploy empties every room on the link: all state is in memory.
- To record a demo video, `docs/plans/demo/record-hd.mjs` drives a headless Chrome's own screencast and encodes it; the paths in it are the first machine's. The stage it records is `docs/plans/demo/demo-stage-lineage-hd.html`, served from the app's `public` folder for the take and removed after.
- The agents' browser trials used made-up positions in the page address (`?lat=&lng=`) and a long random `?user=` for each tab. Never share a link with `user=` in it: everyone who opens it is the same person.
