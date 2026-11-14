# Feature spec format

Version 1, 2026-11-13. How a teammate's feature spec is laid out. The agent that builds features reads specs in this shape, so a spec that follows it gets built without a round of questions.

This format will change as we learn what works. The newest copy is `docs/specs/SPEC-FORMAT.md` in the repository. Read `TEAM-BRIEF.md` first: this file assumes it.

## The rules of the format

- **Function only.** Say what the app does, what a person can do, and what a person is told. Say nothing about screens, layout, colours or wording. Looks come in a later round.
- **No how.** No libraries, databases, code or data structures.
- **One feature per spec.** Everything above "Cases" fits in about 300 words. If it does not, it is two features: cut one.
- **Use the brief's words:** room, member, user, position, "has no room". Do not rename them.
- **Every number is a setting** with a name and a starting value, so it can be tuned without rewriting the spec.
- **A spec never changes who ends up in which room.** If your idea needs that, it is not a feature spec: take it to the owner.
- **Mark every guess** as "(guess)". An honest guess costs nothing. A hidden one costs a rebuild.

## For your LLM

Paste this block, the whole team brief, and the template below into your LLM, then describe your idea.

```text
You are helping me write a feature spec for an app being built in one day.
I have pasted the team brief and the spec format. Follow both exactly.

1. First test my idea against the brief's three questions and its list of
   things that follow from how rooms work. If it fails any of them, say so
   plainly and offer the smallest version that passes, or tell me to pick
   something else. Do not soften this: a feature that does not fit costs
   time we do not have.
2. Then ask me everything you need in one batch of at most five questions.
   Do not assume an answer I have not given.
3. Then write the spec under exactly the template's headings, in order.
4. Function only. No screens, layout, colours or wording. No technology.
5. Use the brief's words for things and do not rename them.
6. Do not change how rooms are formed. If my idea needs that, stop and tell
   me to talk to the owner.
7. Keep everything above "Cases" under about 300 words. If it will not fit,
   the feature is too big: propose what to cut.
8. Write "(guess)" after anything you filled in without my saying it.
9. Finish with the hand-in checklist, each line answered yes or no.
```

## The template

```markdown
# Feature: <name>

Author: <your name>. Date: <today>. Format version: 1.

## In one sentence
What the feature does.

## Why it belongs in this app
One or two sentences: how it depends on a room being the people around you.

## Rules
Numbered. Each is one statement that can be checked:
"When <something happens>, <the app does this>."
1. ...

## What a person can do, and what they are told
- Can do: the actions, as plain verbs.
- Is told: the information the app gives them, and when.
Right: "Each member is told how many members the room has."
Wrong: "A counter in the top bar."

## Cases
Numbered examples with real values. Each becomes a test.
1. Given <situation>, when <event>, then <result>.
Cover at least:
- the normal case
- a room of 2, and a very large room
- the room changing in the middle: someone joins, someone leaves,
  the person ends up in a different room
- a person with no room
- two people doing it at the same moment, if that can happen

## Must not happen
- ...

## Settings
| Name | Starting value | What it controls |
|---|---|---|

## What it uses, keeps and reveals
- Uses: which of position, room membership and messages it needs.
- Keeps: what it has to remember, and until when (until the person leaves
  the room, until the room is empty, or longer).
- Reveals: anything about one person that other people get to see.

## Limits check
Does it need anything on the brief's "cannot do today" list, or anything
remembered after a restart? "No" is the best answer. If yes, say what.

## Cut line
If only part of this could be built, which rules are the least that is
still worth having? Give their numbers.

## Demo
How you would show it in 30 seconds, and with how many phones.

## Not in this spec
What you are deliberately leaving out.

## Open questions
What you have not decided, and which way you lean.

## Depends on
Other features this needs, if any. "None" is the best answer.
```

## Hand-in checklist

Each line is yes or no. A "no" is not a failure, but say why.

1. The one sentence covers the whole feature.
2. Every rule can be checked, and every number is in Settings.
3. Nothing about screens, layout, colours, wording or technology.
4. The cases cover a room of 2, a large room, the room changing in the middle, and a person with no room.
5. It does not change who ends up in which room.
6. It needs nothing from the "cannot do today" list.
7. The cut line names the least that is worth building.
8. Every guess is marked.

Hand the finished spec to the owner as a Markdown file or as pasted text.
