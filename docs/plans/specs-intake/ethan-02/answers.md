# Ethan's reply of 2026-11-14, resolved

Written 2026-11-14 for the lead, by the agent that wrote the pages for Ethan. Nothing here is the owner's decision unless it names one. Where a line is this file's own reading, it says "reading".

Read for it: Ethan's reply, `docs/plans/specs-intake/ethan-02/reply-to-owner.md`; his word list, `docs/plans/specs-intake/ethan-02/cuss-list.txt`; his specs and the five reviews in `docs/plans/specs-intake/ethan-01/`; and `docs/DECISIONS.md` up to its entry "Typed tags are in, and the fixed list of tags is out".

## Which page he answered

The first version, with 31 questions. Every number below is that version's. The second version, with 46, was held by the owner and never reached him. Nothing in his reply uses its numbers, and he has not seen the questions it added.

## How to read this

Each question is given as it was asked, then his answer, then the rule that follows. "Took it" means he took the recommendation printed with the question, which was the reviewer's; the rule is that recommendation written out. Every rule is Ethan's, by his answer of 2026-11-14, unless a line says otherwise. **Overtaken** marks an answer that a later decision of the owner's changed or made moot, and names the decision.

## Room polls

Carried into `docs/plans/specs-intake/ethan-02/revised/room-polls.md`.

**1. How long may a poll's question and each answer be, and may an answer be blank or repeat another?**
- Answer: took it.
- Rule: A poll's question has at most 120 characters and each answer at most 40. A poll with a blank answer, or with two answers the same, cannot be created. His table of limits adds a blank question to the list.

**2. When a room ends in a merge and its open polls carry into the room that survived, do the votes already cast come along with the people who were moved?**
- Answer: took it: yes.
- Rule: When a room's polls carry on in another room after a merge, the votes cast on them carry on too.
- Not overtaken, but now conditional. The owner's rule of 2026-11-14 ("An activity whose room is absorbed in a merge follows its players") decides when the polls carry on at all: only when everyone in the poll lands in the same room. His answer says what they bring with them.

**3. A room holds at most 3 open polls. May one member have more than one open at a time?**
- Answer: took it: no.
- Rule: A member with a poll of theirs open cannot create another until it closes.

## Question of the day

**4 to 6. Will you write the 30 questions? May the day's question depend only on the date? Is a person with no room told the question?**
- Answer: "Drop Question of the day entirely."
- Rule: none. The spec is withdrawn by its author. Nothing is built and the list of questions is not owed.

## Cuss filter

Carried into `docs/plans/specs-intake/ethan-02/revised/cuss-filter.md`.

**7. Your spec leaves the word list to the owner. Will you write it, English only, slurs included, with every form as its own entry?**
- Answer: he wrote it and attached it.
- Rule: `cuss_list` is the 305 entries of his file. Its shape is under "The word list" below.

**8. What makes a "whole word"?**
- Answer: took it.
- Rule: A listed word is hidden when it stands between spaces, punctuation, emoji or the ends of the message. With "damn" listed and nothing else, "damn!", "(damn)" and "god-damn" are hidden, and "damned", "damn2" and "d@mn" are not.

**9. What does the reader get in place of a hidden word?**
- Answer: his own, in place of the recommendation (one mark for each word): "one `*` for each letter, so 'damn' becomes `****`".
- Rule: A hidden word is shown as one asterisk for each of its characters, where it stood. It keeps the recommendation's point: never a silent gap.

**10. Does the filter cover everything another member wrote, such as a poll's question and answers, or only chat messages?**
- Answer: took it.
- Rule: The filter covers every text a member wrote that a person is shown, as each feature arrives.

**11. Your spec starts a new person with the filter on, marked as a guess. Confirm on?**
- Answer: on.
- Rule: `filter_default` is on. The owner still weighs this at approval: it is line 5 of "Seven smaller calls" on the review queue.

## Room collision

**12. What counts as a merge?**
- Answer: took it.
- Rule: A merge is a room ending with at least two of its members moved into yours. One person whose room ends as they arrive is a newcomer. People who walk over while their old room carries on are arrivals.

