# Feature: Room polls

Author: Ethan Sisitsky. Date: 2026-11-14. Format version: 2.

*Revised 2026-11-14 from his answers of that day, the owner's decisions and the intake review. A line with no note after it is his original text. A note in brackets after a line says whose the change is. This file is what gets built.*

## In one sentence

A member asks the room a question with a few answers, and members currently in the room vote on it.

## Why it belongs in this app

The people answering are the people standing around you, so "is the dining hall line worth it?" gets a real answer from people who can see it.

## Rules

1. When a member creates a poll, it has a question and between 2 and `max_options` answers. The question has at most `question_max` characters and each answer at most `answer_max`. A blank question, a blank answer, or two answers the same, is refused. A question or an answer that holds a control character (a line break and a tab among them), a line or paragraph separator, or a character that sets the direction of the text around it is refused, as a nickname is. *[Ethan's, approved by the owner, 2026-11-15.]* *[The lengths, blank and repeated: Ethan's answer 1, 2026-11-14. The exact reading is default a.]*
2. When a room already has `max_open_polls` open polls, no member of it can create another.
3. When a member votes, they have one vote per poll and can change it until the poll closes.
4. When a poll has been open for `poll_length`, or its creator closes it, it closes and voting stops. Every member of the room at that moment is told the final count, once. *[The second sentence: the lead's default from the review, open to him.]*
5. When a member leaves the room, their votes on its open polls are removed.
6. When a member joins a room, they can vote on its open polls.
7. When two rooms merge, the open polls of a room carry on in the merged room, with the votes already cast, if every member that room had is in the merged room. Every member of the merged room can vote on them. *[The owner, 2026-11-14: an activity follows its players when they all land in one room, and never spans two rooms. The votes coming along: Ethan's answer 2. It replaces his rule that the polls of both rooms always stay open.]*
8. When a room splits, its open polls stay with the part that keeps the room's chat. Members who split off lose them. When a room ends and its members are not all in one same room afterwards, its open polls end with it and no final count is told. *[The third sentence: the owner's rule of 2026-11-14, as the lead reads it for a poll.]*
9. When the creator leaves the room, their poll stays open until `poll_length` is up.
10. When a member has a poll of theirs open in the room, they cannot create another there. *[Ethan's answer 3, 2026-11-14.]*
11. When one of these rules stops a member creating a poll, they are told which, and how long until it lifts. *[Ethan's reply, 2026-11-14, from his table.]*
    - The room has `max_open_polls` open polls: that the room is full of polls, and how long until a place is free. When a poll closes early and frees a place, the wait told updates at once, or goes if a place is now free. *[Ethan's, approved by the owner, 2026-11-15.]*
    - They already have a poll open: that they have one, and how long until it closes.
    - A question or an answer is too long, blank or repeated, or holds a character of rule 1's last sentence, or the answers are too few or too many: which, and the limit. *[The character: Ethan's, approved by the owner, 2026-11-15.]* *["Too few or too many": the lead's reading of his general rule.]*

## What a person can do, and what they are told

- Can do: create a poll, vote, change their vote, close a poll they created. A second press of "close" while the first is still going is ignored, with no "already closed" message. *[Ethan's, approved by the owner, 2026-11-15.]*
- Is told: each open poll in their room, with its question, its answers, who created it and its vote count per answer, as it changes; the final count when a poll closes; and, when a rule stops them creating a poll, which rule and how long until it lifts. A member is told the counts whether or not they have voted. *[The last sentence: his lean in "Open questions", taken as his answer.]*
- A poll's question and answers are covered by the reader's own cuss filter (spec 006, rule 6), open and closed polls alike, the reader's own poll included. *[The lead's note, 2026-11-14, as the second of the two features built.]*

## Cases

1. Given Ana and Ben are in a room of 2, when Ana asks "Pizza or tacos?" and Ben votes pizza, then both are told pizza 1, tacos 0.
2. Given a room of 180, when 120 members vote within 2 minutes, then every member is told a count that totals 120.
3. Given Cal voted "yes" in a poll, when Cal walks off and ends up in another room, then the "yes" count drops by 1 within `count_delay` of his leaving.
4. Given Dee arrives in a room with a poll open for 3 minutes, when she votes, then her vote is counted.
5. Given a room has 3 open polls and the first of them closes in 2 minutes, when Eli tries to create a fourth, then he cannot, and he is told the room is full of polls and that a place is free in 2 minutes.
6. Given room A (8 members, poll "Movie tonight?") and room B (5 members, poll "Best burger?" with 4 votes) merge, and all 13 are in the merged room, then both polls are open in it, "Best burger?" still has its 4 votes, and all 13 can vote on both. *[Rewritten for rule 7.]*
7. Given Fay has no room, then she cannot create or vote on any poll.
8. Given Gus and Hal vote on the same answer at the same moment, then the count rises by 2.
9. Given room B (5 members, one open poll) ends with 3 of its members placed in room A and 2 in room C, then B's poll ends for all 5 and none of them is told a final count. *[New, rule 8.]*
10. Given a room of 6 with an open poll parts into 3 and 3, then one half, drawn at random, keeps the room and its chat (`docs/specs/002-core-loop.md` rule 6c), and the poll stays with that half without the votes of the three who left; the three who left are told no poll, and no final count is told. Run once for each half. *[Rewritten for rule 8 and the owner's decision of 2026-11-14 that an exact half-and-half split keeps the room with one half.]*
10a. Given a room of 6 with an open poll parts into three groups of 2, so that the room ends, then the poll ends for all 6 and no final count is told. *[What case 10 held before, rule 8.]*
11. Given a room of 10 where all 10 voted on a poll, when 3 of them walk off together and are given a new room, then the 7 are told a count that totals 7, and the 3 are told no poll. *[New, rules 5 and 8.]*
12. Given Ana has a poll open that closes in 3 minutes, when she tries to create another, then she cannot, and she is told she has one open and that it closes in 3 minutes. *[New, rules 10 and 11.]*
13. Given Ben writes a question of 121 characters, then the poll is refused and he is told the question is too long and that the limit is 120. Given he writes the answers "Yes" and "yes", then it is refused and he is told two answers are the same. *[New, rules 1 and 11.]*
14. Given Ana's poll stands at 4 and 2 in a room of 9, when she closes it at 2:03, then all 9 are told a final count of 4 and 2, and a vote sent at 2:04 is refused. *[New, rule 4.]*
15. Given Ana creates a poll at 2:00 and leaves the room at 2:01, then the poll stays open, closes at 2:05, and the members then in the room are told its final count. *[New, rule 9.]*
16. Given Ana presses "close" on her poll twice before the first press is answered, then the poll closes once and she is told nothing more. *[Ethan's, approved by the owner, 2026-11-15.]*
17. Given Ben writes a question, or an answer, with a line break, a tab or a character that turns the text right to left in it, then the poll is refused and he is told which of the two holds it. *[Ethan's, approved by the owner, 2026-11-15.]*
18. Given Eli was told the room is full of polls and a place is free in 2 minutes, when Ana closes her poll early and a place is free, then Eli's notice goes at once; if the room is still full after the close, he is told the new wait at once. *[Ethan's, approved by the owner, 2026-11-15.]*

## Must not happen

- A member who has left still has a vote counted.
- One member's vote counting twice on the same poll.
- A poll from one room reaching a room it was never in, except by a merge under rule 7. *[The exception: the review.]*
- A poll open in two rooms at once. *[The owner, 2026-11-14.]*
- A phone being sent who voted for what. Only counts are sent. *[His "Reveals" line, made checkable: the lead's.]*

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| max_options | 4 (guess) | Most answers a poll can have |
| max_open_polls | 3 (guess) | Most open polls in one room |
| poll_length | 5 minutes (guess) | How long a poll stays open |
| question_max | 120 characters (Ethan's answer 1; the reviewer's guess) | Longest question |
| answer_max | 40 characters (Ethan's answer 1; the reviewer's guess) | Longest answer |
| count_delay | 2 seconds (the lead's default) | Most delay before a changed count is told |

## What it uses, keeps and reveals

- Uses: room membership.
- Keeps: each open poll and its votes, until it closes, ends with its room, or the room is empty. *[His text was "until it closes plus `poll_length`": see default d.]*
- Reveals: who created a poll. Not who voted for what. In a room of 2, and when one count drops as one member leaves, a vote can still be worked out. *[The last sentence: the review's finding.]*

## Limits check

No. It needs no account and no points.

## Cut line

Rules 1, 3, 4, 5. Leaves out merges, splits and the open-poll limit.

## Demo

Three phones in one room. One asks a question, two vote, all three see the count change, and one walks off so the count drops.

## Not in this spec

Betting on results (spec 15). Showing who voted for what. Polls that reach other rooms.

Added with the revision:

- Hiding listed words in a poll's question and answers. That is rule 6 of the Cuss filter, and whichever of the two features is built second adds it. *[Built with this feature, which was the second: see "What a person can do, and what they are told". The lead, 2026-11-14.]*
- What a mute or a block does to a poll. Reporting a member says, when it is built.
- Anyone but its creator taking a poll down.

## Open questions

- Should members see live counts before they vote? Lean yes. *[Taken as his answer: yes.]*
- With the owner, on the review queue: nothing can take a poll down before its time is up, so a poll about a named person stays in front of the room for `poll_length`. The build does not wait for it.
- The reviewer's three observations of 2026-11-14 on closing twice, on control and direction characters, and on the "room full" wait after an early close are settled by rule 1's last sentence, rule 11, "What a person can do" and cases 16 to 18. *[Ethan's, approved by the owner, 2026-11-15.]*
- For Ethan, the reviewer's observations of 2026-11-14 on polls through the merges and even splits of `docs/specs/002-core-loop.md` rule 6c, with no change made:
  - When the half of an evenly split room that holds the keeper walks into an older room, the poll ends for all four if both halves are freed at one calculation, and is carried into the older room with the walkers' votes if those who stayed were freed a calculation earlier.
  - In a crossing over two calculations, the first to cross lose their votes and see the poll vanish, then get it back when the last one arrives. That shows more now that they keep their conversation through it.

Defaults the lead set so that nothing blocks. Each is open to Ethan.

- **a. Length, blank and the same.** Characters are counted the way the app already counts a message's length (Unicode code points, as the core spec's rule 11 does). Spaces at the start and end of a question or an answer are dropped first. Tabs and line breaks at the start and end are dropped with them; one left inside the text is refused under rule 1, and a text of only them is blank. *[The lead's call, 2026-11-15: a phone's keyboard can leave a line break at the end, and Ethan's words are about characters in the text.]* Blank means nothing is left. Two answers are the same when they match after that with capitals ignored, so "Yes" and "yes " are the same. *[The lead's correction, 2026-11-14, after review: when telling blank and same, characters a person cannot see are dropped as well, wherever they are: the soft hyphen (U+00AD), the zero-width space, non-joiner and joiner (U+200B to U+200D), the word joiner (U+2060) and the byte-order mark (U+FEFF). So a question of only those is blank, and "a" and "a" with a zero-width space after it are the same. The text kept and shown is the one sent, with only the spaces at its ends dropped.]*
- **b. Whose vote counts.** A vote counts for as long as its member is a member of the room, app open or closed. So a vote can stay counted for up to 30 minutes after its member closed the app.
- **c. Changing a vote.** A member can move their vote to another answer. They cannot take it back to no vote.
- **d. A closed poll.** The final count is told once, to the members in the room when it closes. A person who arrives later is not told closed polls. Nothing of a closed poll is kept on the server. A phone that was told a final count goes on showing it for `poll_length` after the close, until the look says otherwise.
- **e. More than `max_open_polls` after a merge.** A merged room may hold more open polls than the limit. Nobody creates another until fewer than `max_open_polls` are open. "How long until a place is free" is counted to the moment when that would be true if no creator closed one early.
- **f. One poll at a time, counted by room.** Rule 10 counts polls open in the room the member is in. A poll left open in a room they have left does not count. If they come back while it is open, it is theirs again and they can close it.
- **g. Too late.** A vote, or a request to close, that arrives after the poll closed is refused, and the member is told the poll has closed.
- **h. "Every member that room had" in rule 7.** Read strictly: the members the room had just before the merge, app open or closed, are all in the merged room just after it. If one of them is placed elsewhere, or has no room, at that same moment, that room's polls end under rule 8. A member who left earlier is an ordinary leaver under rule 5 and does not count. The softer reading, not taken: the polls go with the room that took more than half.
- **i. The older room in a merge.** Its members do not move, so rule 7 always holds for its polls.
- **j. The creator's name.** A poll shows its creator by the name they have in the room now. If a merge gives them a new name, the poll shows the new one.
- **k. Which stop is told when several apply.** The first of these: the member has no room; they have a poll open; the room is full; the question; the answers.
- **l. "As it changes".** A changed count is told within `count_delay`. Several votes in that time may be told together.


Accepted for now: the lead's notes, 2026-11-14, from the review of the build. Each is how the build behaves; each is open to Ethan.

- Only members whose app is connected when a poll closes are told its final count. A member in the room with the app closed is told nothing of it.
- The wait in rule 11 ("how long until it lifts") is worked out on the phone, from the open polls it was last told and the server's time in its welcome. It is shown counting down while the notice is on screen, and the notice goes once the wait has passed. It is worked out again each time the phone is told the room's polls, so an early close changes it at once. *[Ethan's, approved by the owner, 2026-11-15.]* It is only ever shortened or dropped: a wait later than the one told means a place was free in between, as when the phone was not told while a poll closed on its timer and another opened, and the notice goes. *[The lead's call, 2026-11-15, from the review.]*
- A closed poll's final count is shown inside the polls panel, which starts hidden. A member who never opens the panel does not see it.
- Having no room is refused with the same code as naming the wrong room, so a reply never says whether a room exists (the rooms zone's rule). The phone says "your room changed before the request arrived" for both.
- A member can open and close polls in a loop with no pause between. Each round costs every member of the room three sends (the new poll, the final count, the poll gone). The spec sets no limit on this.
- A poll's id is its room's id and that room's own count of polls (`<room id>.<n>`), so it says nothing of polls opened in other rooms. A poll keeps its id when a merge carries it, so the merged room's members learn the ended room's id and how many polls had been opened in it by then.


Changed for whoever tries it: the lead's notes, 2026-11-14, from the second round of the build.

- A poll's id changed shape in this round. An app bundle from before it cannot read the new ids, so a phone must reload the app after the server is updated.
- The longest answer the phone may send is 200 characters on the wire. An answer over `answer_max` (40) and up to 200 characters is refused as too long, with its limit; one of 201 to 500, or more, is refused as an invalid request, with no limit named.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: yes.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes, the settings are guesses to tune. *[Added: the lead's defaults a to l are marked, and are his to overturn.]*
