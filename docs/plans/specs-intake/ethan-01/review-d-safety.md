# Intake review D: Cuss filter (10), Reporting a member (11), Private threads (17)

An intake reviewer's report, 2026-11-14, by an agent the lead started, under the brief in `docs/SPEC-INTAKE.md`. It covers three of the 20 specs in `docs/plans/specs-intake/ethan-01/specs.md`. Every recommendation is the reviewer's. None is a decision.

| Spec | Verdict | Size | Waits on |
|---|---|---|---|
| 10 Cuss filter | Ready once the author answers (4 questions) | Small, and app only | The author: the word list itself, and three definitions |
| 11 Reporting a member | Ready once the author answers (5 questions), for rules 1 to 4 and 6 held in memory. Rule 5 is the owner's. | Normal. Ordered as large, because specs 1, 2, 3 and 17 lean on it | The author: 5 questions. The owner: a mute stored through a restart, and whether a vote nobody reads is the app's protection |
| 17 Private threads | The owner decides first | Large, and behind specs 11, 13 and 14 | The owner: whether private contact between two members is in the app at all |

## Three things the owner most needs to hear

1. **Reporting, as written, protects nobody where the other specs count on it.** A report is one vote. Three votes from members of the same room within 10 minutes stop the reported member from sending for 15 minutes. Nobody reads a report, nothing already said is taken back, and a mute cannot happen in a room of 2 or 3 or inside a private thread. A person is known to the server only by a random id their own app makes, so one person with three browser tabs can cast all three votes and silence anyone, and a muted person comes back as someone new by clearing the app's data. Message tags (3) and Private threads (17) both say reporting covers abuse. It does not. What would: a block that one person applies alone, and a person who reads reports.
2. **Private threads is the direct message the brief rules out, with no consent and no record.** A member opens one with any other member of the room without their agreement (the spec leans that way). Only the two see it, it goes on after one of them has left the room, and its messages are erased when it ends. The spec chooses not to know ages. So an adult can write privately to a 14-year-old who is physically nearby, and nothing is left to show what was said. My recommendation: not today. If ever: asked and accepted first, only while both are in the room, with a one-person block, and with a reported thread kept for someone to read.
3. **The specs credit the owner with decisions the record does not hold.** In these three: that direct messages were approved against the brief, that adults and under-18s are not kept apart, that a mute is stored through a server restart, and its 15 minutes. `docs/DECISIONS.md` has none of them, and says of points, which a private thread is paid in: "Nothing of it is decided or built." Each spec also names its author as "(owner)". The owner should confirm or strike each of these, in one pass.

## How this was checked

**Read** means I read it today in the file named. **Inferred** means it follows from what I read and was not run. I ran nothing.

Read in full: the specs file; in the repository, `CLAUDE.md`, `docs/TEAM-BRIEF.md`, `docs/specs/SPEC-FORMAT.md`, `docs/DECISIONS.md`, `docs/PLATFORM.md`, `docs/specs/002-core-loop.md`, `003-room-welcome.md` and `004-room-names.md`, and `docs/zones/rooms.md`, `mobile.md` and `server.md`.

Code read, each because a rule depends on it:

