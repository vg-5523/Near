# Intake review A: polls, pulse, question of the day, betting

Reviewer's report on four of the 20 specs in `docs/plans/specs-intake/ethan-01/specs.md`, handed in by Ethan on 2026-11-14: "Room polls" (1), "Crowd pulse" (7), "Question of the day" (8) and "Betting on poll results" (15). Written 2026-11-14 by an intake reviewer under `docs/SPEC-INTAKE.md`. Every recommendation here is the reviewer's and decides nothing.

Paths without a drive letter are in the repository, `C:\Users\leofo\IdeaProjects\proximity-chat`, read at commit `b96f3b0`.

| Spec | Verdict | Size | Waits on |
|---|---|---|---|
| 1. Room polls | Ready once the author answers (3 questions) | Large as written: it needs a way to follow rooms that does not exist, and three specs depend on it. Small once that exists, if rule 7 (merges) is left for later | The shared piece described below; Ethan's 3 answers; the owner's approval of a whole feature |
| 7. Crowd pulse | Ready once the author answers (2 questions) | Normal: little code, but it has to hear every message the rooms feature delivers | The same shared piece; Ethan's 2 answers; the owner's approval |
| 8. Question of the day | Ready once the author answers (3 questions, one of which is the list of questions itself) | Small at its cut line. Normal with marked answers, which change the message that spec 3 also changes | The written questions; Ethan's 3 answers; spec 3 for the mark; the owner's approval |
| 15. Betting on poll results | The owner decides first: whether people of 14 to 22 stake points in this app at all, and whether accounts and points (specs 13 and 14) are built | Normal by itself, on top of two large things that are not built | The owner; then specs 1, 13 and 14 built; then 4 questions to Ethan |

## What the verdicts rest on

**Confirmed by reading.** I read `apps/server/src/feature.ts`, `apps/server/src/handlers/index.ts`, `apps/server/src/handlers/rooms.ts`, `apps/server/src/rooms/roomStore.ts`, `apps/server/src/rooms/roomView.ts`, `apps/server/src/config.ts`, `packages/shared/src/room-step.ts`, `packages/shared/src/protocol/messages.ts`, `packages/shared/src/protocol/index.ts`, `apps/mobile/src/screens/ChatScreen.tsx` and the top of `apps/mobile/src/wording.ts`, and ran `git worktree list` and a diff of the one open branch.

1. **A feature on the server cannot see rooms.** `apps/server/src/feature.ts` gives a feature the settings, the clock, the random source, the log, a way to send to one user, whether a user is connected, a scheduler, and a call when a user connects or disconnects. The rooms and their members are private to the rooms feature in `apps/server/src/handlers/rooms.ts`, and `apps/server/src/handlers/index.ts` lists that one feature. No second feature can ask which room a user is in, list a room's members, hear that someone left or that a room ended, or hear that a message was delivered. Below, **the shared piece** means the way to do that, which someone has to build once.
2. **A merge is reported only as a count.** `packages/shared/src/room-step.ts` works out which ended rooms had members move into which room, and hands on only how many (`roomsEndedInto`), to the members who were already in the surviving room. Which room ended into which, and how many each side brought, is not handed on. A room that ends with its members going into two rooms counts as ended into both.
3. **Who counts as a member.** A person whose app is closed stays a member for 30 minutes, shown as away (`activeWindowMs`; spec 002 rule 15). A person who walks off stays a member for about a minute, and up to two (`roomHoldMs`; spec 002, "Accepted for now").
4. **Nothing is stored.** Every room, member and counter is in memory (`apps/server/src/rooms/roomStore.ts`; spec 002 rule 16). There is no database, no account and no points.
5. **One branch is open:** `t3/oldest-live-room-survives-merge`, one commit, `fd6bf83`. It changes `packages/shared/src/room-step.ts`, its test, `apps/server/src/handlers/rooms.changing.test.ts`, `docs/TEAM-BRIEF.md`, `docs/specs/002-core-loop.md` and `docs/zones/rooms.md`. On `main` the room that survives a merge is still the one sharing the most live members; the owner's rule of 2026-11-14, that the older room survives, is on that branch.
6. **Three files every feature here adds to:** the one chat screen, `apps/mobile/src/screens/ChatScreen.tsx`; every sentence a person reads, `apps/mobile/src/wording.ts`; every server setting, `apps/server/src/config.ts`.
7. **Who "the owner" is in this file.** Every spec is signed "Ethan Sisitsky (owner)". In `CLAUDE.md` and `docs/DECISIONS.md` the owner is the person who started the project, and Ethan appears once, as the teammate who handed in this list. No value marked "(owner)" and no "owner's decision" in the file is in `docs/DECISIONS.md`. On points, DECISIONS says (the owner, 2026-11-14): "Nothing of it is decided or built."

