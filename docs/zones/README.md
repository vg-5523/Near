# Zone docs

A zone doc is the long-term memory of one part of the code. It holds what a fresh agent would get wrong and the code cannot tell it. (The idea and the shape are from the owner's NoDriver project.)

No zone doc exists yet, and none is written for its own sake. One is started when a review, or a failure, turns up something the next agent in that area needs to know (the lead's call, 2026-11-13: in a one-day build, a doc for code that is hours old would mostly restate it).

## Rules

- A zone is knowledge, not ownership. Two branches may work in one area; overlap is found by files, in git.
- Before building, the lead or a steward reads the zone docs for the areas a change touches, where they exist.
- When a reviewer names something a fresh agent would get wrong, it goes into that area's zone doc on the same branch as the code.
- Do not restate what the code holds: no lists of files, no counts, no limits copied from a constant.
- A past failure is told with what it taught, without a date, a name or a commit.
- An invariant names the test that proves it, or says "Proof: none".

## Shape

```markdown
# <Zone name>

One paragraph: what this part of the code is for.

## What it covers
Folders: ...
Not here: what a reader might expect to find here, and where it is instead.

## Invariants and contracts
- **The invariant, in one line.** Why it holds and what relies on it. Proof: <test>, or "none".

## What has gone wrong
- What happened, and what it taught.

## Reuse
What already exists here that a new change should use instead of writing again.

## How to verify
The exact tests to run, what must be looked at on a device, and what only a person can check.
```
