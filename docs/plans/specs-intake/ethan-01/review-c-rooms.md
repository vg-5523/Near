# Intake review C: rooms and whereabouts

Specs 4 (Room collision), 6 (Regulars), 9 (No-room radar) and 19 (Room leaderboards) of `docs/plans/specs-intake/ethan-01/specs.md`, handed in by Ethan on 2026-11-14. Written by an intake reviewer on 2026-11-14, by the brief in `docs/SPEC-INTAKE.md`. Paths below without a drive are in the repository, `C:\Users\leofo\IdeaProjects\proximity-chat`.

| # | Spec | Verdict | Size | Waits on |
|---|---|---|---|---|
| 4 | Room collision | Ready once the author answers (3 questions) | Normal | Ethan's answers, and the merge branch landing first: both change the same calculation |
| 6 | Regulars | Ready once the author answers (3 questions) | Normal | Ethan's answers. Rule 4 also waits on the owner; the rest can be built without it |
| 9 | No-room radar | The owner decides first | Normal | The owner: what a count taken from where people are may give away. As written it can be used to find a person |
| 19 | Room leaderboards | The owner decides first | Normal, behind three large specs | The owner: accounts, points and games (specs 13, 14, 16), none of them decided, and whether a score may follow a person from room to room |

## What this rests on

**Read:** `CLAUDE.md`, `docs/SPEC-INTAKE.md`, `docs/TEAM-BRIEF.md`, `docs/specs/SPEC-FORMAT.md`, `docs/DECISIONS.md` (as of commit `b96f3b0`), `docs/specs/001-room-clustering.md` to `004-room-names.md`, `docs/zones/rooms.md`, `docs/PLATFORM.md`. In the code, because a rule depended on it: `packages/shared/src/protocol/rooms.ts`, `packages/shared/src/room-step.ts`, `packages/shared/src/reach.ts`, `apps/server/src/rooms/roomView.ts`, `apps/server/src/rooms/roomStore.ts`, `apps/server/src/handlers/rooms.ts`, and a search of `apps/mobile` for what the app does with a merge. In the worktree `C:\Users\leofo\.t3\worktrees\proximity-chat\t3-b44a4d2e` (branch `t3/oldest-live-room-survives-merge`, one commit, `fd6bf83`, and an uncommitted edit to `packages/shared/src/room-step.ts`): its `docs/specs/002-core-loop.md`, `docs/zones/rooms.md` and `claimFor`.

**Run:** nothing. Every "confirmed" below means read in a file. Every "inferred" means worked out from what was read, and seen nowhere.

**One claim in all four specs.** Each author line reads "Ethan Sisitsky (owner)". `docs/DECISIONS.md` records this list as a teammate's and names no second owner. In these four specs no rule and no setting is marked as the owner's, so nothing here leans on it. Spec 19 leans on other specs that do (see there).

---

## Spec 4: Room collision

**How it sits with the owner's three.**
- *The older room survives.* The spec speaks of "the merged room" and of two sides, as if neither ended. In the app one room carries on, with its chat and its names, and the other ends: its people are moved, their conversation is gone and each gets a new name (`docs/specs/004-room-names.md`). The spec works under either rule for which room carries on, but it never says whether a member is told which of the two happened to them. Since 2026-11-14 that is decided by age, so the notice is the natural place to say it (question 2).
- *Where the nearest group is.* Unrelated. A person with no room is told nothing (case 5).
- *A leaderboard of the oldest rooms.* Unrelated.

**1. Format.** Version 2, and short. What does not do its job:
- "Merge" is never defined, and rule 4 and the second "must not happen" both depend on it (question 1).
- Rule 1 says "every member". A member whose app is closed is sent nothing, and learns nothing of it on reopening (confirmed: `apps/server/src/handlers/rooms.ts` skips a user who is not connected, and the answer to a report carries no merge). The rule can hold only for members whose app is open at that moment.
- Cases with no stated result: the reader is on the side that was moved; one side is a single member; a person with no room arrives in the same update as a merge; a side has members whose app is closed.
- "Update" is not one of the brief's words. It reads as one recalculation.