**Read outside the repository.** Apple's age ratings reference, <https://developer.apple.com/help/app-store-connect/reference/age-ratings>, on 2026-11-14, through a fetch tool that summarises the page. I did not read the page word for word.

Everything marked "inferred" below is my reading and was not run.

## Spec 1: Room polls

**1. Format.** It follows version 2. These parts do not do their job:

- Rule 1 sets no length for a question or an answer, and does not say whether an answer may be blank or repeat another. Two settings are missing.
- Rules 5 and 7 pull against each other. Under spec 002 the members of a room that merges into another leave their room, which ends, and enter the other one. Read literally, rule 5 removes their votes at that moment, while rule 7 keeps their polls open. Case 6 does not say whether the votes come along.
- Rule 7 has no result for a room that ends with its members going into two rooms (fact 2), nor for a merged room left with more than `max_open_polls`.
- Rule 8 has no case, and no result for an even split, where spec 002 case 14 ends the room and neither half keeps the chat.
- Rules 3 (changing a vote), 4 (both ways of closing) and 9 have no case.
- "Must not happen", third line: a poll reaching a room it was never in is what rule 7 does on purpose. It needs "except by a merge".
- "Keeps" holds a closed poll for another `poll_length`, but no rule says who is told a closed poll, or for how long.
- The cut line (rules 1, 3, 4, 5) cuts the wrong rules: see answer 6.

**2. Already built, or decided otherwise.** Not built, and nothing decided against it. Which room survives a merge is about to change (fact 5); rules 7 and 8 read the same either way.

**3. Limits.** Nothing from "cannot do today". It does not change rooms or tell a distance. It reveals more than it admits:

- "Not who voted for what" does not hold. Rule 5 removes a vote when its member leaves, counts are told live, and every phone is already told who left (spec 002 rule 9). A member watching sees one answer drop by one as one name goes. In case 1's room of 2, Ana knows Ben's vote outright.
- A vote stays counted for up to 30 minutes after its member closed the app (fact 3), which is longer than a poll lasts. "Members currently in the room" includes people who have gone.

**4. The people it is for.** A poll is one member's sentence held in front of the whole room for five minutes, with a vote under it, and told to everyone who arrives. A poll about a named person, with names as answers, is the plain misuse. Nothing can take a poll down: only its creator closes it, spec 11 mutes a member and leaves their open polls up, and spec 10 hides words in messages only. One member can also hold all three places for as long as they like. Safe, in a line: one open poll per member, a poll closes when its creator is muted, and the word list covers a poll's text. Until then it is fit for the team's own demo and not for strangers.

**5. Claims.** Only the author line (fact 7).

**6. What it touches and how big it is.**

- Confirmed: polls need to know a room's members, who left, and when a room ends, so they need the shared piece (fact 1). Spec 7 needs it too, and specs 5, 11 and 15 depend on polls. By a skim of their rules, so does every other spec in the file that acts on a room's members: 2, 6, 11, 12, 16, 17, 19 and 20, which other reviewers hold. That makes this spec large in the pipeline's terms, and the shared piece the thing to plan and land first.
- Inferred: with the shared piece landed, rules 1 to 6, 8 and 9 are small. Rules 8 and 9 cost nothing once a poll is kept under its room's id, and rule 2 is one count. Rule 7 is the costly one: it needs the room step to say which room ended into which (fact 2), a change to `packages/shared/src/room-step.ts`, the file the open branch changes (fact 5) and the same export spec 4 needs. So the cut worth making is "everything but rule 7", not the author's.
- State: each open poll, its answers, one vote per member and its closing time, per room. Memory is enough: a poll lasts five minutes and no room outlives a restart.
- No new dependency. Its three settings, and the two missing ones, go in `apps/server/src/config.ts`. Closing on time needs the scheduler, which exists.
- It has a screen: making a poll, the open polls with their counts, voting, closing. Built plainly on the chat screen, which the redesign is to rebuild.
- Not measured: case 2 is 120 votes each told to 180 members, 21,600 sends in two minutes.