- How a person is identified (spec 11's "different members" and "tied to the phone"): `apps/mobile/src/lib/userId.ts`, `identity.ts`, `addressParams.ts` and `storage.ts`; `packages/shared/src/protocol/connection.ts` and `common.ts`; the top of `apps/server/src/rooms/roomStore.ts`.
- What a message goes through (spec 11's mute): `packages/shared/src/protocol/messages.ts`, `apps/server/src/rooms/messageRefusal.ts`.
- Where a message's text is drawn (spec 10): `apps/mobile/src/screens/ChatScreen.tsx`, by search only.

## Spec 10: Cuss filter

The spec's sentence: "Each person can choose to have words from a fixed list hidden in the messages they're told." The choice is kept "on their own phone".

**1. Format.** Every heading is there. Rule 1 cannot be checked yet, in four places:

- **The list has no value.** `cuss_list` is "A fixed list the owner keeps (guess)", and the spec's own checklist says "The word list has to be written." The list is the thing that decides, so until it exists nothing decides. Which kinds of word it holds, swearing only or slurs and sexual words too, is not said.
- **"Whole word" is not defined.** The cases settle two points: "DAMN" standing alone is hidden, and "ass" inside "class" is not. No result is stated for a word followed by punctuation ("damn!"), joined to another ("god-damn", "damn's"), with another ending ("damned", "damnit"), or respelled ("d@mn", "daaamn", "d a m n").
- **"Ignoring capitals" is defined only for English letters.** Whether "cabron" matches a listed "cabrón" is not said.
- **"Hidden" does not say what the person is told instead:** that a word was hidden at that place, or nothing at all, so that "you are a ___ genius" reads "you are a genius".

`filter_default` is "On (guess)", and it is the author's own to decide. No case covers a person's own message with the filter on, which rule 1 hides from them too.

**2. Already built, or decided otherwise.** Not built (read: a search found no such code). With `filter_default` on, what every person sees of today's messages changes. That is a behaviour change to spec 002's chat and should be named as one. The brief's open item on typed names asks for "exactly what decides" a rude name: a fixed list is that kind of answer, with the limits under answer 4.

**3. Limits.** Nothing from "cannot do today". The app already keeps values on the phone (read: `apps/mobile/src/lib/storage.ts`). Inferred from "on their own phone": the server never learns the choice, so every phone still receives the full text and hides words itself. It is a preference about what is displayed, not something the server enforces.

**4. The people it is for.** This is the only spec in the file aimed at what a 14-year-old sees, and it is not a protection. An insult made of unlisted words, a threat, or a request to meet passes through, and so does a listed word with one letter changed. On by default, it can look like more than it is.

What a fixed list does in a room where people write in more than one language. It matches spelling, not language, so it does one of two things:

- **An English list hides nothing written in Spanish, Hindi or Mandarin.** The filter says it is on, and the person reads every word.
- **A list that merges several languages hides ordinary words.** "con" is an insult in French and means "with" in Spanish and Italian. "bite" is a vulgar word in French. "dick" means "thick" in German. "puto" is a slur in Spanish and a rice cake in the Philippines. (The reviewer's own knowledge, not checked with a speaker.) This is the "class" mistake the spec forbids, between languages, and no matching rule fixes it, because the phone does not know which language a message is in.
- **Languages written without spaces,** such as Chinese, Japanese and Thai, have no "whole word" for rule 1 to match.
- **Nobody on the team can check a list in a language they do not read,** so for those words nobody can say the list is right.

What would make it honest, in a line: an English list, described as a display preference for English, with no other spec counting it as protection.

**5. Claims.** `cuss_list` is "A fixed list the owner keeps". Nothing in `docs/DECISIONS.md` gives the owner that job.

**6. What it touches and how big it is.** Small. Inferred: app only, with no protocol file and no handler. It needs one stored choice (a new key in `apps/mobile/src/lib/storage.ts`), a list of words, a function that hides, and one control. It has a screen, so it is built plainly now. No new dependency (inferred). One thing for the builder's brief: `docs/zones/rooms.md` records that the app runs no pattern with a Unicode property escape, so "what is a letter" has to come from the author's answer, not from the phone's pattern engine.

**7. Where it meets the other specs.** It depends on none and none depends on it. It says "messages" only. Room polls (1), Shout (2) and Private threads (17) each add text that a member wrote and other people read. Spec 004's typed names, not built, would be another.

**8. Questions for the author.**

1. Hand in the list. Which words, and English only? Recommendation: English only, written by the author today, with every ending he wants hidden as its own entry ("damn", "damned", "damnit"), slurs included, and read by a person of the app's age range as the nickname words are to be.
2. What ends a word? Recommendation: a listed word is hidden when it stands between spaces, punctuation, emoji or the ends of the message, so "damn!", "(damn)" and "god-damn" are hidden, and "damned", "damn2" and "d@mn" are not unless listed.
3. What is the reader told in place of a hidden word? Recommendation: that a word was hidden there, one mark for each word, never silence.
4. Does it cover every text another member wrote, such as a shout, a poll's question and answers and a thread's messages, or only the room's messages? Recommendation: every text a member wrote, as those specs land.

Also to confirm: `filter_default` is on.

**9. What needs the owner's word.** Nothing to start. At approval: on by default changes what every person sees in today's chat.

**10. Verdict.** Ready once the author answers (4 questions, the first being the list itself).

## Spec 11: Reporting a member

**What a report does, as the spec states it.**

- A member reports another member of their own room (rule 1). A report names a member. It carries no message and no reason.
- The reporter is told "the report was received". The reported member is told nothing, and is never told who reported (rule 6).
- When a member "has reports from `mute_reports` different members of their room within `report_window`", they are muted (rule 2). The values are 3 and 10 minutes, both marked as guesses.
- A muted member "cannot send messages, shouts or polls, or start private threads, for `mute_length`" (rule 3), which is 15 minutes, marked "(owner)". They are told they are muted and for how long.
- The mute follows them to another room (rule 4) and outlasts closing the app, signing out and a server restart (rule 5).

**Who or what acts on it.** A count on the server, and nobody else. "Not in this spec: Reports reaching the owner." The spec's own open question leans the other way ("Should reports be kept for the owner to read? Lean yes"), so the two lines disagree.

**What a report does not do.** It takes back nothing already said. It does not stop the reported member from reading, staying in the room, voting, starting a race or a table, or challenging someone to a game (spec 16). It does not stop them contacting the reporter again after 15 minutes. It does not add up over time or across rooms.

**Would it stop anything, with no accounts, no staff and names that change with the room?** A casual nuisance, in a room of 4 or more, when three bystanders each bother within 10 minutes, for 15 minutes. Beyond that, no:

- **Rooms of 2 and 3 can never mute:** three reporters and the person reported need a room of 4. The spec says of a room of 2, "they can walk away". Inferred from the brief and `REACH_LIMIT`: two lone people are paired from up to about 1 km apart, and a change of room takes about a minute, so walking away means walking a long way or closing the app.
- **Inside a private thread only one person can report,** so a report there can never reach three.
- **Identity is free today.** Read: a user id is a random string the app makes and keeps on the device (`apps/mobile/src/lib/userId.ts`, `identity.ts`), the web build takes one from the address (`?user=`, `addressParams.ts`), and the server accepts any well-formed id (`handshakeAuthSchema` in `packages/shared/src/protocol/connection.ts`). `docs/DECISIONS.md` records that the made-up-position screen is in every build. Inferred: one person with three tabs, each placed in the room, casts three reports and mutes anyone, from anywhere. That breaks the spec's first "Must not happen", "One person muting someone alone". And a muted person who clears the app's data is a new member with no mute: rule 5's "tied to the phone" has nothing to hold on to but that id.
- **It is a way to silence someone.** The number is 3 in a room of 200 as in a room of 4, with no reason asked, no one checking, and no limit on doing it again. Three friends can keep a classmate muted in every room that person walks into, 15 minutes at a time.
- **What was said stays.** The server keeps no messages (spec 002 rule 14), so they are on the phones that received them, and a mute removes nothing. Spec 3's own case sends "Crush: Ethan Sisitsky" to 149 people.
- **Nothing follows a person.** A count belongs to one room. In the next room the person is unknown.

**1. Format.**

- The one sentence joins two things with "and" (the checklist admits it), and says a member is muted "in the room", while rule 4 says the mute follows them.
- Rule 2 has no stated result when the room changes during a count: a reporter leaves, the reported member moves, rooms merge, or the room ends in an even split (spec 002 case 14). The same for reports made while the member is already muted, a second mute, the same reporter reporting again after `report_window`, and whether a muted member can report.
- Rule 5 cannot be checked: "the phone" is not defined, and "signed in" needs spec 13.
- The spec contradicts itself on its limits. "Limits check" says yes, mutes "need to be stored, through spec 13". The checklist's line 7 says it needs nothing from "cannot do today", "Depends on" says none, and the file's table says it needs no accounts.
- `mute_reports` and `report_window` are the author's to decide and are left as guesses.

**2. Already built, or decided otherwise.** Not built (read: a search found no such code). Rule 5 contradicts spec 002 rule 16 and the brief: the server keeps everything in memory and nothing lasts through a restart. Spec 004's flagging of names, not built and back with its author Vrishin, is a second report mechanism: one should serve both.

**3. Limits.** Rule 5 needs something stored permanently, and an account for a signed-in member. Both are on the "cannot do today" list. The mute also reveals more than "nothing about the reporters": in a room of 4, the muted member knows that all three others reported them, and those three are standing nearby.

**4. The people it is for.** Covered above. What would make it safe, a line each:

- A block that one person applies alone: they are told nothing more from that member, and that member cannot start a thread or a game with them. It works in a room of 2 and in a thread, and silences nobody for anyone else.
- A mute hides what the member said in the minutes before it.
- A number that grows with the room, and a limit on muting the same person again.
- Reports kept, with what was reported, for a person to read.
- Until an identity costs something, treat it as a courtesy between people in a room and let no other spec count it as protection.

**5. Claims.** Rule 5 is marked "(owner's decision)" and `mute_length` "(owner)". The file's notes say this spec was added because "Crush tags and private threads both rely on 'you can report bad behavior'". None of this is in `docs/DECISIONS.md`.

**6. What it touches and how big it is.** Normal, for rules 1 to 4 and 6 held in memory. It has its own protocol file and handler, and it adds a reason to refuse `message:send`, a message spec 002 owns (read: the codes are `NO_ROOM`, `WRONG_ROOM`, `EMPTY`, `TOO_LONG` in `packages/shared/src/protocol/messages.ts`, decided in `apps/server/src/rooms/messageRefusal.ts`). Memory can hold the counts and the mutes, by the member key, which the server keeps for as long as it runs (read: `apps/server/src/rooms/roomStore.ts`). It has screens: a way to report a member, and what a muted member is told. It is ordered as large, because the sends of specs 1, 2 and 17 each have to ask whether the member is muted. With rule 5 it is large in its own right: the first thing this server would write to disk. No new dependency for the part in memory (inferred).

**7. Where it meets the other specs.**

- Message tags (3), rule 4: "When a member reports a tagged message, it is handled by spec 11". Spec 11 reports a member and has no report of a message. Spec 3 also leans on it to refuse a named person the removal of a Crush message.
- Shout (2): a shout reaches every room within 1 km, and only the sender's own room can report its sender.
- Room polls (1) and Shout (2): rule 3 stops a muted member's polls and shouts, so each of those sends needs the mute.
- Private threads (17), rule 7: a report from inside a thread "counts as a report under spec 11", but the two may be in different rooms by then, and spec 11 counts only members of one room.
- Two-player games (16): a challenge reaches one person privately, a mute does not stop it, and the game goes on across rooms, where no report is possible.
- Accounts (13): rule 5 needs it. "Depends on" does not say so.
- Crowd pulse (7) asks whether a flooding room should slow each member down. `docs/DECISIONS.md` records that nothing limits how often a person may send. A limit would stop a flood sooner than three reports can.

**8. Questions for the author.**

1. Rooms of 2 and 3 can never mute, and in a thread only one person can report. What does a person there have? Recommendation: add a block that one person applies alone, as described under answer 4, and make it what specs 3 and 17 lean on.
2. Is the number 3 in every room, and can the same people mute the same person again and again? Recommendation: 3, or one in twenty of the room's live members when that is more (a guess: 10 in a room of 200), and after a mute the same reporters cannot mute that member again for an hour (a guess).
3. What happens to a count when the room changes? Recommendation: a report counts for `report_window` from when it was made, against that member wherever they go. Reports made during a mute count for nothing. One reporter counts once per window.
4. Does a mute hide what the member already said? Recommendation: yes, their messages of the last `report_window`, for every member of the room.
5. What else can a muted member not do? Recommendation: also challenge someone to a game. Voting, playing and reading stay.

**9. What needs the owner's word.**

- **Rule 5, a mute stored through a restart.** Recommendation: no for today. A mute held in memory follows the member from room to room, and a restart ends every room anyway.
- **Whether a vote nobody reads is the app's protection.** Recommendation: yes for a trial among the team, with the block added, with "reporting covers it" struck from specs 3 and 17, and with "an identity is free, so reports can be faked and a mute shed" added to the list "Before the app has real users".
- **Whether reports are kept for a person to read.** It would be the first time the server keeps what a member wrote: spec 002 rule 14 keeps no message, and the tests fail when a message's text appears in the server's log (read: `docs/zones/rooms.md`, "How to verify"). Recommendation: yes during the trial, in memory only, and said in the spec's "Keeps" line.

**10. Verdict.** Ready once the author answers (5 questions), for rules 1 to 4 and 6 in memory. Rule 5 waits for the owner.

## Spec 17: Private threads

**What the spec asks for, against the brief.** The brief lists "Direct messages" under "Does not fit", and its first test of a feature is: "If it would work the same in any chat app, skip it." The spec asks for a direct message between two members of one room:

- One member opens it, for 100 points, with any other member of their room (rule 1). The other does not have to agree: "Should the other member have to accept first? Lean no, since closing is instant."
- "Only its two members are told its messages" (rule 2).
- It ends when "both members have left the room the thread began in", and then "its messages are gone" (rule 3). So when one leaves and the other stays, it goes on (case 3).
- Either can close it (rule 4). A member can have started 3 open threads (rule 5). Nothing limits how many a person receives, or stops the same member opening another after a close.
- A report from inside it counts as one report under spec 11 and ends the thread (rule 7).
- "Not in this spec: Keeping adults and under-18s apart (owner's decision: no birth year; reporting, spec 11, is the protection)."

What ties it to this app is who can be picked and when it ends. The rest is a direct message. The "does not fit" examples are the lead's defaults (`docs/DECISIONS.md`), so the owner may overturn them. The record does not show that they have.

**What private contact between strangers who are physically near each other, some of them 14, would need to be acceptable.**

1. **Nothing reaches a person before they agree.** They are told only that a named member asks. No words come with it. A refusal tells the asker nothing, and is final for that asker.
2. **Either person ends it alone and for good.** Closing also stops that member from opening another. As written, a closed thread can be reopened at once for 100 points, and 1,000 points at signup pay for ten.
3. **It lasts only while both are in the room.** As written it follows the one who left, and it tells them the other is still there (answer 3 below).
4. **One report does something by itself, and someone can see what was said.** Nobody else can see a thread, so spec 11's three reporters can never be found. This needs the reported words kept for a person to read, which is the opposite of rule 3, and the app has no such person.
5. **A person can refuse all threads, and starts that way.**
6. **A limit on how many one person can be asked,** not only on how many one can start: in a room of 200, 199 people can open a thread with the same member.
7. **Being in the room has to mean being there.** Read in `docs/DECISIONS.md`: the made-up-position screen is in every build, so today a person anywhere can place themselves in a room.
8. **Since ages are not known, every thread has to be acceptable between an adult and a 14-year-old.** Points 1 to 6 carry all of that weight.
9. **If the app is ever published:** from memory, not checked today, Apple's review rules for apps with words written by users ask for filtering, a way to report with a timely answer, a way to block, and published contact details.

Even with all of these, one thing stays. In the room, what a stranger says to a 14-year-old is seen by everyone around them, and that is the protection this app has for free. A private thread exists to take the conversation out of that sight, between two people close enough to meet.

**1. Format.**

- Rule 3 has no stated result when the room ends in an even split while the two stay together, when their room is the one that ends in a merge, when one member's app is closed and they time out, and when the server restarts.
- Rule 1 does not say whether a member with no account can be picked (spec 13, rule 11, says such a person gets nothing that specs 14 to 20 add), or whether the points come back when the other closes at once.
- Rules 6 and 7 have no cases. No case has two members opening a thread with each other at the same moment.
- **The cut line removes the protection and keeps the risk:** "Rules 1 to 4. Leaves out the thread limit, mutes and reporting."
- Which name the other member is told once the opener has moved to another room, where their name is new, is not said.

**2. Already built, or decided otherwise.** Not built. It goes against the brief's "does not fit" list and its "there are no accounts", and against `docs/DECISIONS.md`, which says of the points system, on 2026-11-14: "Nothing of it is decided or built."

**3. Limits.** It needs logins and permanent storage (spec 13), an outside service that costs money to text codes (spec 13), and points (spec 14). It does not change rooms. It reveals more than "that this person opened a thread with them":

- To the member who left, an open thread says the other is still in that room, and its end says when they left. That is something about where one person is, which goes to the owner.
- It ties two people together through changes of name, which is the first thing in the app to do so, apart from the badges of spec 18.
- With its messages gone, nothing shows what was said.

**4. The people it is for.** Private contact between strangers, without consent, with no record, at any age, bought with points that are won by wagering (specs 15, 16 and 20). Message tags (3) offers "Crush" and "Hit me up" in the room. This is where those lead.

**5. Claims.** None of these is in `docs/DECISIONS.md`:

- "The brief also lists direct messages as 'does not fit', which the owner has overruled."
- "Owner's decision: no birth year; reporting, spec 11, is the protection."
- Through spec 13: that the owner "has decided" logins and permanent storage are worth their cost.
- The file's opening note asks for the brief to be changed so that it no longer says there are no accounts and that direct messages do not fit.

**6. What it touches and how big it is.** Large. It needs specs 13, 14 and 11 first. On its own it is a new mechanism: a second conversation that is not the room's. The app's message list is built to follow the room and to empty when the room changes (read: `docs/zones/rooms.md`). On the server, a thread's life hangs on one room's identity through merges and splits. It has screens: asking, the list of threads, a thread, closing and reporting. Memory can hold the threads and their messages. No new dependency of its own (inferred).

**7. Where it meets the other specs.** It depends on 11, 13 and 14, and spec 14 lists it as something points are spent on. Two-player games (16) is the other feature between two people, and gives the opposite answers: a game needs to be accepted and goes on wherever the two go, while a thread needs no acceptance and ends with the room. Cuss filter (10) does not say whether it covers a thread. Badges (18) and Room leaderboards (19) rule out counting threads, which is right.

**8. Questions for the author,** only if the owner says yes.

1. Does the other member accept first? Recommendation: yes, as in point 1 above. The spec leans no.
2. Does it last while either stays, or only while both are in the room? Recommendation: only while both are.
3. After a close or a report, can the same member open another with that person? Recommendation: no.
4. What does one report from inside a thread do, given that three can never be reached? Recommendation: the thread ends, that member cannot ask that person again, and, if the owner allows it, what was said is kept for a reader.
5. Can a person refuse all threads? Recommendation: yes, and a new person starts that way.

**9. What needs the owner's word.**

- **Whether private contact between two members is in the app at all.** Recommendation: not today. It stands behind accounts, points and reporting, none of which is built, and it is the one feature of these three where a mistake hurts a 14-year-old. If it is wanted later, only with the points above.
- **"No birth year", claimed as the owner's.** Confirm it or strike it. If it stands, point 8 above follows.
- **Whether the words of a reported thread may be kept for someone to read,** against the spec's "its messages are gone".
- **What an open thread tells one person about where the other is.**

**10. Verdict.** The owner decides first.

## The group as a whole

**An order to build them in.**

1. Cuss filter (10), as soon as the author hands in the list. It stands alone.
2. Reporting a member (11), rules 1 to 4 and 6 in memory, once the author has answered. It should land before Room polls (1) and Shout (2) if they are to refuse a muted member from the start. If they land first, this spec changes their sends afterwards. It also lands before any spec that says a person can report.
3. Private threads (17) is not started. If the owner says yes, it comes after 13, 14 and 11.

**What could be built at the same time.** Specs 10 and 11 share no file on the server or in `packages/shared`, since 10 needs neither (inferred). In the app they meet in `apps/mobile/src/screens/ChatScreen.tsx`, the one chat screen, where a message's text is drawn (read), and in `apps/mobile/src/wording.ts`. So two builders can start together only if each is told what the other changes there. Otherwise one follows the other. Inferred: the same holds for every spec in the file that shows something in the chat, and the redesign is rebuilding that screen.
