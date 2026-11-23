# Intake review A: Send limit and Room names

Reviewer: an intake reviewer on Fable 5.2, read-only, 2026-11-14. Specs: `01-send-limit.md` and `06-room-names.md` in `docs/plans/specs-intake/owner-01/`. Repository paths below are relative to `C:\Users\leofo\IdeaProjects\proximity-chat`, on `main` at `bcad174`.

**Confirmed** means I read it in the file named. **Inferred** means it follows from what I read and nothing was run.

| Spec | Verdict | Size | Waits on |
|---|---|---|---|
| 01 Send limit | Ready once the author answers (2 questions). Its cut line can be built today | Normal by the rule: one more refusal on the message every feature rides on. The cut line is small. Telling the seconds (rule 3) is the larger half | The lead's two answers; the owner's approval to land. Rule 3 also waits for the change to merges to land |
| 06 Room names | The owner decides first: the scheme, and who reads the lists. Then 3 questions for the author | Normal: a name on the room that every phone is told and every feature reads. The board depends on it | The owner's pick; the lists and their reading; the change to merges landed |

## The three things the owner most needs to hear

1. **Room names: the recommended scheme's own example breaks the one thing you asked for.** "Quiet", as in "Quiet Friday", is already one of the words people's names are made from. Under "A moment" a room's first word is the same kind of word as a person's first word, a mood. The spec's cut line also drops the check that keeps the two lists apart. If you pick "A moment": that check stays in, and the room lists take no word from the people's list.
2. **Room names: nobody can ever change a room's name.** A person can ask for another name three times; a room cannot, a room may last for days, and the board would show its name to everyone. So the lists matter more than the people's lists did, and the reading by someone of 14 to 22 is part of the least version of the spec. You are told you will be asked "later". It needs asking now: who reads them, and may it land unread, as people's names did.
3. **Send limit: it is a brake, not a stop, and "the seconds cost almost nothing" is not what the code says.** After the limit a person can still send 20 messages a minute for as long as they like, on each identity they hold. What stops one person hounding another is the block a person applies alone, decided and not built. The version that says only "too fast" can be built today beside everything in flight. Telling the seconds is the bigger part: a refusal carries a code and no number today.

---

## 01 Send limit

**1. Format.** It follows version 2. What does not do its job:

- Rule 5's order is held by no case. Case 6's sender has had nothing delivered, so it passes whichever check runs first; case 7's long messages come while Ana is under the limit. It needs one: after case 1, at 12:00:12, a message of 501 characters is refused as too long and one carrying another room's id as wrong room.
- Case 5 tells a wait of 10 seconds without saying when Ana's first message was delivered ("by 12:00:09"). It needs "from 12:00:00, as in case 1".
- No case stands on the boundary. By rule 1 ("less than") a message at exactly 12:00:30 is delivered; case 2 uses 12:00:31, which passes under "less than" and "at most" alike.
- Rule 3 does not say whether the number a person is told stays as told or counts down (question 1).
- "Why it belongs" says it "stops a flood". It caps one (question 2).
- "Nothing spans two rooms" sits oddly beside rule 6, under which the count follows a person across rooms. What allows rule 6 is the lead's reading, in the entry "An activity cannot span more than one room", that the rule does not touch what belongs to a person. That is the lead's, not the owner's words.

**2. Already built, or decided otherwise?** Not built. Confirmed: `message:send` has four refusals (`packages/shared/src/protocol/messages.ts`), `apps/server/src/rooms/messageRefusal.ts` makes three checks and the handler one, and nothing in `apps/server/src/transport.ts` limits how often anything is sent. `docs/DECISIONS.md` says "Nothing limits how often a person may send. For whoever specifies it." Nothing decided stands against it.

**3. Limits.** Nothing from "cannot do today". It moves nobody and uses no position. It keeps what it admits: up to ten times per person, for 30 seconds, in memory.

**4. The people it is for.** It protects them. Two honest limits:

- It caps and never escalates. Ten in 30 seconds, sustained, is 20 messages a minute of up to 500 characters each, for as long as the person likes, and "a wait that grows" is a must-not-happen. In a room of 2 that is still one person hounding another. Safe: the block one person applies alone (decided, built with Reporting).
- It can catch an honest fast typist: ten short lines in 30 seconds is a burst some people of this age send. The refused text also leaves the writing place today (spec 002, "Accepted for now": "A refused message stays in the list and leaves the composer"), so the person types it again. Safe: tune the numbers at the first trial, as the spec says; the redesign's way to try a failed message again.