**2. Already built, or decided otherwise?** Not built, and the brief offers it: "The room telling you it just merged with another" is in its "Fits" column. Confirmed in the code:
- A member whose room carries on is sent, with the changed member list, how many rooms ended into theirs at that update (`roomsEndedInto` in `packages/shared/src/protocol/rooms.ts`). The app shows none of it: nothing in `apps/mobile` reads that field outside test data.
- A member moved in by the merge is sent only their new room, with nothing saying a merge happened (`plainRoomState` in `apps/server/src/rooms/roomView.ts`). So "the merge notice the phones already get" exists for one side only, and the cut line (rule 1) still needs a change on the server.
- Nobody is sent a count per side. The side that carries on gets one list of who arrived, which mixes people from a room that ended, people who had no room, and people moved from a room that carries on (`changesBetween` in `packages/shared/src/room-step.ts`). Rules 2 and 3 need the calculation to say more than it does.

**3. Limits.** Nothing from "cannot do today". It moves nobody. It tells no place, distance or direction. A made-up position gains nothing from it: someone who steers a made-up person into a merge learns the other side's size, which the member list shows them anyway.

**6. What it touches and how big.** Normal: it changes the room calculation in `packages/shared` and what a room state says, which specs 002 to 004 and the app's message list all use. It keeps nothing. No new dependency or setting. One notice on the chat screen, built plainly.

**7. Where it meets the others.** Spec 5 (Welcome card) speaks at the same moment: a person moved in by a merge would get the welcome ("or moved to another", its rule 1) and this notice together. Ethan should say whether that is one notice or two; I would make it one. Specs 1, 7, 17 and 20 each have a rule about a merge and share this spec's picture of it (see "The group as a whole").

**8. Questions for the author.**
1. *What is a merge?* Recommended: a room ended at this update and at least two of its members were moved into yours. Then a lone person whose own room ends as they arrive is a newcomer, as rule 4 wants, and people who walk over while their old room carries on are arrivals, not a merge.
2. *Is a member told which happened to them: their room carried on, or it ended and they were moved?* Recommended: yes. The two sides do not get the same thing, and the owner decided on 2026-11-14 that the older room is the one that carries on.
3. *Who is counted in a side?* Recommended: every member, app open or closed, as the room's own count does. "Your side" is your room as it stood just before, "the other side brought" is how many were moved in at that update, and a person with no room who arrives in the same update is in neither.

**9. What needs the owner's word.** Only the approval every whole feature needs.

**10. Verdict.** Ready once the author answers (3 questions).

---

## Spec 6: Regulars

**How it sits with the owner's three.**
- *The older room survives.* Rule 4 pulls against the reason the owner gave ("Old rooms will be something of value"). Under rule 4 a member keeps their arrival time through a merge, so a person from the room that ended can outrank everyone in the room that carried on. Example: room A began at 6:00 and its longest-standing member arrived at 7:30; room B began at 7:00 and its founder is still there. They merge. A is older, so A carries on and B's people are moved into it. By rule 4 the regular of A is now B's founder, "arrived 7:00", who has been in this room for no time and has seen none of its chat. The spec's own reason for the feature, that the regular "is the one who knows what's going on", holds only for someone from the room that carried on.
- *Where the nearest group is.* Unrelated.
- *A leaderboard of the oldest rooms.* Not the same thing, but the same pull: both reward staying put with the app counted as present.

**1. Format.** Version 2. What does not do its job:
- Rule 2 breaks a tie by name. Ties are the usual case, not a corner: every room begins with all its first members arriving in one update (confirmed: `applyDestinations` in `packages/shared/src/room-step.ts` begins a room with all its ready members at once). And a name can be changed three times in a room (`docs/specs/004-room-names.md`), so a tied member can ask for another name until theirs sorts first (question 1).
- The cut line (rules 1 and 3) leaves out ties. It cannot: with rule 2 cut, a new room has no stated regular.
- Rule 4 covers a merge and nothing else that gives a member a new room without their moving: an even split, being left behind by the majority, a return after timing out. No stated result for any of them.
- No case for a member whose app is closed. They stay a member for up to 30 minutes, so they can be the regular while away (question 2).
- Checklist line 9 says the guesses that were the author's to decide are decided. Both settings are still marked "(guess)".

**2. Already built, or decided otherwise?** Not built. No arrival time is kept for a member today: a room keeps its id, when it began and who is in it (confirmed: `RoomRecord` in `packages/shared/src/room-step.ts`, and `apps/server/src/rooms/roomStore.ts`). The room's own start time is kept and already shown.

