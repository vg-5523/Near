# Six specs for the owner: what is still theirs, and what was settled

Written by the lead, 2026-11-14. Revised the same day after the three intake reviews beside it (`review-a-send-limit-room-names.md`, `review-b-pause-rough-positions.md`, `review-c-board-location-share.md`), the lead's answers to them, and the owner's decisions since: a room is named by a call sign, the six merge defaults, the cuss filter landed.

One entry per spec, the spec with the least still open first. Each says what the feature does, what is still with the owner, and what was settled and by whom. Every recommendation is the lead's and none is a decision. The specs are in `docs/plans/specs-intake/owner-01/`.

**Still with the owner, in all:** approval of each as a whole feature; one answer on Pause; one sentence on Rough positions; the reading of ten words for Room call signs; four answers on the location share. The board has no question of its own.

---

## 1. Send limit: being built

**What it is.** A member can have 10 messages delivered in any 30 seconds; one more is refused as "too fast". The count is the person's own, in any room.

**Where it stands.** Its least version, which says "too fast" without the seconds to wait, is being built. The corrected spec is `docs/specs/007-send-limit.md` on the builder's branch; `01-send-limit.md` here is the first draft.

**Still with the owner:** approval to land, as for any whole feature.

**Settled:** nothing needed the owner. Corrected from the first version of this page, both found by reviewer A:

- It said the seconds "cost almost nothing over the cut line". Not so: a refusal carries a code and no number today, so telling the seconds is the larger half, and it waits for the change to merges.
- It said the change to merges "edits the same two server files that refuse and deliver a message". Not so: that change leaves both alone. The two meet only on added lines in the server's settings and the app's wording.

**What the first version missed (reviewer A).** It is a brake, not a stop: after the limit a person can still send 20 messages a minute, on each identity they hold, and what ends one person hounding another is the block a person applies alone, decided and not built. And opening and closing polls in a loop is a flood this does not stop.

---

## 2. Oldest rooms board

**What it is.** Anyone with the app open, with a room or without, sees the ten oldest rooms alive now: a place on the board, the room's call sign and its age. No place, no count, no person. A room is listed only with at least 5 members whose app is open and a message in the last half hour. The age is the room's own: the older room carries it through a merge, and a room that ends loses it.

**What it gives away.** Nothing about where a room is. But a person who gets into a room, by walking there or from anywhere with the made-up-position screen, learns its call sign and so whether it is listed; a former member can watch from anywhere whether that group is still together and talking; and a merge shows, as one entry stopping while another goes on (reviewer C).

**Still with the owner:** approval, as for any whole feature. Nothing else.

**Settled, and by whom.**

- What the board counts is no longer asked. Age, shown only while the room is talking, is the owner's own two statements together: rooms should be active (2026-11-13), and a board of the oldest rooms (reviewer C). Talk time, the real alternative, waits for points.
- The smallest room listed is a setting, the author's: 5, and 2 on the team's server for the hackathon (reviewer C). It now counts only members whose app is open (the lead's answer).
- The least version is everything but marking a member's own room (the lead's answer).

**For the owner to know, each one line and not a question (the lead's answers).**

- The board is empty after every restart, and the server restarts at every landing that changes what it and the app say to each other. During the hackathon no room will be older than the last one.
- The results of the older-room rule are accepted for the team. Two members of an older room can end a younger listed room's entry by standing in it, from anywhere with a made-up position, and a room whose people have all closed the app can be walked off with, age and all. Both go on the list of what to settle before real users.
- Rooms are listed without anyone choosing, because no person is named. "Only those who chose to be listed" was said of a board of people.
- With five as the least, the fifth member cannot leave without taking the room off the board, and a room lasts the night only if phones stay open. That is what people will do.

Spec: `docs/plans/specs-intake/owner-01/04-oldest-rooms-board.md`

---

## 3. Room call signs

**What it is.** Every room gets a call sign from the server when it begins: a word from the radio alphabet and a number from 1 to 99, never 69 or 88, such as "Kilo 7". Ten words and 97 numbers give 970 call signs. It is drawn, never a fact: it says nothing of when or where the room began. No two rooms alive at once share one, and a clash is settled by drawing again, never by a second number. Nobody can change it. It stays with the room through a merge and with the part that keeps the room at a split. A call sign rests for 6 hours after its room ends.

**Still with the owner:** approval, and one reading, already on the queue: **the ten words, and the two numbers left out.** Alfa, Bravo, Delta, Echo, Foxtrot, Golf, Kilo, Tango, Uniform, X-ray. Left out because they read as a person, a people, a place or a drink: Charlie, Juliett, Mike, Oscar, Papa, Romeo, Victor, Yankee, Zulu, Hotel, India, Lima, Quebec, Whiskey; and November and Sierra, as below. The numbers 69 and 88 are never drawn (all the lead's default). One word to look at twice: Delta, a kind of place, which stays in the list until you have read it.

**Settled, and by whom.**

- The scheme: a call sign (the owner, 2026-11-14). The spec is rewritten for it alone.
- The owner's reading of the ten replaces a reading by a person of 14 to 22 (the lead's answer).
- November is out, because with a number it reads as a date, and Sierra is out, because it is also a given name. 69 and 88 are never drawn, since people of this age read something into them (the lead's answer, 2026-11-14, on the author's flags; still put to the owner with the reading).
- When every call sign is in use or resting, the one that has rested longest is given; if none rests, the first word with the next number above 99, which skips nothing (the lead's answer; which result is the author's).
- The least version leaves out only the rest. The test that the room list and the people's lists share no word stays in it: it is what carries "different naming schemes" (reviewer A; the lead's answer).

