# Send limit (spec 007): review findings, kept for the builder's one small round

Branch `t3/add-send-rate-limit`, head `e00d11c`, worktree `C:\Users\leofo\.t3\worktrees\proximity-chat\t3-b8dee9be`. Builder's thread: `thread:delegated-task:command%3Amcp%3A88a2df9a-74f8-4a4a-b9ad-2bebea0dc348%3Adelegate-task%3A3dbf14ee-9f16-459c-bdb5-b4ee34c2d65c`. Written by the lead, 2026-11-14, from the reviewer's report. Not sent yet: held at about 18:30 for the usage limit and the Node update.

**Verdict: land.** Nothing lets the limit miss spec 007's built rules, and nothing is built beyond them. Findings are words and nits; the first two are worth one small commit before landing.

1. `docs/zones/rooms.md` about line 195: the proof line says each spec 007 case was seen to fail with the code it names removed. Case 6 (no room) fails under no removal (the store is never asked about a sender with no room, `apps/server/src/rooms/messageDelivery.ts` about lines 60 to 63), and the two poll assertions were never seen to fail. Except those three in the sentence.
2. `docs/specs/007-send-limit.md` about line 69: "Keeps … for `SEND_WINDOW`" is not what the code does. A person's times are dropped only when their newest is a window old (`apps/server/src/rooms/sendLimitStore.ts` about lines 67 to 81), so someone sending one message every 29 seconds has a kept time about 260 seconds old, up to roughly `SEND_LIMIT` times `SEND_WINDOW` plus a tick. Say so.
3. `sendLimitStore.ts` about line 16: "If the clock ran backwards, a user stays a little longer" understates it. After a step back of S, a person at the limit is refused for up to S plus the window; and a time pushed after a later one breaks oldest-first, so `forgetExpired` can drop a person up to S early and give them a fresh count. Only a clock correction reaches it. Say it; no test needed.
4. `apps/server/src/handlers/rooms.sending.test.ts` about line 269: the comment states as fact a cause that `docs/KNOWN-ERRORS.md` about line 150 records as not confirmed. Say what the case does, not why.
5. `apps/server/src/config.ts` about line 339: `SEND_WINDOW_MS` has no maximum, while `SEND_LIMIT` has one. A very large window means nobody is ever forgotten. Give it one.
6. `docs/specs/007-send-limit.md` about line 83: "Three browser tabs are three limits" holds only for tabs with different identities; plain tabs share one stored id and the second replaces the first.
7. `docs/specs/002-core-loop.md` about line 71: rule 12 still lists four refusals; point to spec 007 as it points to spec 004.
8. Nits: `rooms.sending.test.ts` about line 251 asserts the length of a list the helper built with that length; `timeCount` (`sendLimitStore.ts` about line 89) is used only by the store's test; `docs/KNOWN-ERRORS.md` about line 150 has no blank line before its heading; the "Delegates" line of `apps/server/src/handlers/rooms.ts` about line 22 does not name the send limit.
9. Held by nothing, worth one test each if cheap: the count surviving a reconnection or a replacing connection (a change to key by connection would pass every case); a limit of 1 in the store.
10. For `docs/zones/rooms.md`: the tick's forgetting relies on a delivery moving its user to the end of the map (`sendLimitStore.ts` about lines 62 to 63); a new refusal code reaches an older bundle as "not delivered".

**For the spec's author (the lead), left alone by the reviewer:** the sentence says "send it again", but the text has already left the writing place, so the person retypes it or copies the refused line. This is the first refusal an honest fast typist will meet often. The redesign's "Try again" on a failed line is the cure; until then the lead's default is to leave it.

**To know at landing:** a phone on a bundle from before this change shows a too-fast refusal as "The server did not answer in time…", and a reload cures it; any script or demo that sends more than ten messages in 30 seconds as one user is now refused. The reviewer ran `git merge-tree --write-tree main HEAD` in the worktree, which left one unreferenced tree object in the repository's store; harmless, removed by git's own housekeeping in time.

**Next:** one small round to the builder with 1 to 10, the lead's gate, an approval item on the review queue (`land-send-limit`), and landing on the owner's word.