**3. Limits.** Nothing from "cannot do today". It moves nobody. It tells no distance or direction. It does reveal more than it admits. A room is a place, so "arrived 23:10" says a named member has been at this spot since 23:10, to people who arrived long after and would not otherwise know. With a made-up position: a made-up person placed within about 1 km of any room is put into it (confirmed: a lone person joins the nearest group in reach, `docs/specs/001-room-clustering.md`, and joins at once, `docs/specs/002-core-loop.md` rule 6e) and is told who has been there longest and since when. That does not place anyone more finely than being in the room does. Asked night after night at one spot, it does say when that spot's longest-staying person turns up.

**4. The people it is for.** The clock time is the risk: at a room around a home or a dormitory it marks who has been there since last night. It also rewards staying, mildly, since the mark is lost on leaving. Safe in a line: show the mark with a rough length of stay ("over an hour"), not a clock time.

**6. What it touches and how big.** Normal. It needs an arrival time for every member of every room, which memory can hold, and a mark and a time on a member that every phone in the room is told, which is the room state specs 002 to 004 already share, or a message of its own. If rule 4 stays, the calculation in `packages/shared` must also say who came by a merge, which it does not today. No new dependency. It changes the member list on the chat screen, built plainly.

**7. Where it meets the others.** Spec 5 (Welcome card) tells when the room began. With rule 4 the two can disagree on one screen: a regular "arrived 7:00" in a room that "began 7:30". Under the branch's rule that happens only when the older room had nobody with the app open; under the rule on `main` today it happens whenever the younger room carries on (inferred from rule 6c in both versions of `docs/specs/002-core-loop.md`). Spec 4 defines a merge, and rule 4 here needs the same definition. Nothing depends on this spec.

**8. Questions for the author.**
1. *Ties.* Every room starts with one, and the name can be changed. Recommended: among members who arrived together, the regular is the one the app has known longest, an order nobody can change, not the name.
2. *Can a member whose app is closed be the regular?* Recommended: yes, shown as away, for as long as they are a member. Dropping them would make the mark jump each time someone looks away from the app for a minute.
3. *A clock time, or a rough length of stay?* Recommended: a rough length, for the reason under 4.

**9. What needs the owner's word.** Rule 4: does seniority cross a merge? Recommended: no. A member's arrival is when they entered the room they are in now, for every kind of change, so the room that carried on keeps its regular. It follows the owner's own reason, and it is one rule where the spec has one for merges and none for splits. Ethan should hear the answer, since it removes his case 4.

**10. Verdict.** Ready once the author answers (3 questions). Rules 1 to 3 and 5 can be built while rule 4 waits.

---

## Spec 9: No-room radar

**How it sits with the owner's three.**
- *Where the nearest group is.* This is not that feature. It tells a person with no room one of three words about how many people are within 5 km, and no where. It answers the brief's open item, "what a person with no room is told besides that they have none", in the most careful way on offer. But the working below is also a first answer to the owner's open question about what "where the nearest group is" would give away: if a three-word count can be turned into one person's position, a direction or a distance to a group cannot be told from exact positions at all. One reading of both gives the group's spot, and a group can be two people.
- *The older room survives,* and *a leaderboard of the oldest rooms.* Unrelated.

**1. Format.** Version 2. What does not do its job:
- The cut line (rules 1, 2, 4, 6) drops the middle band and leaves counts of 5 to 19 with no band at all.
- Rule 5, "told within `radar_update`": of what? The server learns that someone moved only at their next report, up to 30 seconds later.
- Nothing stops the band flipping back and forth when a count sits on a line. The author found the same gap in his own spec 7.
- No stated result for a person with no room and no position (permission refused): there is nothing to count from.
- Whether the count includes the person themself is left to cases 1 and 2 to imply (they imply not).
- Checklist line 6 answers "yes" to revealing no distance. That holds for an honest phone only (see 3). Line 9: all four settings are still guesses.

**2. Already built, or decided otherwise?** Not built. Built today: the line "You are not in a room. A room forms when someone else with the app is near you." (confirmed, `apps/mobile/src/wording.ts`). The owner's word of 2026-11-14 is that a person with no room "gets an honest line for now", so this spec changes what the owner has settled for the moment. One rule already written fits it exactly: `docs/zones/rooms.md` says a feature that tells a phone "a count within a distance" must measure to the centre of each person's privacy square, never to the person, "or it leaks". The spec counts from positions as they are.

**3. Limits: what a made-up position can learn.** Nothing from "cannot do today", and it moves nobody. The rest is the finding of this review.