**7. Where it meets the other specs.**

- Spec 5 (welcome card), rule 3, tells a newcomer each open poll's question. Spec 1 already tells a newcomer every open poll with its counts (rule 6 and "Is told"), so that rule adds nothing once polls exist.
- Spec 11 (reporting), rule 3, stops a muted member creating a poll. It does not stop voting, does not close their open polls, and offers no way to report a poll.
- Spec 15 (betting) reads a poll's close, its result, its creator and who left.
- Spec 10 (cuss filter) does not cover a poll's text.
- Spec 4 (room collision) needs the same export from the room step as rule 7.
- Specs 6, 12 and 20 also keep something per room that has to follow members as they leave, and specs 6 and 20 carry it through a merge as rule 7 does, spec 20 in nearly the same words. They need the same shared piece.

**8. Questions for the author (3).**

1. How long may a question and an answer be, and may an answer be blank or repeat another? Recommended: 120 and 40 characters (my guesses), no blank answer, no repeat.
2. When a room merges into another, do the votes already cast come along with the members who moved? Recommended: yes.
3. May one member have more than one open poll? Recommended: no, one at a time, so that one person cannot hold all three places.

The author's own open question, live counts before voting, can take his lean of yes: the demo depends on it.

Defaults the lead could set without asking, each to be recorded as the lead's: a vote counts for as long as its member is a member, away or not; a merged room may hold more than `max_open_polls`, and nobody creates one until fewer are open; the polls of a room that ends go to the room most of its members entered, and end if no room took more than half; an even split ends the room's polls with no final count; a final count is told once, to the members there when the poll closes.

**9. What needs the owner's word.** Approval, as for any whole feature. And whether polls go in before anything can take one down. Recommended: yes for the demo, with a line under "Before the app has real users" in `docs/DECISIONS.md`.

**10. Verdict.** Ready once the author answers (3 questions). Build it without rule 7 first.

## Spec 7: Crowd pulse

**1. Format.**

- The one "must not happen" has no rule behind it. The author says so in hand-in line 9 and leans to "the pulse can change at most once per `pulse_update`". "Every few seconds" cannot be checked. With the lean, a room hovering at a threshold still changes every 10 seconds for as long as it hovers.
- Case 4 has no values and no result a test can check: "counted over the merged room's messages" does not say whether messages sent in the room that ended count.
- No rule tells a person the pulse when they are placed in a room. Rule 4 covers a change only. The one sentence implies it.
- The cut line (rules 1 and 3, two levels) does not work as written: a count from 5 to 29 has no result, and without rule 4 nobody is told a change. It also saves nothing (inferred): the cost is the counting and the telling, not the number of levels.
- The demo calls three phones sending fast for 30 seconds "busy". By the settings, 30 messages is flooding.

**2. Already built, or decided otherwise.** Not built. Two things in the repository are near it. The brief's examples put "read receipts and typing indicators" under "does not fit", and the pulse is the same kind of thing: a sign of activity beside the chat. And `docs/DECISIONS.md` lists "Nothing limits how often a person may send" as open for whoever specifies it, which is the author's own open question; he leans to a separate spec.

**4. The people it is for.** "Flooding", shown to everyone while nothing limits sending, is a target a room can aim for. The harm is small. Safe, in a line: the limit on sending, as its own spec.

**6. What it touches and how big it is.**

- Confirmed: it has to hear every message delivered in a room and know that room's members, and only the rooms feature knows either (fact 1). So it is normal in the pipeline's terms: its own files plus the rooms handler or the shared piece.
- State: the time of each message in the last minute, per room. Memory is enough. The pulse falls back to quiet with no message arriving, so it needs the scheduler, which exists. No new dependency.
- It has a screen: one line on the chat screen.
- Inferred, for the lead's design check and not a recommendation: every member's phone already receives every message of its room, so a phone could count for itself; only a person's first minute in a room needs anything from the server.

**7. Where it meets the other specs.**

- Spec 5 (welcome card) is "a quick read on what you walked into", and so is the pulse. Neither names the other.
- Spec 2 (shout): neither spec says whether a shout arriving from another room counts toward the pulse.
- Specs 3 and 8: a tagged message and an answer are messages, so they count. Spec 17: a private thread's messages should not, and no spec says so.
- The send limit of the author's open question is asked for by nobody yet.