**5. Claims.** All found in `docs/DECISIONS.md`: the owner chose it for a spec ("Four things get a spec now"); Reporting is the vote plus a block; a message of only spaces is sent ("The lead's four small defaults stand"); one person can make several identities ("An account is the identity the phone already has"). "Told which limit and for how long" is recorded as Ethan's proposal, not a decision, and the spec labels it so. "Three reports" is Ethan's number (`docs/plans/specs-intake/ethan-01/for-ethan.md`), not in the record, and not claimed as the owner's. The sentence the preamble says was put to the owner is not in the record; I could not check it.

**6. What it touches and how big it is.** Normal by the pipeline's rule, since `message:send` gains a refusal. State: per person, at most `SEND_LIMIT` times; memory holds it. No new dependency. Two settings in the server's config module, which is not a hub file. No new screen: one more sentence on a refused line.

The cut line is small. Inferred: one code in `packages/shared/src/protocol/messages.ts`, the check beside `apps/server/src/rooms/messageRefusal.ts` and `apps/server/src/rooms/messageDelivery.ts`, two settings in `apps/server/src/config.ts`, one sentence in `apps/mobile/src/wording.ts`.

Rule 3 is the larger half. Confirmed: a refusal is `{ ok: false, code }` and nothing else, and `checkReply` drops any other field (`packages/shared/src/protocol/common.ts`); a refused line on the phone holds a code and no number (`apps/mobile/src/lib/messageLog.ts`). So the seconds need a new way for a refusal to tell a number, which Reporting's mute and Shout's wait will want too. Room polls, on its branch, avoided that: it sends its limits in its state and the phone works the wait out (`docs/specs/005-room-polls.md` on `t3/room-polls`). That way does not serve case 5 here, where the phone has just changed room and holds none of its earlier deliveries.

**7. Where it meets the others.**

- **Reporting's mute** (decided, not built; Ethan's spec 11, rule 3 and cases 4 and 5): a muted member cannot send, the mute follows them into another room, and they are told for how long. It is the same kind of thing: a message refused for a reason kept per person, with a time. Whichever is built first sets how a refusal tells a time, and Reporting must then say which reason is told when both apply. The way features follow rooms gives a feature no means to stop a message (`docs/DECISIONS.md`, "A way for a server feature to follow rooms has landed"); this spec goes round that by being one more refusal inside the rooms feature.
- **Room polls** (`t3/room-polls`): "a poll its own count" is true of open polls only. Its spec records that a member can open and close polls in a loop with no pause, three sends to every member each round. A flood this spec stops has that door left.
- **The change to merges:** a line refused as too fast stays in a kept conversation and goes at the next real change of room, as any refusal other than the room's does (design, section 6). Nothing to add. `QUESTIONS.md` says that change "edits the same two server files that refuse and deliver a message". Confirmed otherwise: the design lists `messageRefusal.ts`, `messageDelivery.ts` and `protocol/messages.ts` as not touched, and the branch's two commits so far touch none of them. The two meet only on added lines in `apps/server/src/config.ts` and `apps/mobile/src/wording.ts`, and, with rule 3, in `apps/mobile/src/lib/messageLog.ts`, which the merge change rewrites.
- **Pause (02):** the count is the person's, so pausing and resuming does not reset it. **The board (04):** a refused message is told to no feature (confirmed, `messageDelivery.ts`), so it cannot keep a room listed. **Location share (05):** a share is not a message and has its own wait. No two want opposite things.

**8. Questions for the author.**

1. Does the wait a person is told stay as it was when the message was refused, or count down? Recommended: it stays, as a fact about that moment, like every other refused line; the redesign may make it livelier.
2. Is 20 messages a minute, sustained, the intended ceiling? Recommended: yes for the hackathon, with "Why" saying that it caps a flood and that the block is what ends one; no second, longer window now.

**9. What needs the owner's word.** Only approval, as for any whole feature. `QUESTIONS.md` says "nothing", and I agree. Already settled by the owner: several identities per person; a message of only spaces. What `QUESTIONS.md` gets wrong or misses: "the seconds cost almost nothing over the cut line" (see 6); the two server files (see 7); that it caps and does not stop; that the poll loop stays open. My recommendation to the owner differs from the lead's: build the cut line now, and the seconds once the change to merges has landed.

**10. Verdict.** Ready once the author answers (2 questions). The cut line needs neither answer.

---

## 06 Room names

**1. Format.** It follows version 2. What does not do its job:

- **Rule 7 fails on the spec's own example.** Confirmed: "Quiet" is in the people's adjectives (`apps/server/src/rooms/nicknameWords.ts`), and cases 4 and 9 call a room "Quiet Friday", as do the board's cases. Case 12's test would fail on it.
- **The cut line drops rule 7,** the one rule that carries the owner's requirement, and the cheapest to hold: one test. It should leave out rule 5 only.
- **Rule 9 is a step for a person, not a rule of the app.** No test holds it, and it is in the cut line, so the feature is not done until a named person has read the lists. It also asks about words only; the people's lists are held to "every pair must be acceptable, not only every word".
- **No rule says what a list may hold.** The people's lists have theirs written at their head. Here everything is left to one reader (question 2).
- **Rule 1's "if the scheme uses it, the time the room began"** is undefined: whose clock, and whether a time word tells the truth (question 1).
- **Rule 8** does not say which number; case 10 says "such as", and case 11 "may be given any name": neither has one result a test can check (question 3).
- **"A room's name that could be read as a member's name"** takes judgement. The part that can be checked is rule 7.
- **"Depends on" leaves out the change to merges,** which rule 4's last sentence and case 6 need (see 2).
- **"Holds for whichever scheme" is true of the two word schemes only.** A hangout: every name is a kind of place, which rule 9 tells the reader to strike. A call sign: the radio alphabet holds Romeo, Charlie, Mike, Oscar, Victor and Juliett, which read as people; rule 8 gives "Kilo 7 2". The minute it began: there is one candidate, so `ROOM_NAME_TRIES`, rule 7 and rule 9 mean nothing, and the spec needs a rule for whose clock, since the board shows a name to people anywhere.
- The title. `docs/specs/004-room-names.md` is the landed spec for people's names. A second spec called "Room names" repeats in the docs the confusion the owner wants out of the app.

**2. Already built, or decided otherwise?** Not built. Confirmed: a room is told as an id, a start time and members (`packages/shared/src/protocol/rooms.ts`). Decided: "Rooms get names, by a scheme different from people's". One part is not true on `main`: an even split ends the room there and both halves get new rooms (spec 002, case 14). Rule 4's last sentence and case 6 hold only once the change to merges has landed.

**3. Limits.** Nothing from "cannot do today". It moves nobody and tells no distance. It reveals more than "nothing about a person" admits: a name is the first thing about a room that a person can say outside the app, and it outlasts every member's stay. A nickname is new in every room and a room id is never shown. Anyone told a name who then lands in a room knows they have found that group, and with the made-up-position screen in every build they can look from anywhere by trying spots. Without the board this adds little to what a nickname already gives; with it, it is the board's main risk, as that spec says.

**4. The people it is for.**

- A name nobody can change, for days, perhaps on a public board. A room of 14-year-olds can be stuck with one they find embarrassing. Safe: neutral or positive words only, and every pair read, before it leaves the team.
- A named room becomes a known group, something to seek out or to avoid at a school. Safe: accept it while the users are the team; take the made-up-position screen out of a release build, which is already on the list before real users.
- No money, private contact or pressure to return.

**5. Claims.** All four are in `docs/DECISIONS.md`: different schemes for rooms and people; the older room survives and a merge joins conversations; an even split keeps the room with one half at random; a person is recognisable from room to room only by choice. Confirmed: the four schemes are on the review queue (`docs/plans/ui/phase3/queue.json`, item `room-names`), unanswered when I read it.

**6. What it touches and how big it is.** Normal. State: each living room's name and each ended room's name for `ROOM_NAME_REST`; memory holds it. No dependency; two settings in the server's config module. No new screen: a name in the room's header line, plain now, and the top bar of the new look later. Inferred files: `packages/shared/src/protocol/rooms.ts`, `apps/server/src/rooms/roomStore.ts`, `apps/server/src/rooms/roomView.ts`, a word-list file beside `nicknameWords.ts`, `apps/server/src/config.ts`, `apps/mobile/src/wording.ts`, `apps/mobile/src/screens/ChatScreen.tsx`, and every test that builds a room by hand. Confirmed: neither `t3/room-polls` nor `t3/add-personal-cuss-filter` adds a file that builds one (a search for `beganAtMs:` at their heads gives the same list as `main`).

**7. Where it meets the others.**

