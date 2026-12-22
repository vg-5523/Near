# proximity-chat

A mobile chat app that puts each user in a room with the people physically around them. The app is called Blip, and is to be a public website at blipapp.us before it goes to the app stores (Vrishin, 2026-12-22). Its package identifiers remain `proximity-chat` and `@proximity`.

**The project changed hands on 2026-11-23.** Its first owner handed it to a teammate through GitHub, with nothing but this repository. `docs/HANDOFF.md` is the page to start from: what exists, what is live, what is built and not landed, and what nobody has seen run. The records that used to be kept outside the repository are in `docs/plans/`.

**The foundation has landed** (`docs/specs/000-foundation.md`): the four workspaces and the gate `npm run check`; the wire protocol, the server skeleton and its test harness; the app skeleton with its connection, identity, position override, theme and wording; and the tools for parallel work, `npm run setup`, `npm run dev:start`, `npm run dev:stop` and `npm run land`. The app has run on two Android emulators (2026-11-14) and on the first owner's iPhone in Expo Go (2026-11-15), and the first owner reported three or more phones in one room working that day: `npm run dev:start -- --phone` serves a checkout to phones, and `npm run dev:start -- --emulator <serial>` opens it on an emulator (`docs/PHONES.md`). `docs/DECISIONS.md` lists what is still to be settled, under "Open".

**Nineteen specs are built on it** (`docs/specs/`): 001, the calculation that says which groups exist and its sandbox page; 002, rooms that last and messages; 003, the room's rough size; 004, names the server gives each member for each room; 005, polls a member asks the room; 006, a filter each person can switch off that hides listed words in what they read; 007, a limit on how often a member may send; 008, which treats a position the phone says is rougher than 500 m as no position; 009, voice memos, on for a checkout's own server and off on a published one; 010, silencing one person for oneself; 011, roughly how many people are about, for somebody with no room; 012, Shout, heard by the rooms near the sender's, on and off as voice memos are; 013, a pause that leaves every room; 014, a call sign such as "Kilo 7" for each room; 015, reactions, any emoji on a message by pressing and holding it; 016, a wave to the whole room; 017, how many messages a room had lately, for whoever comes in; 018, Light up, one colour on the screens of all who say yes, on and off as voice memos are; and 019, five ready-made polls. `docs/zones/rooms.md` is the place to start for anything about rooms, members or messages, and `docs/zones/mobile.md` for the app's side.

**On top of them, by 2026-11-15:** a look of its own for the room page at `/`, with the old page kept at `/plain` and a gallery of its scenes at `/gallery`; a room no wider than 1 km; a line in the chat when a poll opens; the app's tile mark; and the web build published on a host, where the server serves the page, a browser is asked for its position by its own call, a conversation is kept over a reload, and limits hold off a flood (`docs/DEPLOY.md`). The look was Lineage until 2026-12-19, when Vrishin chose Brickwork (`docs/DECISIONS.md`, under "Vrishin's"): its drawing is `docs/plans/ui/round3/final/` and its parts are in `apps/mobile/src/components/brick/`. `docs/plans/ui/phase4/plan.md` is the plan for Lineage.

## Who is who

- **The owner** started the project, refines the app's main function and keeps the work on track. Until 2026-11-23 that was one person, named "the owner" in every record; whoever continues from the handoff takes this part (`docs/HANDOFF.md`). They decide the stack, anything on the "needs the owner's word" list in `docs/PARALLEL.md`, any conflict between two specs, and anything about how rooms are formed.
- **A spec author** is a teammate who submits a feature spec. They answer product questions about their own spec, try the feature on their phone, and say when it is right. The owner approves every whole feature. A minor change to an existing feature, and a fix, land without the owner.
- **The lead** is the agent session a person is talking to. It owns the outcome: it reads the spec, starts every other agent, verifies their work, and lands it. Its procedure is the `spec-pipeline` skill in `.claude/skills/spec-pipeline/SKILL.md`.
- **Builders, stewards and reviewers** are agents the lead starts. A builder works in its own worktree and starts no agents. Stewards and reviewers are read-only.

## Read first