**13. Is each member told which of the two happened to them: their room carried on, or it ended and they were moved?**
- Answer: took it: yes.
- Rule as answered: each member is told which side they were on.
- **Overtaken in part** by "A merge joins conversations" (the owner, 2026-11-14). The answer mattered because one side lost its conversation and its names. Now both sides keep both, and the merged room carries the older age. Reading: what is left to tell a member is the two counts, their own side first, and that the room's age is now the older room's. The owner's decision also gives a merge "one line marking the moment". This spec is the natural content of that line, and whether it is goes to the owner (see the reply to the lead).

**14. Who is counted in each side?**
- Answer: took it.
- Rule: Every member is counted, app open or closed. "Your side" is your room as it stood just before. "The other side" is how many were moved in at that moment. A person with no room who arrives at the same moment is in neither.

## Regulars

**15. Every room begins with a tie, and a name can be changed. What breaks a tie?**
- Answer: took it.
- Rule: Among members who arrived together, the regular is the one the app has known longest. A name never decides. This replaces his rule 2.

**16. Can a member whose app is closed be the regular?**
- Answer: took it: yes.
- Rule: A member whose app is closed can be the regular, shown as away, for as long as they are a member.

**17. Is the regular shown with a clock time or a rough length of stay?**
- Answer: took it: a rough length.
- Rule: The regular is shown with a rough length of stay, such as "over an hour", never a clock time. The steps of "rough" are not answered and need a default when the spec is revised.

Rule 4 (arrival time through a merge) is still with the owner: line 2 of "Seven smaller calls". Reading: the reviewer's reason for "no" was that a person from the room that ended has seen none of the surviving room's chat. With conversations joined that reason is weaker, and the line on the queue should say so.

## Crowd pulse

**18. Which rule stops the pulse flickering?**
- Answer: took it.
- Rule: The pulse changes at most once in `pulse_update` (10 seconds). This becomes rule 5, and "must not happen" becomes "the pulse changing more than once in `pulse_update`".

**19. After a merge, do messages sent in the room that ended count toward the pulse?**
- Answer: took it: no.
- **Overtaken** by "A merge joins conversations" (the owner, 2026-11-14). The reason printed with the question was that the pulse describes the chat everyone now reads, the surviving room's. Now both sides go on reading their own conversation, joined. Reading, open to him: the messages of the last `pulse_window` from both sides count, which is his own original case 4. He is told this in the page.

## Reaction race

**20 to 22. What ends a race nobody wins? Who is told what? Should a room wait before another race?**
- Answer: "Drop Reaction race entirely."
- Rule: none. The spec is withdrawn by its author.

## Reporting a member

**23. A room of 2 or 3 can never reach three reporters. What does a person there have?**
- Answer: took it, "including the block".
- Rule: A member can block another member, alone. The blocker is told nothing more from that member, and that member cannot start a game or a thread with the blocker. Nobody else is affected.
- The owner decided the same on 2026-11-14: "Reporting for the hackathon is the vote, plus a block that one person applies alone".
- His addition: the blocked member is never told. Reading: for that to hold, a challenge sent to a person who has blocked the sender has to look sent and go unanswered. A refusal on the spot would tell them. He is told this in the page.

**24. Is the number 3 in every room, and can the same people mute the same person again and again?**
- Answer: took it.
- Rule: A member is muted by reports from 3 different members, or from one in twenty of the room's members with the app open when that is more (10 in a room of 200). After a mute, the reporters who caused it cannot mute that member again for an hour. Both numbers are guesses and become settings. How one in twenty is rounded is not answered.

**25. What happens to reports when the room changes?**
- Answer: took it.
- Rule: A report counts for `report_window` (10 minutes) from when it was made, against the member it names, wherever that member goes. A report made while that member is muted counts for nothing. One reporter counts once in `report_window`.

**26. Does a mute hide what the member already said?**
- Answer: took it: yes.
- Rule: When a member is muted, their messages of the last `report_window` are hidden for every member of the room.

**27. What else can a muted member not do?**
- Answer: took it.
- Rule: A muted member also cannot challenge anyone to a game. Voting, playing and reading stay.