**8. Questions for the author (2).**

1. Which rule stops the flicker? Recommended: his lean becomes rule 5, and the "must not happen" is reworded to match it: "the pulse changing more than once in `pulse_update`".
2. After a merge, do messages sent in the room that ended count? Recommended: no. The pulse describes the chat everyone now reads, which is the surviving room's, and a room that begins new starts quiet.

Defaults the lead could set: a person is told the pulse when they are placed; only messages delivered in the room count, not refused ones, shouts from elsewhere, poll actions or private threads; all three levels are built, with no cut.

**9. What needs the owner's word.** Approval. And whether it earns a place in a one-day build: a member is already looking at the chat the pulse describes, and nobody chooses whether to enter a room. Recommended: last of these four, and dropped if time is short.

**10. Verdict.** Ready once the author answers (2 questions).

## Spec 8: Question of the day

**1. Format.**

- `question_list` has no value. The 30 questions are not written, as hand-in line 9 admits, and they are the feature's whole content.
- Rule 1, "the next one in order", has to remember where the list stands, and the server remembers nothing across a restart (fact 4). After a restart the list would begin again, and rooms would get a different question on the same day: the spec's one "must not happen". Its limits check says "No".
- Rule 2 and case 5 disagree. Rule 2 and "Is told" give the question to a person placed in a room. Case 5 gives it to a person with no room.
- Rule 4, "answers to the old question stay as ordinary messages", has two readings: the mark comes off answers already shown, or it stays. No case settles it.
- Case 2 has no values and repeats the "must not happen".
- Nothing says whether a member may answer more than once.

**2. Already built, or decided otherwise.** Not built. Case 5 meets a decision: the owner, 2026-11-14, "A person with no room gets an honest line for now." Telling that person the question adds to it.

**3. Limits.** No AI: the list is written by hand. As written it needs something remembered after a restart (rule 1); with the answer to question 2 below it does not. A change of day cannot be shown in a one-day build unless `day_start` is set to fall inside the demo (inferred).

**4. The people it is for.** The risk is in the questions, and they are not written. A question put to strangers within 50 m that asks where they are sitting, what they are wearing or who they are helps one find another. Safe, in a line: no question asks for a person's whereabouts, looks, name, contact or a meeting, and a person of 14 to 22 reads the list before it goes in, as `docs/DECISIONS.md` asks for the nickname words. A daily question is a small reason to come back; it has no streak and no penalty.

**5. Claims.** "30 questions the owner writes" and "Lean: the owner, today" (fact 7). If Ethan means himself, he owes the list. If he means the project's owner, it is a task handed to the owner that `docs/DECISIONS.md` does not show the owner taking.

**6. What it touches and how big it is.**

- At its cut line (rules 1 and 2, with the telling at a change of day): small. Inferred: the question is the same for everyone, so telling it does not depend on rooms, and the call at a user's connection and the scheduler both exist (`apps/server/src/feature.ts`).
- With rule 3: normal. A marked answer changes `message:send` and `message:delivered` in `packages/shared/src/protocol/messages.ts`, the rooms handler and the app's message list, the files spec 3 (tags) changes for the same reason.
- State: none beyond the date. No new dependency; "6:00 Eastern" with its summer time needs a time-zone calculation, which Node's own date support should cover (inferred, not checked).
- For the lead: the questions are sentences a person reads, and `apps/mobile/src/wording.ts` says the server never sends a sentence. So the list lives in the app under numbers, or the lead rules it server text as it did for nicknames in spec 004.
- It has a screen: the question shown in the room, and a way to send an answer.

**7. Where it meets the other specs.**

- Spec 3 (message tags): an answer's mark is a tag in all but name. Neither spec says whether one message may carry both.
- Specs 5 and 7: three specs each tell a newcomer something on arrival. Spec 5 calls itself the read on the room and lists neither the question nor the pulse.
- Spec 9 (no-room radar) and case 5 both add to what a person with no room is told.
- Spec 14 (points) has a `day_start` of the same name and value. Recommended: one setting, so that "a day" means one thing.
- Spec 10 hides listed words in answers, which are messages, and not in the question.

**8. Questions for the author (3).**

1. Who writes the 30 questions, and by when? Recommended: Ethan, handed in with these answers, under the rule in answer 4. A first build can run on five.
2. What is the question after the server restarts, and on which day does the list start? Recommended: the question depends only on the date, counted from a named first day (a new setting), so nothing has to be remembered.
3. Is a person with no room told the question? Recommended: no. Rule 2 stands and case 5 loses its first half, until the owner settles what that person sees.