- **The board (04) depends on it,** and makes rule 5 worth keeping: with the cut line, a room 0 minutes old can carry the name of the three-hour room that just left the board.
- **The change to merges:** rule 4 agrees with it everywhere. It rewrites the files this needs (`protocol/rooms.ts`, `roomStore.ts`, `roomView.ts`, `handlers/rooms.ts`, `testing/roomScene.ts`; confirmed in the design's section 10 and on the branch), so this is built after it lands.
- **Pause (02):** a pair who pause and resume in turn begin a new room each time, and each ended name rests for six hours. People with made-up positions can use the names up, after which rule 8 numbers every room. Not harmful; worth one line under what is accepted.
- **The limit on a room's width:** more rooms begin side by side, each with a name that has nothing to do with its neighbour's, as the spec's must-not-happen asks. No conflict. **Send limit, Rough positions, Location share, polls, the cuss filter:** nothing but added lines in the same screen and wording files.

**8. Questions for the author.**

1. Does a time word tell the truth? "Slow Tuesday" can begin on a Friday. Recommended: no. A name is drawn and never a fact, rule 1 loses "the time the room began", and no question of clocks arises. Only "the minute it began" needs the time, and then the spec needs a rule for whose clock.
2. What may a list hold? Recommended, after the people's lists: neutral or positive words; every pair acceptable, not only every word; no place or kind of place; no given name; no word from the people's lists.
3. Rule 8: which number, and does a numbered name rest too? Recommended: the lowest from 2 that is neither in use nor resting, as for people's names.

**9. What needs the owner's word.**

- **The scheme,** already on the queue. Recommended: "A moment", with rule 7 kept and time words that claim nothing. The item should tell the owner what the first of the three things above says, and that a hangout name is a kind of place.
- **Who reads the lists, and whether it may land before they are read.** Spec 004 landed unread, on the owner's word for that once. Recommended: a teammate reads both lists and the pairs before it lands, since nobody can change a room's name; if nobody can today, it lands for the team and the record says unread.

From `QUESTIONS.md`: the scheme is truly the owner's. The rest follows from decisions already made: the name stays with the older room ("When rooms merge, the older room survives"), and with one half of an even split ("An exact half-and-half split keeps the room"); that it never comes from where the room is follows from the brief's rule that a position is private. It misses: the reading is asked "later" though it gates the build; "Quiet"; that its cut-line choice offers the owner the removal of their own requirement; and what a name gives away once it can be said aloud.

**10. Verdict.** The owner decides first: the scheme, and who reads the lists.

---

## The two together

**Order.** Send limit's cut line first, today. Room names after the owner's pick and after the change to merges has landed. Send limit's rule 3 after the change to merges too, since both need `apps/mobile/src/lib/messageLog.ts`.

**At the same time as each other:** yes. They share only added lines in `apps/server/src/config.ts` and `apps/mobile/src/wording.ts`; keep both sides.

**Beside the work in flight:**

- Send limit's cut line: yes. Expect textual conflicts on added lines in `apps/server/src/config.ts` (three branches add there) and `apps/mobile/src/wording.ts`, and perhaps a small one in `packages/shared/src/protocol/messages.ts`, where `t3/room-polls` changes a line six lines above the list of codes.
- Room names: not beside the change to merges. Beside polls, the cuss filter and the width limit, yes, with conflicts on added lines in `ChatScreen.tsx` and `wording.ts`.

## What I read

`CLAUDE.md`; `docs/TEAM-BRIEF.md`; `docs/specs/SPEC-FORMAT.md`; `docs/DECISIONS.md`; `docs/SPEC-INTAKE.md`; `docs/PLATFORM.md`; `docs/specs/002-core-loop.md`, `004-room-names.md` and `README.md`; `docs/zones/rooms.md`. The six specs' one sentence and "Depends on", `04-oldest-rooms-board.md` whole, and `QUESTIONS.md`. `docs/plans/merge-joins-design.md`. The head of the review queue's `queue.json`.

Code, on `main`: `packages/shared/src/protocol/messages.ts`, `rooms.ts` and `common.ts`; `apps/server/src/rooms/messageRefusal.ts`, `messageDelivery.ts`, `nicknameStore.ts` and `nicknameWords.ts`; `apps/server/src/handlers/rooms.ts`; `apps/server/src/featureRooms.ts`; `apps/mobile/src/hooks/useRoomMessages.ts`, the head of `apps/mobile/src/lib/messageLog.ts`, and the refusal sentences in `apps/mobile/src/wording.ts`.

Branches, by `git diff` and `git grep` only: the list of files each of the four changes against `main`; on `t3/room-polls`, its changes to `protocol/messages.ts` and `config.ts`, its `protocol/polls.ts` and the limits in its spec; on `t3/preserve-conversations-on-merge`, its two commits' changes to `handlers/rooms.ts` and `config.ts`.

Not read: the design for the limit on a room's width, which I did not find; the app's screens beyond the lines named. Nothing was run.