Rule 5 has two halves. Whether a mute is kept through a restart is still with the owner (line 3 of "Which of these five did you decide?"). Whether reports are kept for a person to read is answered: nobody reads reports during the hackathon (the owner, 2026-11-14).

## Two-player games, without stakes

**28. Which rules exactly?**
- Answer: took it.
- Rule: Checkers is played on an 8 by 8 board with forced capture. Chess is drawn automatically at stalemate, a third repetition, fifty moves, or too few pieces to mate. There are no draw offers.

**29. Should checkers have a clock for the whole game, as chess does?**
- Answer: took it: yes.
- Rule: Each checkers player has 5 minutes in total for all their moves. The 5-minute limit on one move goes.

**30. When the two players are in different rooms at the end, which room is told who won, and under which names?**
- Answer: took it: only a room both are still in, otherwise only the two players.
- **Overtaken** by "An activity cannot span more than one room" and "An activity whose room is absorbed in a merge follows its players" (the owner, 2026-11-14). A game ends when its two players are no longer in one room, so at its end there is one room. Rule now: the room the two players share is told who won, under the names they have there. What happens when one player leaves is asked of him in the new page.

**31. How many challenges may a member have open, and may they challenge again a person who declined?**
- Answer: took it.
- Rule: A member has at most one challenge open. A member who was declined cannot challenge that person again in that room.

## What he added that was not asked

### Two specs dropped

Question of the day and Reaction race. What follows elsewhere:

- The first builds are Cuss filter and Room polls.
- On the review queue, line 6 of "Seven smaller calls" (Reaction race) is moot.
- The race prize was the one free source of points with no limit (review B: about 9,000 an hour between two phones). With the race gone, points come in from sign-up, the daily grant and blackjack wins, and pass between people through stakes and bets.
- Question of the day's mark on an answer goes with it, so nothing else marks a message the way a tag does.

### The word list

One file, 318 lines, in plain English letters, with lines ending CR LF.

- **305 entries**, one a line. No entry appears twice.
- 8 lines start with `#`: three notes at the top and five section headings. 5 lines are blank. None of these is an entry.
- Every entry is in small letters. 300 are letters a to z only. 5 hold one digit in place of a letter. No entry holds a space, a hyphen, an apostrophe or any other mark.
- Entries are 2 to 13 characters long. 17 are of 2 or 3 characters, several of them chat abbreviations.
- Five sections: Profanity 126, Sexual and vulgar 94, Racial and ethnic slurs 61, Homophobic and transphobic slurs 15, Ableist slurs 9.
- It has the shape question 7 asked for. 93 entries are another entry with an ending added, and 163 hold a shorter entry inside a longer word.
- His notes at the top say: English only; one form a line; and ordinary words for who a person is are left out on purpose.
- Reading, a judgement and not a count: about fifty entries are also everyday words with a harmless sense. Among them are parts of the body a health class names, the words a person needs to say that someone hurt them, and a few that are also a food, a garden tool, a bird or sports equipment. With the filter on for everyone from the start, sentences with those words show asterisks. It is his list and his call. He is told in the page, and it bears on the owner's approval.

### Typed tags

His proposal: a member types their own tag on a message, in place of the 16 fixed tags. One tag per message, up to 20 characters (his guess). A tag containing a word on the cuss list is refused, by the whole-word rule of question 8.

**Accepted by the owner, 2026-11-14** ("It's decorative, which still counts for something imo. The old tags list was a little too much though for the value they provided"). The fixed list is out. From the same entry in the record:

- The owner's earlier rule, that a tag doing only what a chat message does is dropped, does not apply to a typed tag.
- The lead's reading of the names rule: with no fixed Crush tag the app no longer invites a name, and a typed tag is free text, so nothing checks it for names. The rebuilt Crush with its private ask is not built unless Ethan asks for it.

So his question "whether names are allowed in them" is answered by that reading. Message tags comes back to him as a revised spec. This file does not write it. What that spec has to settle, from his proposal: which characters a tag may hold (his examples have a space in them); that the list is checked word by word; what a blank tag is; and that this is a second use of the list. In the Cuss filter the list only changes what one reader sees. Here it refuses what a sender writes, for everyone.