- `docs/HANDOFF.md`: where everything stood when the project changed hands, and what to read next.
- `docs/DECISIONS.md`: what has been decided, by whom, and what is still open. Read it before assuming anything about the product or the stack.
- `docs/TEAM-BRIEF.md`: the idea, how rooms work, and what a feature may count on. It is what teammates were told.
- `docs/PARALLEL.md`: the rules that keep several agents on one machine from damaging each other's work. Read it before starting a server, an emulator or a build, and before stopping any process.
- `docs/CONVENTIONS.md`: the code rules, each marked with what holds it.
- `docs/REVIEW.md`: how a change is reviewed, and the brief a reviewer is given.
- `docs/SPEC-INTAKE.md`: how a teammate's spec is read when it arrives, by reviewers and not by the lead, and the brief they are given.
- `docs/PLATFORM.md`: how a mobile app is built and checked from Windows machines with no Mac, and what that rules out.
- `docs/KNOWN-ERRORS.md`: every failure already hit, by its exact text. When something fails, search it first.
- `docs/specs/`: the specs. `docs/specs/SPEC-FORMAT.md` is the shape a teammate's spec takes.
- `docs/zones/`: what a fresh agent would get wrong in each part of the code. Read the one for the area you are about to change. One is written when a review finds something worth keeping.
- `docs/DEPLOY.md`: how the web build is hosted, what a public link exposes, and the limits on the published server. Read it before a deploy.
- `docs/MODEL-ROSTER.md`: which model builds, which reviews and which leads.
- `docs/plans/`: the plan for the look, the mockups it is measured against, the teammates' specs with their reviews, and the designs. `docs/plans/README.md` says what is there and how to read a path written before the handoff.

## The stack (decided by the lead, 2026-11-13; the owner delegated the choice)

TypeScript in strict mode everywhere, in one repository with npm workspaces. The app and server talk over socket.io. `docs/DECISIONS.md` has each choice and its reason.

| Folder | What it is |
|---|---|
| `packages/shared` | The wire protocol, the position type and distance function, and the room clustering calculations. Pure: no platform, no I/O, no clock. |
| `apps/server` | A small Node server: holds who is where, runs the clustering, routes chat. Its state is in memory. |
| `apps/mobile` | The Expo (React Native) app. It runs inside Expo Go on every phone, and as a web build. |
| `apps/sandbox` | A browser page of draggable dots that runs the same clustering calculation. It talks to no server. |

`docs/PLATFORM.md` has the reasons and the limits. The SDK is newer than any agent's training: read the installed packages' own types and that version's documentation, and do not write Expo code from memory.

## Layers

`packages/shared` is at the bottom and imports nothing of ours. `apps/server`, `apps/mobile` and `apps/sandbox` each import `packages/shared` and never each other.

## Where new code goes

| Adding | Goes in | Never in |
|---|---|---|
| a feature's messages, payloads and error codes | its own file in `packages/shared/src/protocol/`, named on one line of the index there | a type declared locally on one side |
| a rule about groups, positions or distance | `packages/shared` | a handler, a screen |
| a rule about who may see or do what | a domain module in `apps/server` | a handler, a screen |
| a feature's handling of its messages | its own handler file in `apps/server`, named on one line of the handler index | written inline in `main.ts` |
| a feature that follows rooms (who is in a room, who moved, which rooms ended, which messages were delivered) | `start.rooms` on the server (`apps/server/src/featureRooms.ts`), and `useFeatureState` on the app; `docs/zones/rooms.md` says how | an import from `apps/server/src/rooms/`, or `sendToUser` in a handler |
| a screen | its own thin route file under `apps/mobile/app/`, plus its hooks | logic or network calls in the render body |
| a colour, a size or a look | a token in `apps/mobile/src/theme/tokens.ts` | a raw value in a component |
| wording a user reads | the app's one wording module, from a typed code | a sentence sent by the server |
| an environment value | the one config module of that app | read anywhere else |
| something that cannot run in the web build | a component with a web stand-in beside it | a screen that breaks the web build |
| a one-off probe | `scripts/`, named `*.probe.ts` | a `*.test.ts` name |

A feature's protocol file, its server side and its app side change together in one branch.

## Hub files

Every `package.json`, the lockfile, the app config, the TypeScript, lint and format configs, and `apps/mobile/src/theme/tokens.ts`. Two branches cannot both change one of these cleanly.

A builder changes a hub file only when its brief says so. Otherwise it reports what it needs (a dependency, a config value, a token) and the lead orders that change on its own small branch, landed first. `docs/PARALLEL.md` has the rule.

## How work is done here

These held for everything on `main`, and none depends on one tool. The first two are the first owner's own rules, which stood in a file of their machine until the handoff (copied here by the lead, 2026-11-24). The next two are in `docs/PARALLEL.md` and `docs/REVIEW.md`, said here so that every session has them.

