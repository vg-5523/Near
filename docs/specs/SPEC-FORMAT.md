# Feature spec format

Version 2, 2026-11-14. How a teammate's feature spec is laid out. The agent that builds features reads specs in this shape, so a spec that follows it gets built without a round of questions.

Version 1 was 2026-11-13. Version 2 is the lead's, at the owner's request, after the first three specs came in: each followed the template and each still had a part that could not be built. What changed is marked "new" below, with the mistake it answers.

The newest copy is `docs/specs/SPEC-FORMAT.md` in the repository. Read `TEAM-BRIEF.md` first: this file assumes it.

## The rules of the format

- **Not already there (new).** Read the brief's "Already built, or being built" and try the app first. One of the first specs asked, rule for rule, for what the app already did.
- **Function only.** Say what the app does, what a person can do, and what a person is told. Say nothing about screens, layout, colours or wording. Looks come in a later round.
- **No how.** No libraries, databases, code or data structures.
- **One feature per spec.** Everything above "Cases" fits in about 300 words. If it does not, it is two features: cut one. New: if your one sentence needs "and" or a semicolon to join things a person could want separately, it is two specs. Two of the first three were.
- **Use the brief's words:** room, member, user, position, "has no room". Do not rename them.
- **Every number is a setting** with a name and a starting value, so it can be tuned without rewriting the spec. New: a setting is a number, or a choice, that one of your rules uses and that someone might tune: a distance, a count, a length of time. The sizes of the rooms in your examples are not settings. If no rule has a number, leave the table empty.
- **Every rule can be checked (new).** A rule that takes judgement to check, such as "leaves out off-topic chatter" or "rejects an inappropriate name", cannot be built or tested. Say exactly what decides: a fixed list, a count, a limit. If only an AI or another outside service could decide it, the brief's "cannot do today" list applies: ask the owner before you write it up.
- **A case is an example, not a rule said again (new).** It has real values and one result a test can check: who is where, what they do, and exactly what happens. "Given a user has no room, when the rules give them one, then the app shows it" repeats a rule. "Ana and Ben are 20 m apart with no room; within one update each is told they are in a room of 2" is a case.
- **Leave out what is true of every feature (new).** "Does not change how rooms are formed", "does nothing while the app is closed" and "does not reveal positions" are the brief's rules already. "Must not happen" is for what your own feature could plausibly do wrong.
- **A spec never changes who ends up in which room.** If your idea needs that, it is not a feature spec: take it to the owner.
- **Nothing about one person's whereabouts (new).** A feature may say something rough about the room as a whole. It may not tell one person how far away, or which way, another is: even a rounded distance can be used to find someone.
- **Mark every guess** as "(guess)". An honest guess costs nothing. A hidden one costs a rebuild. New: then go through the guesses and answer the ones that are yours to decide. A spec whose rules are all guesses has no author.

## For your LLM

Paste this block, the whole team brief, and the template below into your LLM, then describe your idea.

```text
You are helping me write a feature spec for an app being built in one day.
I have pasted the team brief and the spec format. Follow both exactly.

1. First check the brief's list of what is already built or being built.
   If my idea, or most of it, is on that list, say so plainly and stop.
2. Then test my idea against the brief's questions for choosing a feature
   and its list of things that follow from how rooms work. If it fails any
   of them, say so plainly and offer the smallest version that passes, or
   tell me to pick something else. Do not soften this: a feature that does
   not fit costs time we do not have.
3. Then ask me everything you need in one batch of at most five questions.
   Do not assume an answer I have not given. If I skip a question, ask it
   again before you write: a spec that is mostly guesses is not finished.
4. Then write the spec under exactly the template's headings, in order.
5. Function only. No screens, layout, colours or wording. No technology.
6. Use the brief's words for things and do not rename them.
7. Do not change how rooms are formed. If my idea needs that, stop and tell
   me to talk to the owner.
8. One feature only. If my one sentence needs "and" to join two things a
   person could want separately, tell me it is two specs and ask which one.
9. Keep everything above "Cases" under about 300 words. If it will not fit,
   the feature is too big: propose what to cut.
10. Do not pad. No rule that repeats the brief (rooms are not changed, the
    app does nothing while closed). No case that repeats a rule in other
    words: every case has real values and one result a test can check. No
    setting that is not a number or choice one of my rules uses. A shorter
    spec is a better one.
11. Every rule must be checkable without judgement. If a rule needs someone
    or something to judge (what is spam, what is rude, what is useful), ask
    me exactly what decides it. If only an AI or an outside service could,
    tell me the idea needs the owner's yes before I write it up.
12. Never let the feature tell one person how far away, or which way,
    another person is, even roughly.
13. Write "(guess)" after anything you filled in without my saying it.
14. Finish with the hand-in checklist, each line answered yes or no, and
    answer "no" where it is no.
```

## The template

```markdown
# Feature: <name>

Author: <your name>. Date: <today>. Format version: 2.

## In one sentence
What the feature does. One thing.

## Why it belongs in this app
One or two sentences: how it depends on a room being the people around you.

## Rules
Numbered. Each is one statement that can be checked without judgement:
"When <something happens>, <the app does this>."
Only rules of this feature: nothing the brief already says of every feature.
1. ...

## What a person can do, and what they are told
- Can do: the actions a person takes in the app, as plain verbs.
  "Nothing" is a fine answer. "Keep the app open" is not an action.
- Is told: the information the app gives them, and when.
Right: "Each member is told how many members the room has."
Wrong: "A counter in the top bar."

## Cases
Numbered examples with real values. Each becomes a test, so each needs
people, places or numbers, and one result that can be checked.
1. Given <situation>, when <event>, then <result>.
Cover at least:
- the normal case
- a room of 2, and a very large room
- the room changing in the middle: someone joins, someone leaves,
  the person ends up in a different room
- a person with no room
- two people doing it at the same moment, if that can happen

## Must not happen
What this feature could plausibly do wrong.
- ...

## Settings
A number or choice that one of the rules uses. Empty if there is none.
| Name | Starting value | What it controls |
|---|---|---|

## What it uses, keeps and reveals
- Uses: which of position, room membership and messages it needs.
- Keeps: what it has to remember, and until when (until the person leaves
  the room, until the room is empty, or longer).
- Reveals: anything about one person that other people get to see.

## Limits check
Does it need anything on the brief's "cannot do today" list, an AI or
another outside service, or anything remembered after a restart?
"No" is the best answer. If yes, say what.

## Cut line
If only part of this could be built, which rules are the least that is
still worth having? Give their numbers. It must leave something out.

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

1. It is not on the brief's list of what is built or being built.
2. The one sentence covers the whole feature, and it is one feature.
3. Every rule can be checked without judgement, and every number a rule uses is in Settings.
4. Nothing about screens, layout, colours, wording or technology.
5. Every case has real values and one result a test can check, and the cases cover a room of 2, a large room, the room changing in the middle, and a person with no room.
6. It does not change who ends up in which room, and it tells nobody how far away or which way another person is.
7. It needs nothing from the "cannot do today" list, and no AI or outside service.
8. The cut line leaves something out.
9. Every guess is marked, and the ones that were mine to decide are decided.

Hand the finished spec to the owner as a Markdown file or as pasted text.
