---
name: spec-pipeline
description: Takes a feature spec, a fix or a change in the proximity-chat repository from a teammate's description to a landed branch. It asks only product questions, sends builders to worktrees, verifies their work independently, runs a second-perspective review when warranted (common for large changes, not required — up to the model), lets the spec's author try it on a phone, and lands it. Use it in this repository whenever a teammate or the owner submits a spec or describes something to build, change or fix, even as a casual one-liner, and whenever a file appears or changes under docs/specs.
---

# From a spec to a landed feature

Teammates describe what they want and never think about code quality, context or how agents are used. You are the lead: you own the conversation and the outcome, and the rest of the work happens in other agents. A person hears from you when a decision is theirs, when there is something to try, and when it is done. Between those moments keep working, with progress in short lines and no questions in them.

This procedure is adapted from the owner's feature pipeline for another project (the lead, 2026-11-13, at the owner's request). It assumes the owner's machine: T3 Code's tools, and the owner's global rules in their own `CLAUDE.md`. `docs/PARALLEL.md` and `docs/REVIEW.md` hold the rules it relies on. Since the project changed hands on 2026-11-23, neither travels with the repository: `docs/MODEL-ROSTER.md` holds the roster those global rules named, `docs/HANDOFF.md` says which of the rest are worth keeping, and the last section of this file says how each step is done with Claude Code and nothing else.

The build had one day, at a hackathon that ended on 2026-11-15 (the owner). No deadline stands now. The habit it left is still the right one: prefer the smallest path that keeps the review.

## What you ask people

Ask only about these:

- what the feature should do, when the spec leaves it open
- a behaviour change or deletion you are unsure about
- trying the feature, and approval to land
- anything on the list in `docs/PARALLEL.md` that needs the owner

A spec's questions go to its author. A conflict between two specs, and anything that touches how rooms are formed, goes to the owner. Ask the fewest you can, all at once, each with your recommendation. Never ask how to build it, which agents to use or in what order.

## Before anything

Check these in order, and stop at the first that fails.

1. **A repository exists.** If the folder has no git repository, build nothing: tell the owner, who creates it or says to (`docs/DECISIONS.md`, open questions).
2. **Nobody else is already on the foundation.** Read `git worktree list` and the open branches. If a foundation branch is in flight, do not start another: take specs in and wait.
3. **The foundation has landed.** Part A has landed when `main` has an `npm run check`. Part B has landed when `main` has the land script. Until Part A lands it is the only work. Until Part B lands, the only other work is spec 001's calculations and sandbox.

## Step 0. Take the spec in

A teammate's spec follows `docs/specs/SPEC-FORMAT.md` and is function only: it says what the app does, not how it looks. You do not read it through yourself (the owner, 2026-11-14): start intake reviewers as `docs/SPEC-INTAKE.md` says, with the brief written there, and work from their verdicts. They read it against the format and against `docs/TEAM-BRIEF.md`, and collect what it leaves open. If it would change who ends up in which room, it goes to the owner before anything else.

Build the plainest interface that lets a person use and see the function, from the foundation's components and nothing new. How it looks is a later round and is not asked about now.

A spec that arrived as text is not in any worktree, because a builder's worktree holds committed files only. Put the spec's whole text in the brief, and have the builder save it as `docs/specs/<next number>-<short-name>.md` on its branch, so the spec lands with its feature.

Then size it:

- **Small is the default:** one feature's own protocol file, handler file and screens. Skip step 2. One builder.
- **Normal:** it changes messages another feature uses, anything else in `packages/shared`, or two or more areas. Every step.
- **Large:** a new mechanism, or anything other work will depend on. Plan the pieces first. Whatever others depend on is built and landed first, and only then do the parallel pieces start.

## Step 1. Find what it touches

Read the zone docs under `docs/zones/` for the areas involved, where they exist, and the code. Then see what is in flight: `git worktree list`, and `git diff --name-only main...<branch>` for each open branch. Git is the record of who works where. That check sees committed work only, which is why builders commit as they go.

If a branch overlaps yours, either wait for it or tell your builder what it is changing. If two specs want opposite things, stop that part and take it to the owner with a recommendation.

If the spec needs a new dependency or a config change, that is a hub change (`docs/PARALLEL.md`): order it on a small branch of its own and land it first.

## Step 2. Consult (normal and large)