Defaults the lead could set: a member may answer any number of times; an answer already shown keeps its mark after the day changes; the mark waits for spec 3.

**9. What needs the owner's word.** Approval. Who reads the questions for the age range. And case 5, if the author keeps it, because it changes what a person with no room is told.

**10. Verdict.** Ready once the author answers (3 questions, one of them the list).

## Spec 15: Betting on poll results

**1. Format.**

- Rules 2 and 5 undo each other. A stake cannot be taken back, and a member who leaves the room gets it back. A bettor whose answer is losing can walk out, or use the made-up-position screen that `docs/DECISIONS.md` says is in every build. Only people who stay can lose.
- Stakes and votes are separate, but nothing keeps a bettor from deciding the result. They may vote, change the vote until the poll closes, watch the live counts and stake at the last second; and a poll's creator may close it the moment their side leads (spec 1 rule 4). The author's open question covers only the creator staking.
- No result for a poll whose room ends before it closes, nor for a server restart. A stake leaves a balance that is kept for good (spec 14) and sits in memory with its poll (spec 1, and "Keeps: stakes until the poll closes"). A restart loses the points. The limits check does not admit it.
- Rule 1 does not say whether a member may stake twice on one poll, or on two answers.
- Rule 3 rounds down, with no case that leaves a remainder and no word on where the leftover points go.
- No case for a member with no account, a stake arriving as the poll closes, a stake above the balance, or a merge.
- The opening table says it depends on 1 and 14. The spec says 1, 13 and 14.

**2. Already built, or decided otherwise.** Nothing it stands on exists (fact 4): no polls, no accounts, no points. The owner, 2026-11-14, in `docs/DECISIONS.md`: points and wagering are discussed in a thread of their own, and "Nothing of it is decided or built."

**3. Limits.** Through specs 13 and 14 it needs three things on the brief's "cannot do today" list: logins, permanent storage, and an outside service that texts codes, costs money per text and needs a key. Spending money and touching credentials are also on the owner's-word list in `docs/PARALLEL.md`. The spec's own limits check names accounts only.

**4. The people it is for.** This is wagering by people from the age of 14. No money goes in or out, if points truly cannot be bought. Still:

- Apple's age ratings page defines simulated gambling as "Betting or wagering without using real money or in-game currency that can be exchanged for real money", and rates it 13+ when infrequent and 18+ when frequent (read through a tool's summary, as said above). A bet on every poll in every room is hard to call infrequent. Spec 20 admits this of blackjack; spec 15 does not. No store rating applies while the app runs inside Expo Go.
- `bet_max` is 1,000 points, the whole balance a new account gets. A person can lose everything on their first poll, and spec 14 then pays 200 a day for opening the app. Losing and coming back tomorrow is the loop.
- Points buy shouts and private threads with strangers (specs 2 and 17), so winning buys more contact.
- A stake raises the heat of a poll about a person (spec 1, answer 4).
- Rule 5 points the safe way: it never makes a person stay put to keep their points. It should stay, exit or not.

Safe, in a line: the owner decides whether wagering belongs here at all; if it does, a `bet_max` that is a small part of a balance, no stake on your own poll, and no early close of a poll that has stakes.

**5. Claims.** None of these is in `docs/DECISIONS.md`: `bet_min_votes` 5 "(owner)"; that points can never be bought (spec 14, "owner's decision"), on which "no money is involved" rests; that the owner "has decided they're worth it" of logins and permanent storage (spec 13). The one description of the point system DECISIONS records is "kinda like twitch bits", and bits are bought with money (my knowledge, not checked today), so "never bought" needs the owner's own word more than most.

**6. What it touches and how big it is.**

- Normal by itself: it reads a poll's close and result and changes balances, so it reaches into two other features. Those two, and accounts under them, are not built.
- State: the stakes on each open poll. Memory is not enough if a stake must survive a restart or be returned after one.
- No dependency of its own. Spec 13 brings a database and a texting service: changes to hub files, and credentials.
- It has a screen: placing a stake, your own stake, and what you won or got back.
- Inferred, and a question for the owner in the brief's own terms: what forces accounts is that points must last. A bet lasts five minutes. If points lasted only as long as the server runs, specs 14 and 15 would need no account, no texts and no storage.

