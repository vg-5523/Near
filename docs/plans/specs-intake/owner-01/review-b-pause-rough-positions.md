# Intake review B: Pause, and Rough positions

Written 2026-11-14 by an intake reviewer the lead started, on Fable 5.2. Read-only: this file is the only thing written, and nothing was run but `git` listings of branches and changed files. Repository paths are relative to `C:\Users\leofo\IdeaProjects\proximity-chat`, on `main` at `bcad174`.

| Spec | Verdict | Size | Waits on |
|---|---|---|---|
| Pause (`02-pause.md`) | The owner decides first: whether a paused person leaves at once. Then the author answers 2 questions | Normal | The owner's answer; the author's 2 answers; the merge change landing, which is rewriting the same server files now |
| Rough positions (`03-rough-positions.md`) | Ready once the author answers 3 questions, and then only its cut line (rules 1, 2 and 4) | Small, while the phone decides alone | The author's 3 answers; the owner's yes to build, with no question of its own; the position diagnosis, which is in the same two functions. Rule 3 and the number wait for a real phone |

## What was read, and how far each statement is trusted

**Read:** `CLAUDE.md`; `docs/TEAM-BRIEF.md`; `docs/specs/SPEC-FORMAT.md`; `docs/DECISIONS.md`; `docs/specs/001-room-clustering.md`, `002-core-loop.md` and `004-room-names.md`; `docs/zones/rooms.md` and `docs/zones/mobile.md`; `docs/PLATFORM.md`; `docs/ANDROID-SETUP.md`; `docs/SPEC-INTAKE.md`; all six specs and `QUESTIONS.md`; `docs/plans/merge-joins-design.md`.

**Code read:** `apps/mobile/src/lib/position.ts`, `positionSource.ts` and `positionKeeper.ts`; `apps/mobile/src/hooks/usePositionKeeper.ts`; the report-status part of `apps/mobile/src/screens/ChatScreen.tsx` and of `apps/mobile/src/wording.ts`; `packages/shared/src/protocol/position.ts`; `apps/server/src/rooms/roomStore.ts`; `apps/server/src/handlers/rooms.ts`; in `packages/shared/src/room-step.ts`, `needsCalculation`, `applyDestinations` and `advanceRooms`; the installed `expo-location` types (`node_modules/expo-location/build/Location.types.d.ts`) and its Android source (`LocationHelpers.kt`, `LocationModule.kt`). Expo Go carries its own compiled copy of that library, which cannot be read here.

**Listed with `git`:** the files each branch in flight changes against `main`, committed and uncommitted.