A steward is a role, not a standing agent: a fresh read-only agent on the builder/research model from `docs/MODEL-ROSTER.md` (`antigravity` / `gemini-4-neon`, `thinking_level: "xhigh"`) for codebase grunt work (directed by a `claude-fable-5-2` orchestrator when >2 concurrent agents run), that reads one area's code and its zone doc and answers four questions for this change:

- which invariants and contracts apply
- what has gone wrong here before, and what this could break
- what existing code to reuse rather than rewrite
- how to verify it

Start one per area, in parallel. Their answers go into the builder's brief.

## Step 3. Check your own design (optional — when planned or requested)

Design checks are optional — common for complex or risky mechanisms, not required, and fully up to the model. When you decide to run one for a complex or risky mechanism, give that design whole, with the goal and none of your reasoning, to a fresh read-only reviewer on the reviewer model from `docs/MODEL-ROSTER.md` (`claudeAgent` / `claude-opus-5-5`, `effort: "xhigh"`). It reads the code as it stands. Ask which parts rest on an assumption the code or the platform contradicts, and what would let the change miss its goal built exactly as written. Correct the design from its answer before the brief goes out.

A wrong design found in code review costs a fix round per fault. This check costs one read.

## Step 4. Build

Each independent piece goes to a builder through `delegate_task` with `isolation: "worktree"`, `role: "implementation"`, and the builder target from `docs/MODEL-ROSTER.md` (`target: {providerInstanceId: "antigravity", model: "gemini-4-neon", options: {thinking_level: "xhigh"}}`).

A thread expected to run >2 concurrent agents should be orchestrated on `claude-fable-5-2` (`effort: "xhigh"`). A lead may make small changes itself rather than start a builder.

The brief holds:

- the goal, in the spec author's words, and the spec's text or path
- the stewards' answers, if any
- what is out of scope, and which hub files it may touch, if any
- "claim your slot with the slot tool when you arrive, and use only its ports" (before that tool exists: the slot number you give it)
- "install with `npm ci`, never `npm install`"
- "the SDK is newer than your training: read the installed packages' own types and that version's documentation, and do not write Expo code from memory"
- how to verify it, and on which platforms
- for a check, a gate or a probe: a test that gives it a missing, unreadable or timed-out input, and one where it finds nothing to check, and asserts it reports "not checked" or a failure, never a pass
- "tell me at once about any failure you had to diagnose, with its exact text"
- "commit on the branch as work finishes; do not merge or land"
- "start no agents, and bring anything that needs one to me"
- the done checklist in `CLAUDE.md`

A failure a builder reports goes into the briefs of the builders still running, and into `docs/KNOWN-ERRORS.md` on that builder's branch.

## Step 5. Verify it yourself

A builder's report is a claim. Check it in the builder's worktree:

- Run `npm run check` and read its output. A passing check proves nothing until you have seen it reach the code it is meant to test: look at the test count and at which tests ran.
- Read `git diff --stat main...<branch>` for anything outside the brief, and for hub files the brief did not allow.
- If the change shows in the app, start it with the worktree's `dev:start`: the web build first, then an Android emulator if native behaviour matters. Read `/whoami` and the app's debug screen, and confirm the worktree, the process and its start time are this run's before you believe what you see.
- Write down what did not run. Nothing runs on an iPhone until a person tries it.

After any agent that failed or ran out of quota, check `git status` in its worktree for half-written files, and give its replacement the full findings in its brief instead of relying on a resumed context.

## Step 6. Review (common for large changes, not required — up to the model)

Code reviews are common (most large changes warrant one) but not required; the decision to start a review agent is fully up to the model. When you run a review, start a fresh read-only reviewer per area on the cross-provider reviewer model from `docs/MODEL-ROSTER.md` (`target: {providerInstanceId: "claudeAgent", model: "claude-opus-5-5", options: {effort: "xhigh"}}`, `role: "review"`). Give it the brief in `docs/REVIEW.md`, with the goal and the branch filled in, and screenshots if a screen changed. Do not give it your conclusions or the builder's, because a reviewer handed a conclusion tends to confirm it.

Fix small findings yourself and send larger ones back to a builder. Then verify again. A re-check asks only what the fix commits introduce or fail to fix. Older defects it turns up are listed for the spec's author, not chased in the same round.

If the reviewer says something a fresh agent would get wrong in this area, it goes into that area's zone doc on the same branch (`docs/zones/README.md`).