What the working uses, each confirmed by reading: the made-up-position screen and the `?lat=&lng=` address are in every build, and `?user=` in the address makes another person in a browser tab (`docs/DECISIONS.md`, "Before the app has real users"; `docs/zones/rooms.md`, "How to verify"). There are no accounts, so nothing limits how many people one person can make up. A person has no room when, roughly, no group's founding member and no other lone person is within about 1 km (`docs/specs/001-room-clustering.md`). "Present" includes a person for 30 minutes after they close the app, at the last place their phone reported (`docs/TEAM-BRIEF.md`).

The working itself is inferred. Nothing was run.

1. **Reading the band anywhere.** A made-up person put at any point with nobody within 1 km is told the band for the 5 km around that point. No walking, and nobody counted is told anything.
2. **Getting past "a few".** The spec's one protection is that 0 and 1 people give the same band. Park four more made-up people inside the 5 km, each more than 1 km from the asker. The count is now 4 plus the real people, so the band reads "none or a few" with nobody real there and "some" with exactly one. Nineteen do the same at the upper line. The protection holds only against someone who cannot add people, and anyone with a browser can.
3. **Finding the person.** Move the asking point until the band flips. At the flip the real person is 5 km from it, exactly. Halving the step each time puts that point within a metre or two in about a dozen readings, and three such points fix the person's position. That is about 40 readings, each needing one report and one recalculation: some minutes with one asker, a third of that with three askers working the three points at once. The limit on precision is how exact the person's own reported position is.
4. **Following them.** The same askers, left in place, see the band flip again as the person moves.
5. **What this adds to what is already open.** `docs/DECISIONS.md` already records that who shares a room changes at exact distances, so a made-up position can place a member to within metres. That needs coming within about 1 km, and the person found is put in a room with the finder, so they see a room form. The radar does it from 5 km, never puts them in a room, and shows them nothing. It also finds where someone was when they closed the app, for 30 minutes afterwards.
6. **Who is exposed.** People with few others around them. In a busy place the count stays above 20 whatever one person does, and no flip can be pinned to anyone. So it exposes the lone person the spec's own "must not happen" is written for, and at first that is every user.
7. **The privacy squares alone do not fix it.** Measuring to the centre of each person's 100 m square, as the zone doc requires, turns "within metres" into "which 100 m square", still from 5 km and still unseen.

An honest phone learns little: one of three words about a 5 km circle, on top of what having no room already says.

**4. The people it is for.** As written it lets a stranger find where a lone person of 14 to 22 is, and then walk into range, where the app pairs the two of them in a room of 2. Safe in a line: the band is the same for everyone standing in one large fixed square, a few kilometres on a side, and counts people by such squares, so that moving the asking point inside a square changes nothing. What can then be learnt, with made-up people, is that at least one person is somewhere in an area of several square kilometres. Whether that much is acceptable is the owner's to say.

**6. What it touches and how big.** Normal. A rule about positions and distance belongs in `packages/shared`, and it would be the first thing a person with no room is told beyond having none: today they are sent nothing between the answers to their own reports (confirmed, `apps/server/src/handlers/rooms.ts`). It keeps nothing, and memory holds what it reads. No new dependency. Four new server settings. One line on the page with no room, built plainly. The file's opening note says "the radar look isn't specced": a look that draws people as marks around the reader would promise the direction and distance this spec forbids, so the name is worth a second thought before the look is drawn.

**7. Where it meets the others.** Spec 2 (Shout) also tells something at a distance measured from exact positions, 1 km there, and needs the same answer from the owner; its reviewer has it. Spec 8 (Question of the day) also tells a person with no room something, on the same page. Nothing depends on this spec.

**8. Questions for the author.** They wait until the owner has answered, since the answer may change the feature.
1. *Who is counted?* Recommended: everyone present as the brief defines it, the person themself left out.
2. *The cut line leaves 5 to 19 with no band.* Recommended: the cut is two bands, split at `few_below`.
3. *A count sitting on a line.* Recommended: the band changes at most once per `radar_update`, his own lean for spec 7.

**9. What needs the owner's word.**
1. *May a person with no room be told anything counted from where other people are?* Recommended: not as written. Yes in the large-square form under 4, if the owner accepts what that still gives away. Otherwise it waits with "how rooms are formed from positions that do not give a person away", already on the list of things to settle before the app has real users.
2. *Is this instead of "where the nearest group is", or a first step toward it?* Recommended: take it, corrected, as the whole answer for now, and hold "where" until positions are settled.

**10. Verdict.** The owner decides first: what a count taken from where people are may give away.

---