**From memory, not checked** (the SDK and the phones are newer than this reviewer's training): what figure Android gives with approximate-only permission, what an iPhone gives with "Precise" off, that Google's balanced setting does not use GPS, and that the emulator's `geo fix` takes no accuracy. Each is marked "memory" where used.

---

## Pause

**1. Format.** It follows version 2. Four parts do not do their job:

- The cut line leaves out rule 7, the only limit on leaving and rejoining. Without it a person can pause and resume every few seconds. The least worth having needs a limit.
- Cases 2 and 9 say the member left behind "has no room a minute later". That holds only with nobody else within 1 km: with someone in reach, that member is held for a move toward them instead (spec 002 rule 6e, spec 001 step 2). Each case needs "and nobody else within reach".
- "Must not happen" names a mute and a limit on sending as things a pause must not clear. It leaves out the block one person applies alone (decided, not built).
- No case covers rule 7 and rule 8 together (a pause made with no connection during the wait).

**2. Already built, or decided otherwise.** Nothing of it is built. Nothing contradicts a decision. Two things meet what has landed:

- Rule 6's new name on return is what spec 004 already does ("a room they return to included").
- Spec 004 lets a member ask for another name 3 times in one room, a count that "lasts as long as the room, so leaving and returning gives no more". A resume keeps that count and still hands out a new name, each time, without spending one. With rule 7 that is one new name every two minutes; in the cut line it has no limit.

**3. Limits.**

- Nothing from "cannot do today". The pause kept on the phone is device storage, like the user id.
- It changes who is in a room: one person, by their own choice, at once, where the owner's rule is 30 minutes. That is the owner's, and the spec says so.
- It tells nobody a distance or a direction.
- Read: a room is told only the member keys that left (spec 002 rules 6g, 8 and 9), so a pause looks like any other leaving, as the spec claims. A walker also goes from live to gone with no "away" in between.
- Read: on a return the same member key comes back, and every phone that was there shows that person's old lines under the new name (spec 004, "What is built"; `senderNickname` in `docs/zones/rooms.md`). So rule 6's "newcomer" is a newcomer only to people who arrived in between. True of any return today, not new.
- Inferred: a person with no room joins a room at the next calculation, within 5 seconds, where a person who walks waits a minute (spec 002 rule 6e). A pause and a resume is therefore a faster way to change room than walking. With the made-up-position screen it lets a stock phone try a spot every few seconds.

**4. The people it is for.** This is the one control that takes a person out of sight at once, so most of it protects them. Three places it does not:

- **A pause can be refused.** Rule 7 refuses it for two minutes after a resume. A person who comes back, finds someone they want to avoid and wants out again is held in the room, and closing the app leaves them listed for 30 minutes. Safe: a pause is never refused; the wait sits on coming back.
- **Leaving and rejoining over and over.** Each round tells the room one left and one arrived, and gives a new name. Safe: keep the wait in the cut line, and make the block follow the member, not the name.
- **Stakes and standing.** Read in Ethan's specs (`docs/plans/specs-intake/ethan-01/specs.md`): a member who staked on a poll and leaves the room gets the stake back, and a game is lost only by a closed app. A pause makes leaving one tap. Inferred: the oldest-rooms board lists a room only at 5 members, so in a room of 5 the group has a reason to lean on a member not to pause. Safe: each staked activity says what leaving costs; the board's spec says a pause is never shown as the cause.

**5. Claims.** All found in `docs/DECISIONS.md`, with two notes.

- The quoted words "a way for a person to stop being placed in rooms for a while, without closing the app" are the record's wording of an item the owner chose by number ("numbers 1, 2, 4 and 5 of six"). They are the lead's description, not the owner's sentence.
- "Nothing lets a person be found who did not choose to be" is not a decision in the record. The spec marks it as the lead's brief, which is honest.
- Found as stated: no position, no place; the old conversation is gone when a person is moved without a merge; an activity ends when its people are no longer in one room; squares of about 3 km; the block; a name never given twice in one room.

**6. What it touches and how big it is.** Normal.

- Read: it cannot be a feature that follows rooms. What such a feature is handed (`docs/zones/rooms.md`) can read a room and send to it, and cannot take a member out. So it goes in the rooms feature itself: `apps/server/src/handlers/rooms.ts` and `apps/server/src/rooms/roomStore.ts`, with its setting in `apps/server/src/config.ts` and its messages in a new file under `packages/shared/src/protocol/`.
- Read, not run: the calculation in `packages/shared/src/room-step.ts` need not change. Once the store forgets a person's report they are not eligible, the skip test sees the eligible set differ, and step 6a takes them out with no hold.
- On the app: `apps/mobile/src/lib/positionKeeper.ts` and `apps/mobile/src/hooks/usePositionKeeper.ts` (all four triggers must stop: open, reconnect, return to the front, the timer), a key in `apps/mobile/src/lib/storage.ts`, `apps/mobile/src/screens/ChatScreen.tsx` and `apps/mobile/src/wording.ts`.
- State: one stored value on the phone; on the server a time per person, which memory holds. A restart forgets the wait, which harms nothing.
- No new dependency. One optional key in the server's config.
- It has a control and a new whole state of the screen (paused, with no room). Built plainly now; the redesign's inventory needs the state added.

**7. Where it meets the other specs and the work in flight.**

- Nothing depends on it. It depends on rooms only.
- Location share: a pause by either person ends a share at the next calculation (its rule 6). They agree.
- Oldest rooms board: a pause can take a room off the board or, in a room of 2, end it. See answer 4.
- Room names, send limit: nothing. The send limit's count follows the person through a pause, as both specs say.
- The merge change (`t3/preserve-conversations-on-merge`): in function, nothing. A person who resumes has no room, so they enter as a newcomer and are never merged. In files, it has committed changes to `apps/server/src/handlers/rooms.ts` and `apps/server/src/config.ts` and uncommitted ones to `apps/server/src/rooms/roomStore.ts` and `apps/mobile/src/lib/positionKeeper.test.ts`. Pause needs all four.
- The 1 km width: nothing opposite. A person who resumes beside a room that is already as wide as allowed may not get back into it, which rule 6 and case 6 do not foresee.
- Room polls (`t3/room-polls`): a pause is a member leaving, so their votes are removed (its rule 5). One added line each in `ChatScreen.tsx`, `wording.ts`, `config.ts` and the protocol index.
- The cuss filter (`t3/add-personal-cuss-filter`): one added line in `apps/mobile/src/lib/storage.ts`, and `ChatScreen.tsx` and `wording.ts`.
- The phone tools (`t3/phone-emulator-dev-tools`): `apps/server/src/config.ts` only.

**8. Questions for the author.**

1. May a pause ever be refused? As written, yes, for `PAUSE_AGAIN_WAIT` after a resume. Recommended: never. Put the same wait on resuming, counted from the pause. It limits the rounds just as well, and the way out always works.
2. Is the wait part of the least worth having? As written the cut line drops it. Recommended: keep it in the cut line, and cut only rule 8. Without it the room can be flooded with arrivals and departures, and names are free.

**9. What needs the owner's word.**

- **Does a paused person leave at once?** `QUESTIONS.md` is right that this is the owner's: it is an exception to "a user counts for 30 minutes", and who counts toward a room is theirs. Recommended: at once, as the spec leans.
- **What `QUESTIONS.md` misses for this item:** that a pause can be refused (question 1 above); that the cut line's "leave and rejoin over and over" also means a new name every round, past spec 004's three; and that a pause is a one-tap way out of a staked poll. The first two are the author's to fix before the item is shown; the third belongs with Ethan's specs.
- Its three choices should read: as written with the wait moved to resuming (recommended); the cut line, which now keeps the wait; not now.

**10. Verdict.** The owner decides first (whether a paused person leaves at once), and the author answers 2 questions.

---

## Rough positions

**1. Format.** It follows version 2. Four parts do not do their job:

- Rule 3 uses a number that is in no Settings table: "the time a report already allows". Read: it is 10 seconds in the code, for the permission question and the reading together (`DEVICE_WAIT_MS` in `apps/mobile/src/lib/positionSource.ts`), and spec 002 does not list it.
- Rule 3 has a case with no stated result: the first reading is too rough and the second does not come in time. Is the person told "too rough" or "no position found"?
- Case 7 has no single result. Dee "stays a member of the room she was in" only if her last used reading was still with that room. If it had already put her with the other group, her hold runs out on that reading and she is moved during the two minutes. The case needs where that reading was.
- The demo is not a 30-second demo, and the spec says so. It leaves open whether a made-up figure is part of the feature.

One overstatement: the demo says "in place of putting you in a room across the street". At 500 m a reading good to 200 m is still used, and it can still do that. The limit stops only readings that are wildly off.

**2. Already built, or decided otherwise.** Not built. Read: the app keeps latitude and longitude and drops the figure (`apps/mobile/src/lib/position.ts`, `readLocation`), and a report carries a position and nothing else (`packages/shared/src/protocol/position.ts`). Nothing contradicts a decision. In effect it adds a third cause to spec 002 rule 2, "an app with no position sends no report".

**3. Limits.**

- Nothing from "cannot do today". `docs/PLATFORM.md` has the figure as available in Expo Go on both kinds of phone.
- It changes who ends up in which room: fewer readings place people. That is its purpose, and the owner's.
- It tells nobody a distance or a direction.
- It keeps nothing, as long as the figure stays on the phone. If the figure travels to the server, as the location share's rule 12 wants, the server and one other member learn something new about a person: how well their phone knows where it is, which hints at indoors or outdoors. The spec's "keeps nothing" should say the figure does not leave the phone.

**4. The people it is for.** No risk to other people. Two costs to the person:

- **Dropped while talking.** A person whose readings stay rough is shown as away after a minute, though they can still send and receive, and is out after 30 minutes. In a room of 2 the other person loses the room too. This follows from the owner's own rule and the spec states it.
- **Shut out without knowing why.** Read: the app asks for fine and approximate location together, and counts either as permission given (`LocationModule.kt`, `isMissingForegroundPermissions`; the app reads only `granted`). So a person who picks "Approximate" on Android, or turns "Precise" off on an iPhone, passes the permission check. Memory: their readings then carry a figure of about 2 km or more. Under this spec they are never placed, and are told their position is "too rough", which waiting will never cure. Today they are placed, somewhere up to a couple of kilometres off. Safe: tell them the cure is to allow precise location. The phone can tell (read: the permission answer carries `fine` or `coarse`, and `full` or `reduced`).

**5. Claims.**

- "The owner chose this for a spec … as 'ignoring a position the phone itself says is very inaccurate'": in the record, with the same note as for Pause. The words are the record's, for an item chosen by number.
- "It was put to them with: 'Today every reported position is used'": not in `docs/DECISIONS.md`.
- "An open app keeps its person present, the choice the owner turned down": found.
- "Whether the app always asks for a sharper one is already on the owner's queue": the record says it is "to settle at the first trial on phones". It does not say it is on the queue.
- The figures phones give (tens of metres from Wi-Fi, hundreds to thousands from masts) are marked as the lead's memory. Nothing here confirms them.

**6. What it touches and how big it is.** Small for the cut line with the phone deciding alone: one area, no server, no protocol.

- Files: `apps/mobile/src/lib/position.ts` (keep the figure), `apps/mobile/src/lib/positionSource.ts` (a new outcome beside "permission refused" and "unavailable"), `apps/mobile/src/lib/positionKeeper.ts` (the status), `apps/mobile/src/screens/ChatScreen.tsx` and `apps/mobile/src/wording.ts` (one sentence), with tests in `apps/mobile/src/lib/pureLogic.test.ts` and `positionKeeper.test.ts`.
- A made-up figure adds the debug screen and the address's parameters.
- Normal if rule 3 is built (the reading is restructured inside its 10 seconds) or if the figure goes to the server (the report changes, which every server test sends).
- State: none. No dependency, no config. One more line of status on the screen.

**7. Where it meets the other specs and the work in flight.**

- Location share's rule 12 depends on it for the figure, and that rule is outside the share's cut line. Nothing else depends on it.
- Pause: nothing opposite in function. Both change `positionKeeper.ts`, `ChatScreen.tsx`, `wording.ts` and `positionKeeper.test.ts`.
- The merge change: `QUESTIONS.md` says this spec is "clear of everything in flight". Not quite. The merge change has an uncommitted edit to `apps/mobile/src/lib/positionKeeper.test.ts`, and its design goes on to `ChatScreen.tsx` and `wording.ts`.
- Room polls and the cuss filter: `ChatScreen.tsx` and `wording.ts`, one added line each.
- The 1 km width: they pull the same way. Fewer wild readings mean fewer rooms stretched by one.
- The position diagnosis: the same two functions. See below.

### The emulator observation

**Where the spec and the diagnosis touch the same code.**

- `readLocation` in `apps/mobile/src/lib/position.ts`. It sets how the phone is asked (`Accuracy.Balanced`, and whether Android's own dialog may show) and what is kept of the answer. The spec's rule 1 changes what is kept; rule 3 adds a second ask at another setting. The diagnosis has to look at the same call and the same answer.
- `readDevice` and `withDeadline` in `apps/mobile/src/lib/positionSource.ts`. Read: an answer of nothing, a thrown error and no answer in 10 seconds all become the one outcome "unavailable". The diagnosis has to tell those three apart to learn which happened. The spec adds a fourth outcome in the same place.
- After those: the status in `positionKeeper.ts`, `reportWords` in `ChatScreen.tsx`, and `wording.ts`.

Two builders in those two functions at once will collide. One builder for both, or the diagnosis first.

**What the spec assumes that the observation puts in doubt.**

1. **That a phone asked the rough way answers with a rough reading.** The whole spec rests on a reading arriving with a figure to compare. On the emulators Android had a position and the app got nothing. Read in the installed library: `Balanced` becomes Google's "balanced power" setting, and with the dialog switched off the request goes straight to Google's location service, whose empty answer is thrown as "current location is unavailable". If the suspicion is right, an Android phone whose owner declined Google's Location Accuracy gives no reading at that setting, not a rough one. The failure seen today is then outside this spec, and the spec's own case (a figure in the hundreds or thousands) arises mostly on phones with that service on, on iPhones, and with approximate permission.
2. **Rule 3's trigger.** The second, sharper ask happens only after a reading that is too rough. In the failure seen there is no reading, so no second ask, and the person is told "no position found" when a sharper ask might have found one. If the diagnosis ends with the app asking the sharp way first or always, which the record says the lead would try, rule 3 has nothing left to do and "Not in this spec: asking for a sharper reading all the time" is overtaken.
3. **That two asks fit in 10 seconds** (case 3). The record already notes that a sharper fix can take longer than the 10 seconds the app waits.
4. **The number.** 500 m was chosen to sit between two kinds of reading that the lead recalls and nobody has seen. Whether the team's phones give either kind at this setting is what is unconfirmed.
5. **Checking it.** Memory: the emulator's `geo fix` sets no accuracy, so an emulator cannot give a rough reading on demand. Until the diagnosis is settled it gives the app no reading at all. So this spec can be checked only by tests and a made-up figure.

Rules 1, 2 and 4 survive whatever the diagnosis finds: whenever a reading does come with a figure, they hold. Rule 3 and the number do not.

**8. Questions for the author.**

1. A person who allowed only approximate location is too rough for good. What are they told? Recommended: a thing of its own, that the phone is allowed only an approximate position and precise location is needed. Still no position.
2. Is a made-up figure part of this spec? Recommended: yes, an optional figure beside the made-up position. Without it the feature is checked by tests alone and cannot be shown.
3. Does the figure leave the phone? Recommended: no. The phone decides alone, and the location share brings the figure to the server in its own change if its rule 12 is ever built.

Three corrections that need no answer: give case 7 the place of Dee's last used reading; drop "across the street" from the demo; take rule 3 out of what is built now (answer 9).

**9. What needs the owner's word.**

- **`QUESTIONS.md`'s one question, "is a rough reading no position, or proof that the person is still there?", already follows from the owner's decision** "no position, no place" (2026-11-14), which chose the app as built over "an open app keeps its person present". Its second choice is the one they turned down, as the item itself says. The record says not to ask again.
- **What is the owner's is the yes to build,** because it changes which readings place a person. Recommended: yes, the cut line only (rules 1, 2 and 4), not "as written". Rule 3 waits for the diagnosis and a real phone.
- **What `QUESTIONS.md` misses:** people with approximate-only location are never placed; at 500 m it does not cure people who stand together landing in different rooms (that is the separate item on the record, about the setting the app asks with); the failure seen today is no reading at all, which this spec does not touch; and it is not clear of the work in flight.
- The number stays a guess. No one should be asked to pick it before a phone has shown its figures.

**10. Verdict.** Ready once the author answers 3 questions, cut line only.

---

## The two together

**Order.**

1. The position diagnosis.
2. Rough positions' cut line, by the same builder or straight after, with the made-up figure.
3. Pause, once the owner has answered and the merge change has landed.
4. Rough positions' rule 3 and its number, after the first trial on a real phone, if they are still wanted.

**At the same time?** No. Both specs change `apps/mobile/src/lib/positionKeeper.ts` and its test, and both add to `ChatScreen.tsx` and `wording.ts`. Rough positions is the smaller and has no owner's question, so it goes first.

**Beside the work in flight.**

- Rough positions can be built beside the merge change, the width limit, polls, the cuss filter and the phone tools, with one-line conflicts in `ChatScreen.tsx` and `wording.ts` and a small one in `positionKeeper.test.ts`. It cannot be built beside the diagnosis.
- Pause cannot be built beside the merge change without two builders in `apps/server/src/handlers/rooms.ts` and `apps/server/src/rooms/roomStore.ts`. `QUESTIONS.md` counts two server files; with `apps/server/src/config.ts` and the keeper's test it is four. It is clear of the width limit. With polls, the cuss filter and the phone tools it meets only in files where each side adds a line.
