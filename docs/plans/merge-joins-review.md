# Merges that join: review findings, kept for the builder's one fix round

Branch `t3/preserve-conversations-on-merge`, reviewed as it stood at `0c66c42` (worktree `C:\Users\leofo\.t3\worktrees\proximity-chat\t3-0c36a7a0`). Three reviewers, by area. The lead collects all three here and sends the builder one round. Written by the lead, 2026-11-14.

## Review A: the step and the wire shape. Verdict: land

No defect in the step, the keeper or the wire shape; every walk comes out as the design's sections 1 to 3 say. Five gaps in the tests and three small points, all in `packages/shared/src/room-step.ts` and `room-step.test.ts`:

1. **Test gap.** The keeper's half walking into a *younger* room is held by nothing (test about line 903 covers the older destination only, as does server case 14b). Room of 4 (older), a and b walk to j and k's younger room, keeper among a and b: j and k are `merged` into the room of 4; c and d, who never moved, get a new room. One step test, about 25 lines.
2. **Test.** The room-id order of `joined` passes with the sort removed (test about line 1088, sort at `room-step.ts` about line 809): crossers are noted in user-id order and already sort right. Give room 9 the later ids.
3. **Test weakened.** The first hold test (about line 153) no longer holds the order of marked groups (rule 6e): it asserted `-2` and `-3`, and now asserts three distinct rooms. Assert `-2`, `-3` and `-4`.
4. **Test.** "Exactly half" (`2 * counted === countedSize`, `room-step.ts` about line 392) is held only by an accident of seed: without it, a split of 3 and 2 whose keeper is among the 2 lets both parts claim, nobody is held, and the split never happens. Only the bounce test (about line 499) would fail, by seed 0's keeper. The three-parts test (about line 657) cannot fail on either single condition removed. Add an uneven split under a seed whose keeper is in the smaller part.
5. **Test.** Nothing holds that a tag is kept only for a crossing out of the *same* room (the `from` half of the key, `room-step.ts` about line 632). Without it: rooms Y and Z both held for O, Y's members cross first, Z's held members get the kept tag; if all but one of Z turn back, the one who goes on is `merged` where case 31 says moved.
6. **Design, small.** The "two" of "each half is at least two" is a bare literal (about line 392), beside the named `MIN_MERGING_MEMBERS`. Name it.
7. **Design, small.** One `joined` array is shared by reference and not frozen (handed to every member's change about line 865). Freeze it about line 806.
8. **Style.** The test file's header does not list the even split or the merge tests.

For `docs/zones/rooms.md`: at most one group can claim a room at a calculation (the kept pass and the count in `joined` lean on it); the tag is read at the calculation that frees a person, not when their hold began; the count in `joined` includes members still held, so it can exceed who ever arrives; a test's seed is searched with the room's real id and its counted members only.

To know at landing: a bundle from before this change fails every room state from the new server, and the reverse. Every phone and tab must reload.

## Added after the reviewed commit, for the last narrow re-check

Head `e868c1e` (the builder's gate: 76 files, 1,225 tests): `main` merged in with Room polls (`13583d7`), no conflicts. Spec 005's case 10 rewritten under a seed for each half (the poll stays with the half that keeps the room, its count drops by the votes of those who left, nobody is told a final count), and its test, which had been passing for the wrong reason (a `null` read as "no counts"). Case 10a new: a room parting in three ends its polls. Case 6 now also asserts `merged` and `mergedFrom`. The headers of `apps/mobile/src/lib/polls.ts` and `components/PollsSheet.tsx` tidied. The re-check reads `git diff 0c66c42..e868c1e` as well as the fix round.

## Review B: the server. Verdict: land

No defect found in the server's behaviour; nothing on the wire can be wrong for an instant; the feature's offer to other features is untouched. Paths are under the worktree, at `0c66c42`.

1. **Test gap.** The production seed draw is never executed: `startTestServer` always replaces a `null` seed with 1 (`apps/server/src/testing/testServer.ts` about line 94), so `start.random.below(EVEN_SPLIT_SEEDS)` in `apps/server/src/handlers/rooms.ts` about line 64 runs in no test. Replace it with a constant and the gate still passes, while every real server would run on a known seed. One test that builds the server with `createServer`, `STARTING_ROOM_CONFIG` and a recording `Random`, and asserts one `below(2 ** 32)`; rooms offer case 11 already builds a server that way.
2. **Test gap.** The "larger of" in the count of name changes (`apps/server/src/rooms/nicknameStore.ts` about line 210): every test has the crosser's count in the room joined at 0, so `Math.max(from, into)` can become `from` alone and all pass. What it would break: a member spends 3 changes in room B, is moved to a new room C, and is merged back into B, and would have 3 fresh changes. One store test beside "renames only the crosser on a clash" (`rooms/roomStore.test.ts` about line 197).
3. **Words.** A crosser is renamed on a name reserved from *another* absorbed room (`nicknameStore.ts` about line 203): R1 (oldest), R2 and R3 merge at one calculation; someone who left R3 once held a name that X in R2 holds now; `reserveReleased` puts it in R1's `given` before any crosser is settled, so X is renamed, and X's phone says someone there already had the name, though nobody in R1 ever did. The safe choice, the same whatever the order, and rare. No code: say it in `docs/specs/004-room-names.md` about line 12 and in the doc of `applyChanges`.
4. **Docs overclaim.** The same line of spec 004 says the names released in the room left are never given in the room joined. Only names released by the time of a merged crossing are reserved; the name of a member who stays behind, or one released after the last crossing, can be drawn in the merged room. Accepted by the design; change the sentence. (Review C's finding 3 is the same thing seen from the phone.)
5. **Style.** `docs/zones/rooms.md` about line 194 still says the feature is not called "without an `entered` or `left`"; it lacks `merged`. The header of `apps/server/src/handlers/rooms.ts` does not say the feature owns the seed, or that it is never sent or logged.

To know: polls are told differently in two cases only. An exact even split is now moves for one half with nothing ended, so the poll stays; and a merge with a sleeping older room now ends the younger room, not the older.

## All three say land. Next

One fix round to the builder (thread `…delegate-task%3Aeae4c545-648e-4406-acf9-8a2998e744cd`) with A's 1 to 8, B's 1 to 5 and C's 1 to 6 and the zone-doc lines, no behaviour change expected except C's finding 4 (the merge path requires a room) and C's 5 (the marker's spacing). Then the lead's gate, a narrow re-check of the round and of `0c66c42..e868c1e`, an approval item on the review queue, and landing on the owner's word. Not sent yet: held on 2026-11-14 at about 18:25 for the usage limit and the Node update.

## Review C: the app and the docs. Verdict: land

No path found where an ordinary merge shows a person something wrong. Paths are under the worktree, at `0c66c42`. Findings 1 and 2 are cheap enough for this branch.

1. **Docs.** `docs/specs/002-core-loop.md` about line 186 lists "a conversation emptied by a merge" under "What must not happen", and two known paths do it, neither under "Accepted for now": the known trap (`docs/zones/rooms.md` about lines 168 and 217: log at R1, a push for a second merge follows the log to R00, the late effect for R0 empties it, the next effect merges into R00 on nothing, so the person sees every line gone and the marker alone); and a ninth merge while away (the held id has fallen off `mergedFrom`, so the phone treats it as a move). Add one "Accepted for now" line naming both, as the lead's.
2. **Tests, behaviour nothing holds.**
   - Two merges while away: in `apps/mobile/src/lib/messageLog.ts` about line 408 and `lib/memberList.ts` about line 109, replacing `includes` with "is the newest id" passes every test, since every fixture has a one-id `mergedFrom`. One test each where the held id is the first of two.
   - The nickname stored on a same-room action (`messageLog.ts` about line 365): only `mergedFrom` is tested there. Add: a `members` action with a new nickname, then a merge, gives the short sentence.
   - "By push and by reply" (`messageLog.test.ts` about line 154): the loop over `reason` proves nothing, since `roomAction` never reads it; the reply path is the hook's effect, which no test holds.
   - The boundary of `MIN_JOINED_SHOWN` (`messageLog.test.ts` about line 269): no room of exactly 2 is shown, so a constant of 3 passes.
   - The hook wiring: that `useSeenNicknames` hands `mergedFrom` on, and that the effect dispatches the nickname with `joined` empty, are held by nothing; `docs/zones/rooms.md` about line 191 should list them.
3. **Docs.** A kept line can show a name that belongs to someone else in the merged room: a sender who left or stayed behind keeps the last name seen, and a member of the older room may already hold it; and the server reserves only names nobody still named there holds, so the name of a member still in the old room at the merge can later be drawn by a newcomer. Rare. The design accepted the first (section 5); neither spec records it. An accepted line in `docs/specs/004-room-names.md`.
4. **Design.** `messageLog.ts` about lines 408 and 354: the merge path does not require a room. The schema allows a state with no room and a non-empty `mergedFrom`, which would keep the conversation under no room with a `merged:null` marker; `String(action.roomId)` hides it. The server never sends one. Add `action.roomId !== null` to the condition and drop `String`.
5. **Screen, suspected (no pictures).** `apps/mobile/src/screens/ChatScreen.tsx` about line 169: the marker has no spacing of its own; several in a row stack tight, and it sits flush against the box after it.
6. **Docs and comments, small.** `docs/specs/002-core-loop.md` about line 67: "It drops a message…" now follows a sentence about the merged room, so "It" reads as the room. Three places still say the screen dispatches only on room id or reader, where the code says lineage too: `messageLog.ts` about line 24, `hooks/useRoomMessages.ts` about line 19, `docs/zones/rooms.md` about line 171. `memberList.ts` about line 77 and `ChatScreen.tsx` about line 190 say "room" where they now mean the conversation; the `ChatScreen.tsx` header does not list marker lines.

For `docs/zones/rooms.md`: marker keys are unique only because a merge always goes into an older room; the stored nickname comes only from room actions, so anything that renames the reader without a pushed room state breaks the sentence; `roomIds` holds only ids the screen rendered.

Not checked by C: nothing was run; no pictures; React's real effect timing; the commits after `0c66c42`.