## Spec 19: Room leaderboards

**How it sits with the owner's three.**
- *A leaderboard of the oldest rooms.* This is not it, and nothing in the file is. The owner's idea ranks rooms across the app by how long they have lasted. This spec ranks the members of one room by points and wins, and lists "app-wide boards" under "Not in this spec". It matches the other board the owner mentioned in the gamification thread, "most points", cut down to one room. `docs/DECISIONS.md` says of that whole thread: "Nothing of it is decided or built."
- *The older room survives.* It gives old rooms a value that this spec does not use. Mechanically the two do not meet: the board is whoever is in the room now.
- *Where the nearest group is.* Unrelated to the feature, but see 3: a score that follows a person is a way to find where that person is.

**1. Format.** Version 2. What does not do its job:
- "Lifetime points earned" and "games won" are defined nowhere. Does a returned stake count as earned? Winnings from a bet? Do a reaction race (spec 12) or a blackjack hand (spec 20) count as games won?
- "Keeps: nothing beyond what specs 14 and 16 keep" is wrong. Spec 14 keeps a balance, not points earned. Spec 16 keeps "each game until it ends", not a count of wins. Rule 3 also needs the time each figure was reached. No spec keeps any of the things the boards rank by.
- Rule 4 covers a member joining or leaving. Nothing says a board changes when a figure does, such as a member winning while in the room.
- Rule 5 needs spec 18's switch, and "Depends on" does not list 18. The cut line (rules 1, 2, 4) drops rule 5, so the cut version has no way off the board at all.
- No stated result for a member with no wins at a game (are they on that game's board, in a room of 2?), or for what a member with badges off is told of their own rank.
- Checklist line 9: the one setting is still a guess.

**2. Already built, or decided otherwise?** Not built. It stands on accounts, permanent storage and an outside SMS service (spec 13), all on the brief's "cannot do today" list. Decided otherwise in one respect: the owner approved names that are "new in each room" (2026-11-14). A figure that follows a person into every room works against that (see 3).

**3. Limits.** It needs logins and permanent storage through spec 13, and the spec says so. It moves nobody and tells no distance or direction. It reveals more than it admits. Its "Reveals" line says each ranked member's points and wins are shown to their room. It does not say that these figures change slowly and are close to unique, so the person with 48,350 points and 37 chess wins is recognisably the same person in every room, under every new name, across days and restarts. Spec 18 admits exactly this for badges, and a badge has three steps where a board has an exact number. In a room of five or fewer, every account is on the board.

With a made-up position, inferred: a made-up person placed within about 1 km of any room is put into it and told its boards. Swept over the rooms of a campus, that answers "where is that account now", for anyone ranked, to the size of a room. The person looked for sees one more member in their room. Today a member can be followed between rooms only with a modified app, by a key that lasts until the server restarts (`docs/DECISIONS.md`, "Before the app has real users"). The board gives the same thing to an ordinary app, and for good.

**4. The people it is for.** Two things. A person can be recognised and followed from place to place by their score, as above. And if "points earned" counts winnings, the rank rises with how much a person bets (specs 15, 16 and 20), not with how well they do, which is a public push to wager. Safe in a line: show the order and a rough tier, not a figure; list a member only once they have chosen to be listed; and rank by wins, not by points earned.

**5. Claims.** None of its own. It depends on spec 13, which says of logins and permanent storage that "the owner has decided they're worth it", and the file's opening notes ask for the brief to be changed to match. Neither is in `docs/DECISIONS.md`, which says nothing of the point system is decided. That is for the reviewer of 13; it is why this spec cannot start.

**6. What it touches and how big.** Normal by itself: its own message, handler and screen, reading two other features' figures and the room's members. It cannot start before specs 13 and 14, or 16 for the game boards, and those are large: accounts are a new mechanism that others depend on. Memory alone cannot hold what it ranks by, since those figures are meant to survive a restart. It has a screen, built plainly.

**7. Where it meets the others.** Depends on 13, 14, 16 and, for rule 5, 18. Shares "lifetime points earned" and "games won" with spec 18, which leaves them just as undefined. Nothing depends on it.

**8. Questions for the author.** They wait until the owner has answered.
1. *What is shown beside a ranked member: the exact figure, or only the order?* Recommended: the order and a rough tier.
2. *What counts as "points earned" and as a "game won"?* Recommended: everything awarded except a returned stake; only spec 16's games. One definition for specs 18 and 19, and one spec named as the keeper of the figures.
3. *Does a board change when a figure changes while its member is in the room?* Recommended: yes, within one update.
4. *The cut line has no way off the board.* Recommended: keep one in the cut, and list a member only once they choose it.

**9. What needs the owner's word.**
1. Accounts, points and games are not decided. This spec waits on that, whatever else is said.
2. *May a score follow a person from room to room?* Recommended: only as an order and a tier, and only for members who chose to be listed. As written it undoes "new in each room" for the people most likely to care about their rank.
3. If the owner wants the board of the oldest rooms, it needs a spec of its own. Nothing in this file builds it. It needs no accounts, since a room already records when it began, but it has to say what a room is called without saying where it is.

**10. Verdict.** The owner decides first: accounts, points and games, and whether a score may follow a person.

---

## The group as a whole

**The file's picture of a merge.** Ethan's specs treat a merge as two rooms becoming a third in which nothing ended: "the merged room" (spec 4), "each member keeps their arrival time" (spec 6), "the open polls of both stay open in the merged room" (spec 1), "a merge into another room does not count as leaving" (spec 17), "the table continues" (spec 20). In the app one room carries on and the other ends, and since 2026-11-14 the older one carries on. Each of those rules needs saying again for the two sides. One sentence to Ethan covers all five, and the other reviewers have three of them.

**An order to build in.**
1. The merge branch, `t3/oldest-live-room-survives-merge`, lands first. Specs 4 and 6 change or read the same calculation, `packages/shared/src/room-step.ts`, and spec 4's cases should be written against the rule that will be true.
2. Spec 4, once Ethan has answered. His own build order puts it in the first four, and it is the nearest of mine to ready.
3. Spec 6, once Ethan has answered, without rule 4 until the owner has spoken.
4. Spec 9, only after the owner's decision, and in whatever form that takes.
5. Spec 19 last, after 13, 14 and 16, if those are approved at all.

**What could be built at the same time.** Not 4 and 6 if both ride on the room state: each would change `packages/shared/src/protocol/rooms.ts`, `apps/server/src/rooms/roomView.ts`, and the same screen and wording file. If each takes its own protocol file and its own message, as `CLAUDE.md` asks of a feature, what is left in common is the two index files (one line each), `apps/mobile/src/screens/ChatScreen.tsx` and `apps/mobile/src/wording.ts` (confirmed: the room page and the page with no room are both in that one screen file, and all wording is in that one module). Every one of these four changes those two. So: one at a time on the app side, or the lead lands each one's wording and screen change in turn. On the server side 4 (the calculation) and 9 (a count of its own, once decided) would not meet.

**For whoever reviews the merge branch** (inferred from `claimFor` in the worktree; not run, and outside my four specs). Under the branch's rule a group may claim any room of which it holds more than half the members with the app open, and among those the oldest wins. One member out of one is more than half. So an old room with a single person still in it takes in a whole younger room: the crowd is moved, loses its chat and gets new names, and the one person keeps theirs. The branch's own case 20b shows one such member is enough. What may be less plain is that the one person need not walk over: a lone person joins the nearest group within about 1 km (`docs/specs/001-room-clustering.md`), so they are in the crowd's group from where they stand. If old rooms are to have value, and a board is to rank them, this is how one person keeps a room old and moves a crowd into it.

## The three things the owner most needs to hear

1. **No-room radar, as written, can be used to find a person.** With the made-up-position address already in every build, four made-up people get past its "none or a few" protection, and moving the asking point until the word flips fixes a lone person's position from 5 km away without their ever seeing a room form. It is safe only if it counts by large fixed squares, and even then it says someone is in an area. The same working answers your open question about telling a person with no room where the nearest group is: a direction or a distance cannot be told from exact positions at all.
2. **Room leaderboards is not your board of the oldest rooms, and nothing in Ethan's file is.** It ranks the members of one room by points and wins, so it waits on accounts, points and games, which the decisions record as not decided. As written it also shows an exact score that follows a person into every room, which undoes the names you approved as new in each room and lets a made-up position find where a given account is.
3. **"The older room survives" changes what a merge means for these specs, and Ethan's file does not know it.** His merge has two equal sides and nothing ends. Regulars rule 4 would let someone from the room that ended outrank everyone in the old room that carried on; I recommend the old room keeps its regular. Room collision should tell each side which of the two happened to them. And under the branch's rule one person left in an old room takes in a whole younger crowd nearby, which is worth your knowing before a board ranks rooms by age.