- **Confirm the cause before a fix that changes behaviour.** If nothing confirms it, ship only instrumentation, marked `DIAG(<id>)` so it can be deleted later, and say what would confirm it. Say what each fix could break.
- **A passing check proves nothing until you have seen it reach the code it is meant to test.** Read its output and the diff, not only the result. A new test is seen to fail with its rule broken.
- **Code reaches `main` only through `npm run land`,** from a branch in a worktree of its own, never by an edit or a commit in the main checkout. The land tool runs the gate on the exact tree that lands. The one exception is the lead's notes: changes to docs only, committed straight to `main` while no landing runs (the owner, 2026-11-13). Every code change on `main` came this way.
- **Whoever builds a change does not review it.** A review, when one is run (most large changes warrant one, and the choice is the lead's: the owner, 2026-11-21), goes to a fresh agent that is given the diff and the goal and none of the builder's or the lead's reasoning, and that writes nothing.
- **The procedure is the `spec-pipeline` skill** (`.claude/skills/spec-pipeline/SKILL.md`). It was written for the first owner's tools; its last section says how each step is done with Claude Code and nothing else.

Nothing but the gate is enforced by a tool: no hook and no remote check stops an edit on `main` or a skipped review. The rest holds as far as this file is followed.

## This machine is shared

Other sessions, other projects and the owner's own programs run here. That was written of the first owner's machine, and it is true of any machine where more than one checkout or agent works at once. The short form, with the rest in `docs/PARALLEL.md`:

- Stop a process only if your own run started it and recorded its id, or the owner named it. Never by name, port or command line.
- Use the ports of your slot. Never probe for a free port: on Windows two servers can bind the same one.
- Before trusting a result, confirm it came from your own server and your own app.
- A command of several steps stops at the first step that fails: begin it with `set -e`, or put `|| exit 1` after any step the next one depends on, a `cd` above all. Twice on 2026-11-24 the lead's did not: a probe meant for a throwaway copy ran in the main checkout after its `cd` failed, and a commit went ahead after the edit before it had failed (`docs/plans/process-log.md`).
- Nothing that spends money, installs system software, publishes, deploys, opens a tunnel, pushes to a remote or touches credentials without the owner's word.

## Done checklist (for a builder)

1. `npm run check` passes in your worktree, and you read its output: it ran tests, with a count above zero, and reached the code you changed.
2. Your report lists the files added, updated and removed, and says how the change was verified: what you ran and what it showed.
3. Your report says where the change actually ran: tests, the web build, an Android emulator, an Android phone, an iPhone. Anything that did not run is written as "not run on <platform>", never left out.
4. A behaviour change is named as one. A feature's protocol file and both sides of it changed together.
5. No hub file changed unless the brief said so, and nothing outside the brief changed.
6. Any screen you added or changed was looked at in the states agents forget: empty, loading, failed, one item, very many items, a long name, a long message, the keyboard open, no connection, location permission refused.
7. Code comments say what is, with no history, dates or names. Diagnostic code carries `DIAG(<id>)` and a row in `docs/diagnostics.md`.
8. Every failure you had to diagnose is in `docs/KNOWN-ERRORS.md` on your branch, and you told the lead about it when it happened.
9. The work is committed on your branch. Nothing is merged or landed.

## Working with people

- Ask a person only a product question: what the feature should do when the spec leaves it open, a behaviour change or deletion you are unsure of, approval to land, and anything that needs the owner's word. Ask the fewest you can, all at once, each with your recommendation.
- Never ask how to build it, which agents to use or in what order.
- Keep every message to the owner short: the answer or the result in a few lines, and no question in it. Every question to the owner goes on their review queue, the one page for everything that needs them, decisions and pictures alike, and each item there carries what they need to decide it without opening anything else: what it is, why it matters, the choices and what each leads to, and your recommendation. `docs/DECISIONS.md`, under "Open", says where the page is and how it is built. The thread gets one line when the queue changes. (The owner, 2026-11-13: long reports were going unread; 2026-11-14: "I will no longer address any questions written here. Only in the index website.") This was the first owner's way of working, and the page was on their machine: whoever continues keeps it or says otherwise (`docs/HANDOFF.md`).
- A spec's questions go to its author. A conflict between two specs, and anything about how rooms are formed, goes to the owner.
- When you write down a rule or a decision, say who made it and when. A default you chose is marked as yours. An approval given once is written as once.