**7. Where it meets the other specs.**

- Spec 1: rules 3, 4 and 5 and the live counts, as in answer 1.
- Spec 14: its case 1 still says a new balance is 100 where its setting says 1,000, so the amounts across these specs need one more pass.
- Specs 18 and 19 award badges and rank members by "lifetime points earned". Two members who bet against each other and win in turn each earn the other's stake again and again while their balances stay where they began. With this spec, those badges and boards can be farmed.
- Specs 16 and 20 are the other wagering features, and belong in the same decision.
- Spec 11: a muted member can still stake.

**8. Questions for the author (4), to send only after the owner's decision.**

1. May a member stake on a poll they created? Recommended: no, his lean; and a poll with a stake on it cannot be closed early by its creator.
2. Is leaving the room meant to be a way out of a losing bet? Recommended: keep rule 5 and say so in the spec. The other way round would hold people in place for points.
3. What happens to stakes when the server restarts, or the poll's room ends? Recommended: every stake is returned, which means stakes are stored as balances are.
4. May a member stake more than once on one poll? Recommended: once, on one answer.

Defaults the lead could set: points left over from rounding are lost; a stake that arrives after the close is refused.

**9. What needs the owner's word.**

- Whether people of 14 to 22 stake points in this app at all. Recommended: not in the one-day build, and decided in the owner's gamification thread together with specs 16 and 20, as one decision.
- Accounts by phone number, with a paid texting service and permanent storage (spec 13). Recommended: not today.
- Whether points must outlive a restart today. Recommended: no. Then points, and betting if it is approved, could be tried with no accounts.
- "Points can never be bought": written into `docs/DECISIONS.md` if it is the owner's rule.

**10. Verdict.** The owner decides first.

## The group as a whole

**An order to build them in.**

1. The shared piece, which is no one's spec: a way for a feature to learn a room's members, who left and which rooms ended, and, for the pulse, each message delivered. Specs 1 and 7 wait on it, and by a skim so do 2, 6, 11, 12, 16, 17, 19 and 20. If it reaches into `packages/shared/src/room-step.ts`, it goes after the open branch (fact 5).
2. Room polls, without rule 7.
3. Question of the day at its cut line. It does not need the shared piece (inferred), so it can start at once.
4. Crowd pulse, if the owner wants it.
5. Polls' rule 7, with spec 4, once the room step says which room ended into which.
6. The answer's mark (spec 8 rule 3), with or after spec 3.
7. Betting, after the owner's decision and after specs 13 and 14.

**What could be built at the same time.** Confirmed: no two of the four are free of shared files. Each adds a line to `packages/shared/src/protocol/index.ts` and to `apps/server/src/handlers/index.ts`, which `docs/PARALLEL.md` expects; and each adds settings to `apps/server/src/config.ts`, sentences to `apps/mobile/src/wording.ts` and a part to `apps/mobile/src/screens/ChatScreen.tsx`, which it does not. For those three, the rule in `docs/PARALLEL.md` applies: each builder owns a named part, and one owns the imports. Under that rule:

- Question of the day at its cut line and polls without rule 7 can be built together. They share no file of their own.
- The pulse can be built beside polls once the shared piece has landed. It cannot be built beside anything that changes `apps/server/src/handlers/rooms.ts`: the answer's mark, spec 3's tags, and probably spec 2's shout.
- Polls' rule 7, spec 4 and the open branch all change `packages/shared/src/room-step.ts`. One at a time.
- Betting can be built beside nothing: it reads polls and points.

## For the owner: the three things

1. **Betting (15) cannot start, and it is yours to decide.** It stands on accounts, points and polls, none of which is built. The file says you agreed to accounts, to points that cannot be bought and to the five-vote rule; `docs/DECISIONS.md` records none of that and says nothing about points is decided. Ethan signs every spec "(owner)". It is also wagering in an app for 14-year-olds: by Apple's definition simulated gambling, rated 18+ when frequent.
2. **Polls is the right first build, but it is not "small, needs nothing else" as the file says.** No feature can see rooms today. One shared piece has to land first, and about half of the file's specs need the same piece. It should be built once, before any of them.
3. **Nothing can take a poll down.** A poll about a named person stays in front of the room for five minutes, and a vote can be traced when its member leaves. That is fine for the team's demo and not for strangers.