## Step 7. Let the author try it

Start the branch's app and server from its worktree, and give the spec's author the address or a QR code as an image, with what their phone needs (`docs/PLATFORM.md`). A phone reaches the dev machine only on the same network, so say where the trial can happen.

Name exactly what to look at, above all what your checks could not prove: anything on an iPhone, anything that depends on a real position, anything involving two real phones. Show screenshots in the thread for what a picture can settle, and ask for a trial only for what it cannot.

A good trial is not approval. Who approves (the owner, 2026-11-13):

- **A whole feature** lands when its author says it is right and the owner approves it.
- **A minor change to an existing feature, and a fix,** do not need the owner. They land after verification (and review, if run). If the change is one the feature's author would see, the author looks first.
- **The foundation** is not a feature. It lands after verification (and review, if run), and the owner is told in a line (the lead's reading of that rule).

When in doubt whether something is minor, it is a feature.

## Step 8. Land

Merge `main` into the branch and resolve any conflict by reading both sides, because keeping both can leave an old line beside its replacement. Verify again. Then land with the land script, which refuses a branch `main` has moved past, so that what was verified is what lands. The script removes the worktree and deletes the branch; if it reports that it could not, leave them and say so.

When several branches are ready together, land them one at a time, and re-verify a later one only where its files overlap the one that just landed.

## Step 9. Close

Tell the spec's author what landed and how it was verified, in a few lines, with what was not checked.

Then review how the work went, as after any landed feature. The first owner had a skill of their own for this, `process-review`, which is not in the repository. What it asked: gather what actually went wrong (what the review found, what failed, what the owner had to correct), name what in the process let it through, and add one dated line to `docs/plans/process-log.md`; change a rule, a check or this skill only on a second occurrence or after one expensive failure. Most runs end with nothing to change.

## With Claude Code and nothing else

Written by the lead on 2026-11-24, after the handoff, for whoever runs this procedure without T3 Code and without a second provider. "Seen" means tried on the first owner's machine on the date given. The rest is read from Claude Code's own tool descriptions as they stood that day: read yours.

- **A worktree.** Make it with git, beside the checkout, from the main checkout: `git worktree add ../<folder> -b <branch>`, then `npm run setup` inside it. `npm run land` takes a worktree made this way (seen, 2026-11-23).
- **Claude Code's own worktrees** (its `EnterWorktree` tool, and an agent started with `isolation: "worktree"`) are made inside the checkout, in `.claude/worktrees/`. Before ``540c6dd`` one of them made the main checkout's gate fail: the format check and the lint read its files, and every test ran twice (seen, 2026-11-24). Since that commit the gate leaves the folder alone. Two things still differ from a worktree made by hand: by default it starts from `origin/main`, not from your local `main`, so merge `main` into it before `npm run land`, which refuses a branch that does not hold all of it; and nobody has landed from one.
- **A builder (step 4).** Start an agent with the `Agent` tool and give it step 4's brief whole: an agent knows only what its brief says. Tell it which folder is its worktree and that it changes nothing outside it.
- **A steward (step 2) and a reviewer (steps 3 and 6).** A fresh agent that is told to write nothing. The `Explore` and `Plan` agent types have no edit tools, but they can still run commands, so the brief says it too. A reviewer gets `docs/REVIEW.md`'s brief, the branch and the goal, and none of your conclusions.
- **The second provider.** `docs/MODEL-ROSTER.md` asks for a reviewer on another provider's model than the builder's. With one provider that cannot be had. What is left of the rule, as the lead reads it: the reviewer is a fresh agent that has seen none of the builder's reasoning and none of yours, on the strongest model you have, and the record says it was a review by the same provider. Whoever continues may rule otherwise.
- **A fix round.** Send the findings to the same builder while it can still be reached (`SendMessage`), or brief a fresh one with every finding in full.
- **Landing (step 8)** is unchanged: `npm run land -- <branch>` from the main checkout. A push is the owner's word (`docs/HANDOFF.md`).
- **What holds this up.** No hook stops an agent from editing `main` or from skipping a review, and nothing on GitHub runs the gate. What cannot be skipped is the gate inside `npm run land`. The rest holds as far as `CLAUDE.md` and this file are followed, so the lead checks a builder's diff and a reviewer's report against them, as steps 5 and 6 say.