### Telling people when a limit stops them, and for how long

His rule: whenever one of his rules stops a person doing something, the app tells them which limit stopped them and, where the limit is one of time, how long until it lifts. Taken as his rule for his features. His table, as rules:

| Feature | A person is stopped when | They are told |
|---|---|---|
| Room polls | the room already has 3 open polls | that the room is full of polls, and how long until the next one closes |
| Room polls | they already have a poll open (answer 3) | that they have one, and when it closes |
| Room polls | a question or answer is too long, blank or repeated (answer 1) | which, and the limit |
| Reporting | they reported this member in the last 10 minutes (answer 25) | how many minutes until their report can count again |
| Reporting | they cannot mute this member again yet (answer 24) | how many minutes are left |
| Reporting | they are muted (answer 27) | what they cannot do, and how many minutes are left |
| Two-player games | they already have a challenge open (answer 31) | that they can have only one at a time |
| Two-player games | the person declined them in this room (answer 31) | that they cannot challenge that person again in this room |
| Two-player games | their clock is running low (answer 29) | their time left |
| Tags | the tag is too long or contains a listed word | which, and the length limit |

His two exceptions, for safety: a muted member is never told who reported them, and a blocked member is never told they have been blocked.

Reading:

- The three rows for Room polls are in the revised spec as rule 11.
- The row on tags is live now that typed tags are accepted.
- The row on the clock is information, not a stop, and "low" has no number yet.
- The rule is general, so it also binds his specs that are not in the table when each is revised: Shout's wait and its length limit, a stake above a balance, a full table.

### The whisper

His words: "we're not doing DMs in the usual sense". What Private threads describes is a private message to one person in your room, which ends once you have both left that room, with no contact list and nothing kept afterwards. He asks for the owner's decision on that version.

- Still open. It is on the review queue as "Private threads", an item written before his reply.
- Under the owner's rule that an activity cannot span more than one room, a whisper would end when the two are no longer in one room. That is sooner than "once you've both left".
- New since the queue item was written: he took the one-person block (answer 23); and an account is now the phone's own identity, of which one person can make several, each with its sign-up points, so the 100 points a whisper costs are no brake on an unwanted one.

## His note on the four answers he was given

- **Accounts** ("nothing accepted or built yet") and **the SMS service** ("I'm open on whether an account needs a phone number at all"): overtaken by "An account is the identity the phone already has, for now" (the owner, 2026-11-14). No phone number, no text service.
- **The 18+ rating:** he agrees with the owner's answer.
- **Direct messages:** the whisper, above.

## The twelve things he lists as waiting on the owner

| # | He lists | Now | By which decision of 2026-11-14 |
|---|---|---|---|
| 1 | Message tags: typed tags, and names in them | Answered | "Typed tags are in, and the fixed list of tags is out"; names by the lead's reading in that entry |
| 2 | Whisper | Open | On the review queue as "Private threads" |
| 3 | Points: bought, cashed out, given, staked | Answered | "Points cannot be bought and cannot be cashed out"; they pass between users through his games; no plain gift, by the lead's reading |
| 4 | Accounts, and whether that means a phone number | Answered | "An account is the identity the phone already has, for now" |
| 5 | Betting on poll results | Answered, by the lead's reading | The same entry on points, read as covering bets on polls; the queue's item on blackjack asks the owner to say if that is wrong |
| 6 | Stakes in Two-player games | Answered | The owner's words: points "may pass from user to user through the games ethan designed" |
| 7 | Blackjack table | Half open | Treated as in; the queue asks whether the answer on points covers a game played against the app |
| 8 | Badges | Open | On the queue: "Should a person be recognisable from one room to the next?" |
| 9 | Room leaderboards | Open | The same item |
| 10 | Shout | Answered | "Shout is in"; the lead's two guards stand unless the owner objects |
| 11 | No-room radar | Answered | Only as counts in large fixed squares; the size of a square is on the queue |
| 12 | Regulars rule 4, and Reporting rule 5 | Part open | Regulars rule 4 and a mute through a restart are on the queue; reports are read by nobody during the hackathon |

Seven are answered, two in part, and three are open.