**For the owner to know.** A room that lasts days keeps one call sign for all of them, where a person can ask for another name three times. And a call sign is the first thing about a room that can be said aloud outside the app (reviewer A).

Spec: `docs/plans/specs-intake/owner-01/06-room-names.md`

---

## 4. Rough positions

**What it is.** When the phone itself says its reading is rougher than 500 m, the reading is treated as no position: it does not place or move the person, and they are told their phone's position is too rough to place them. Everything else is the owner's "no position, no place". The phone decides alone; its figure never leaves it. A made-up position can carry a made-up figure, so that this can be shown and checked.

**Still with the owner:** approval, since it changes which readings place a person, and one sentence:

1. **A person who allowed only an approximate location is never placed.** What are they told?
   - **That the app needs precise location to place them** (recommended, and written in). It names the cure.
   - **The same as anyone with a rough reading.** They wait for something that will never come.

**Settled, and by whom.**

- "Is a rough reading no position, or proof that the person is still there?" is no longer asked. It follows from the owner's "no position, no place", which turned the second answer down (reviewer B; the lead's answer).
- The least version is rules 1, 2 and 4 of the spec: a rough reading is not used, any other is used as today, and the person is told. The made-up figure is built beside it. The second, sharper ask and the number 500 wait for a real phone: on the Android emulators a phone asked the rough way answered with nothing at all, so it is not known that such a phone gives a rough reading (the lead's answer; `docs/ANDROID-SETUP.md`).

**Corrected from the first version of this page (reviewer B).** It said this spec was clear of everything in flight. Not so: the change to merges touches the position keeper's test, the chat screen and the wording, and the position diagnosis now being built is in the very two places this spec changes.

**For the owner to know (reviewer B).** At 500 m this does not cure people who stand together landing in different rooms: that is the separate question of the setting the app asks with, on the queue for the first trial on phones.

Spec: `docs/plans/specs-intake/owner-01/03-rough-positions.md`

---

## 5. Pause

**What it is.** A person switches off being placed. Their phone stops reporting where it is, they leave their room within seconds, and they stay out until they switch it back on, also after closing and reopening the app. A pause is never refused. Coming back has a wait: two minutes from the pause. The room sees only that a member left. Coming back makes them a newcomer, with a new name and an empty conversation, and they are told so before they pause.

**Choices.**
- **Build as written,** with the wait on coming back (recommended).
- **Build the least version,** which keeps the wait and leaves out only the pause made with no connection: such a person looks like a closed app until they come back.
- **Not now.** The only way out of a room is to close the app, and the person is listed for 30 more minutes.

**Still with the owner:**

1. **Does a paused person leave at once?** It decides who counts toward a room.
   - **At once** (recommended, and written in as the default). The room is told within seconds, and a room of 2 ends a minute after one of the two pauses.
   - **Like a closed app.** Shown as away after a minute, a member for 30 more. The person who asked not to be placed is still listed for half an hour.

**Settled, and by whom.**

- A pause is never refused, and the wait sits on coming back, counted from the pause (reviewer B; the lead's answer). The first version refused a second pause for two minutes, which could hold a person in a room they wanted out of.
- The wait is in the least version (reviewer B; the lead's answer). Without it a person can leave and rejoin every few seconds, with a new name each round, past the three changes a room allows.

**For the owner to know (reviewer B).** A pause makes leaving one tap, also out of a poll or a game played for points; what that costs is for each of those specs to say.

Spec: `docs/plans/specs-intake/owner-01/02-pause.md`

---

## 6. Private location share

**What it is.** A member picks one other member of their room and a time, 5, 15 or 30 minutes, and shows them where their phone is. Only those two see it, as an entry in their conversation. It carries no words, and the room is told nothing. Nothing reaches the receiver's phone until they open it. It ends at the time limit, when the sharer stops it, 90 seconds after the sharer's phone stops reporting, or at any change of room for either of them, and nothing is kept afterwards. The sharer is told the whole time that they are sharing. There is a 2-minute wait between any two shares by one person.

**What it gives away (reviewer C).** A track, not a spot: a position every 30 seconds, for up to 30 minutes, following a person who walks away alone for about a kilometre. The place may not be real: a made-up position can be shared from the unmodified app, as a private "come here" to one chosen person. The room cannot see any of it, so nobody can vouch for what happened and the room's vote cannot reach it. A modified app can keep every position it was sent.

**Still with the owner: four things, each written into the spec as the recommended answer.**

1. **Private between two, on the day you ruled out private messages.**
   - **Wordless and private, as you wrote it, for the team only** (recommended). Nothing can be said through it, which is what keeps it apart from the whisper.
   - **Tell the room that a share happened,** without the place or the receiver. The room becomes a witness, and learns something private.
   - **Hold it with the whisper.**
2. **Who may use it.**
   - **A switch, off everywhere but the team's server** (recommended). Off at any demo to visitors or judges, who are not the team, until the list below is met.
   - **On for everyone.** Then the list below has to be met first.
3. **Ages.** Nothing in the app asks a person's age, and the record shows it has never been decided. It is wider than this feature.
   - **Accept it for the team** (recommended), with one item on the list of what to settle before real users, for every feature in which two strangers deal with each other unseen.
   - **Ask an age first.**
4. **The map is drawn by the phone's own map service,** which learns the area looked at.
   - **Yes, inside Expo Go only** (recommended). A build of our own would need a key from a map company, which is a new question.
   - **No map.** The receiver is told how far and which way in words, as the web build does.

**Before anyone outside the team uses it (reviewer C's list).** The control that silences one person, and a share refused from a member the room has muted. A way to report a share that counts toward the room's vote, or a person who reads reports. The made-up-position screen out of the build. Your answer on ages. An encrypted address for the server. A trial on an iPhone and an Android phone.

**Settled, and by whom.**

- Who starts it: only the sharer. It follows from the owner's own sentence, so it is told and not asked (reviewer C).
- The receiver opens it before anything is sent, and a sharer has one share at a time: the author's, stricter than the owner's words and inside them (reviewer C).
- "A little while" is 90 seconds, a setting of its own; a closed share cannot be opened again; the wait is in the least version and counts between any two shares; a member on the web build can start a share, and a receiver with no map is told how far and which way in words (the lead's answers to reviewer C's five questions).
- Three rules wait for other work and are parked: what silencing does, with a muted member barred from sharing; carrying on through a merge, which holds only when both cross together; the phone's accuracy figure (reviewer C; the lead's answers).
- The sentence shown before a first share says the app cannot be sure the other person is near or that the place is real (the lead's answer).

Spec: `docs/plans/specs-intake/owner-01/05-location-share.md`

---

## Size, what each waits for, and what it can be built beside

In the pipeline's terms: small is one feature's own files; normal changes something another feature uses, or two or more areas; large is a new mechanism. Sizes and file meetings are the reviewers' readings of the code and the branches, not runs.

| Spec | Size | Waits for | Beside the work in flight |
|---|---|---|---|
| Send limit | Normal by the rule. The least version is small; telling the seconds is the larger half (reviewer A) | Being built. The seconds wait for the change to merges | The least version is clear of everything in flight but for added lines in the server's settings and the app's wording (reviewer A) |
| Oldest rooms board | Small, at its upper end: it is shown to a person with no room, and it is the first screen a person goes to besides the conversation (reviewer C) | Room call signs landed; the change to merges landed, for one case; approval | Yes, once rooms have call signs. It meets the change to merges only in the server's settings |
| Room call signs | Normal: a name on the room that every phone is told | The owner's reading of the ten words and the two numbers; the change to merges landed | Not beside the change to merges, which rewrites the same files. Beside the rest, yes (reviewer A) |
| Rough positions | Small for the least version, with the phone deciding alone (reviewer B) | Approval; the position diagnosis first, or the same builder; a real phone for the second ask and the number | Not beside the position diagnosis. Beside the rest, with small conflicts in the keeper's test, the chat screen and the wording (reviewer B) |
| Pause | Normal: it goes in the rooms' own handling, since a feature that follows rooms cannot take a member out (reviewer B) | The owner's answer; the change to merges landed | Not beside the change to merges: four files meet, not the two the first version counted (reviewer B). Not at the same time as Rough positions, which shares the position keeper |
| Private location share | Large: a new mechanism. The first position handed to a feature and sent to a phone; the tests' privacy scan gains an exception, the largest risk in the build; a map is a new dependency on its own branch first (reviewer C) | The owner's four answers, none of which stops the build for the team; the change to merges landed, its app half included | After the change to merges, not beside it. Beside the board, by two builders (reviewer C) |

The order, from the reviews: the send limit's least version now; the position diagnosis, then Rough positions' least version; the change to merges; then Room call signs, Pause and the board; the location share after the whole change to merges is in.
