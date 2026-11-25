# Intake review C: the oldest rooms board and the private location share

An intake reviewer on Fable 5.2, started by the lead, 2026-11-14. Specs: `docs/plans/specs-intake/owner-01/04-oldest-rooms-board.md` and `docs/plans/specs-intake/owner-01/05-location-share.md`. Paths with no drive letter are in `C:\Users\leofo\IdeaProjects\proximity-chat`, on `main` at `bcad174`.

Read-only. Nothing was built or run except read-only `git` listings of the branches in flight and a word count. **Read** means I read it in the file named. **Inferred** means I worked it out from what I read; none of it was seen to happen. "What I read" is at the end.

| Spec | Verdict | Size | Waits on |
|---|---|---|---|
| 04 Oldest rooms board | Ready once the author answers 2 questions | Small, at its upper end | Room names (06) landed; the merge change landed, for its case 6; the owner's approval as a whole feature. Nothing that only the owner can decide blocks the build |
| 05 Private location share | The owner decides first: how it sits with "no private messages", and that it stays switched off for everyone but the team until the list in this review is met | Large | Those two answers; then 5 answers from the author; the merge change landed, app half included; the map dependency on its own branch; an emulator or phone that draws a map |

---

## 04. Oldest rooms board

**1. Format.** It follows version 2: 291 words from the one sentence to "Cases". Four faults.

- The cut line cuts the wrong rule. It drops rule 3 (a listed room must be talking), which is the cheap one, since a feature is already told of every delivered message, and the one the spec's own first open question says keeps the top of the board from "whoever has spare phones". It also does not list rule 8, which has to hold in any version.
- Case 6 cannot pass on `main`, where an even split ends the room (spec 002, case 14). It needs the change in flight, which "Depends on" does not name.
- No case for the second half of rule 6 (a board at most `BOARD_REFRESH` old), nor for the tie in rule 4.
- Case 10's "under another name" rests on rule 5 of Room names, which that spec's cut line leaves out.

**2. Built, or decided otherwise.** Not built. Read: a room carries the time it began (`packages/shared/src/protocol/rooms.ts`); spec 002 lists this board under "Not in this spec" as the owner's idea; `docs/DECISIONS.md` has "a leaderboard of the oldest rooms" among the four things that get a spec now. Nothing landed contradicts it. One decision it reads narrowly: "a board lists only those who chose to be listed, by order and a rough tier, not an exact score" (the owner, 2026-11-14). The spec takes that to be about a board of people. Here a room is listed with nobody choosing, by an age exact to the minute.

**3. Limits.** Nothing from "cannot do today". No rule about rooms changes. Nobody is told a distance or a direction. What it gives away beyond what it admits, all inferred:

- **A former member can watch a room from anywhere.** Whoever was once in a room knows its name and roughly where it was. For as long as it lives they can see whether that group is still five or more and still talking. "Reveals" speaks of strangers, not of people who passed through.
- **A room can be matched by its age, not only its name.** A member is told their room's start to the millisecond and the board shows ages to the minute, so hiding names would not stop a match.
- **A merge shows.** One entry stops while another goes on: two named rooms were in one place.
- **How fast a listed room can be found.** Read, in spec 001 step 2a and spec 002 rule 6e: a new id that reports within 1,000 m of a room's founding member is in it at the next calculation, within 5 seconds. With the made-up-position screen, which is in every build, a person can try spots until the name matches, as the spec says. `docs/DECISIONS.md` ("Left to the lead by the owner") then adds that a person inside a room can place a member to within metres by watching the room change. The board is a public list of rooms known to hold five or more, to be talking, and to have been together for hours.

**4. The people it is for.**

- **Pressure to stay.** With `BOARD_MIN_MEMBERS` at 5, the fifth member is the one who cannot leave without taking the room off the board. A room lasts the night only if two phones stay open and reporting, and stays listed only with five members and a message every half hour. That is what people will do.
- **Ending someone else's room.** Under the older-room rule, "size does not count" and "a room can be brought to a group that never walked to it" (spec 002, "Accepted for now"). So two members of an older room can end any younger listed room's entry by standing in it, and with a made-up position they can do it from anywhere. The spec gives this one clause.
- **Visitors.** A listed room draws people in by made-up position. What stops a flood there is the send limit (01) and Reporting, neither built.
- **Safe, in a line:** keep it to the team while the made-up-position screen is in the build, count only live members for rule 2, and never let a place on the board win anything, which the spec already says.

**5. Claims.** Every line of "Where it meets the decisions" is in `docs/DECISIONS.md` as the spec gives it, with whose it is. Two small things. The sentence given in quotation marks as the owner's words, "There could be a leaderboard for most points and oldest rooms", is in the record as the lead's paraphrase; only "kinda like twitch bits" is quoted there. And "the merge design's sixth question" is question 9 in the current `docs/plans/merge-joins-design.md`, where it is marked for the owner.

**6. What it touches, and its size.** Small by the pipeline's terms, at the upper end: its own protocol file, its own handler on `start.rooms`, its own screen.

- Read, in `apps/server/src/featureRooms.ts`: a feature is told the room and time of each delivered message (rule 3), reads a room with its start and each member's liveness (rules 1 and 2), and can set a timer.
- Inferred: the offer has no list of rooms, but every room begins with a move into it and ends in `ended`, so the feature can keep its own list. The offer need not change.
- Two things make it more than a usual small feature. Its state is not per room and is shown to a person with no room, so `useFeatureState` does not serve it (`docs/zones/rooms.md`). And it is the first screen a person goes to: the routes today are `apps/mobile/app/index.tsx` and `apps/mobile/app/debug.tsx`.
- State: the time of the last message in each living room. Memory holds it. No dependency. One optional key in `apps/server/src/config.ts`. A screen, built plainly; its place in the new look is not settled.

**7. Where it meets the rest.**

- **Depends on** Room names (06), and on the merge change for case 6 and for a room with every app closed keeping its age.
- **Pause (02):** a member can take their own room below five, or end a room of two, by pausing. `QUESTIONS.md` says so under Pause.
- **Ethan's Room leaderboards** rank people in a room by points. It is another feature, and the owner's "only those who chose" applies to it directly.
- **Points.** If a place on this board ever earns points, phones left open become a way to earn them. The spec keeps "anything won" out.
- **Polls and the cuss filter:** only the one-line additions every feature makes.
- No two specs here want opposite things of it.

**8. Questions for the author (2).**

1. Does rule 2 count every member, or only live ones? As written, one open app and four closed in the last half hour make a listed room. Recommend live members: the number is there to keep a pair or a few friends off a public board, and a person whose app closed 29 minutes ago is not there. The cost is an entry that leaves the board for one refresh when a phone misses a report.
2. Which rule is the least worth having? Recommend the cut line is rules 1 to 6 and 8, leaving out only rule 7.

**9. What needs the owner's word.**

- **Approval as a whole feature,** as for any.
- **`QUESTIONS.md`, question 1 (what the board counts)** follows from two things the owner said: "Rooms should be active, and after that people should be near each other" (2026-11-13) and "a leaderboard of the oldest rooms" (2026-11-14). The choice as written is those two together. Tell it, with what it makes people do; do not ask it. Talk time is the real alternative and waits for points.
- **Question 2 (the smallest room listed)** is a number in Settings, which the format gives to the author, and the hackathon runs it at 2 either way. Not the owner's. What is the owner's is whether small rooms are ever on a public board once there are real users: one line on the list of what to settle before then.
- **It misses the second look the record promised.** "The older-room rule lands" (the owner, 2026-11-14) accepted its results "to be looked at again when points and leaderboards are designed". This is that moment. Recommend: accept them for the team, and write on the before-real-users list that an older room can end any younger listed one.
- **It drops the spec's own open question 3,** a room whose people have all closed the app being walked off with, age and all. The merge design marks it for the owner. Recommend the same line as above.
- **It does not say that a restart empties the board,** and that the server is restarted after every protocol change (`docs/zones/rooms.md`, "How to verify"). During the hackathon no room will be older than the last landing. One line, no question.
- **It does not ask whether "only those who chose to be listed" reaches a board of rooms.** Recommend one line: rooms are listed without anyone choosing, because no person is named, with rule 2 as the guard.

**10. Verdict.** Ready once the author answers 2 questions.

---

## 05. Private location share

**1. Format.** It follows the template, with these faults.

- **Length.** 589 words from the one sentence to "Cases", against about 300; the spec says so itself. By the format that is more than one feature, and it is: rules 12, 13 and 14 are each about other work (the accuracy figure of 03, the silencing control, the merge change). Recommend the builder's spec is the cut line, and those three are parked as one line each in the spec of the work they wait for.
- **Rules with no case:** 7 (closing), 9 (told wherever they are), 10 (the facts shown once), 11 (no way out), 12, and 15 (the wait).
- **Case 7 lacks a condition.** It does not say Gus opened the share before 12:10; by rule 4 he is shown nothing at 12:20 unless he had.
- **Rule 11 is an absence,** which a test cannot show, and the phone's own map view may bring a way out of its own, such as a button that opens the map app. That is my memory of the map library, not read in this version, which is not installed. It needs a case looked at on each kind of phone: Ben taps the marker and the map, and nothing offers another app.
- **Rule 14 does not cover a merge that takes several calculations** (the merge design, section 1: a hold is per member). When one of the two crosses first, they are in two rooms for some seconds and rule 6 ends the share.
- **One of rule 10's facts is not true:** "the app knows nothing about the other person but that they are near". While a position can be made up, it does not know that either.

**2. Built, or decided otherwise.** Not built. It goes against three landed texts, each by the owner's decision of 2026-11-14 for this feature only, and each changes on its branch: spec 002's rule 4, case 24 and "What must not happen"; the invariant in `docs/zones/rooms.md` that nothing a phone is told is measured from another member's true position; and the brief's line on privacy. Not settled: "No private messages between two members for the hackathon", decided the same day. The record of the share says the lead brings that question back. The opened mark is a read receipt, which the brief lists as not fitting; that list is the lead's own.

**3. Limits.** Nothing from "cannot do today". One outside service, the phone's map service. Read: `docs/PLATFORM.md` says maps work in Expo Go on both kinds of phone, from an official page, tried on nothing here; `react-native-maps` is not in `apps/mobile/package.json`, and the installed SDK's own list names version 1.29.11. It changes nobody's room. It tells one person how far and which way another is: that is the feature, by the owner's decision.

**Who can learn what.** Read where a file is named; the rest inferred from the rules.

| Who | While a share runs | After it |
|---|---|---|
| The receiver | From opening: the sharer's reported position at every report, one each 30 seconds, so up to 60 points. Where they go, how fast, where they stop, and from their own position how far and which way. Once they walk up, which person carries that room name | In the unmodified app, an entry with no position. From an early end with the sharer still shown live and in the room: that the sharer stopped it or silenced them, not which. Whatever they photographed |
| The sharer | Whether it was opened, and so that the receiver's app was open then and is not the web build. Nothing about where the receiver is | Nothing more. Not whether it was closed |
| The room | Nothing | Nothing. So nobody can vouch for what happened, and a vote cannot reach it |
| The server | It already holds every member's last reported position for up to 30 minutes. New: who shares with whom, since when, for how long, and whether it was opened | By the spec, nothing. "Must not happen" bars the position from the log; nothing bars the pair |
| The phone's map service | The area the receiver's map shows, and the receiver's network address | Whatever its own policy keeps |
| Someone watching the network | Today the app reaches the server over plain `http` (`apps/mobile/src/lib/serverAddress.ts`), so every report already crosses the network readable, user id included. New: the sharer's position also crosses the receiver's network. Over an encrypted address, only that something small reaches the receiver's phone at each of the sharer's reports | Nothing new |

**More than the spec admits.**

- **It is a track, not a spot.** "Reveals" says where the phone is; case 2 shows it following.
- **It follows a person who walks away.** Read, in spec 001 step 2a: a lone person joins the group of the nearest founding member within 1,000 m. Inferred: a sharer who walks off alone stays a member for about a kilometre unless another room is nearer, and the share goes with them, to the bus stop or the door of a dorm. It ends when they lock the phone, stop it, or the time runs out.
- **Neither person needs to be near.** A made-up position puts anyone in any room.
- **The receiver can know the sharer again.** `docs/DECISIONS.md` notes that a member key stays the same in every room while the server runs. A receiver with a modified app, having seen who holds the name, knows that person in later rooms, though they never switched on being recognisable.

**What a modified app can do.**

- **As the receiver:** keep every position with its time, show it past the end, pass it on. Rules 8 and 11 and `SHARE_HIDE_AFTER` bind only the unmodified app. It cannot read without opening, so the sharer is always told, if that is built on the server.
- **As the sharer:** send any place. That is a private pin, "come here", to one chosen person, unseen by the room. The stock app does it too, through the made-up-position screen. One share at a time and a wait per member do not stop it going round a room of 200, one member after another.
- **As anyone else:** nothing, if it is built as written. What has held that so far is the scene's privacy scan, which fails on any fraction sent to a phone (`docs/zones/rooms.md`). This feature needs an exception to it. That exception is the largest risk in the build: it has to be this event, to this member, between opening and the end, and be shown to catch a planted position sent to a third phone, to the receiver before opening, and after the end.

**4. The people it is for.** What a person of 14 can be pressed into by a stranger standing nearby:

- **To share.** "Nobody can ask for one" takes away a button, not the asking, which happens aloud or in the room's chat. The asker is known only by a name the server gave, so a 14-year-old cannot tell a classmate from an adult. One tap, and the stranger sees where they go for up to 30 minutes and about a kilometre, and nobody else knows it happened.
- **To open one and go.** A share arrives as a private line from a room name. The place may be made up.
- **To put up with it.** The cut line has no wait and no silencing: share after share, each a line the room cannot see. Reporting, as decided, is the room's vote, and nobody reads reports, so a share is outside both. The opened mark adds to it: the sharer, a few metres away, sees "not opened".
- **Nothing asks anyone's age.**
- **Safe, in a line:** for the team, a switch that is off by default; for anyone else, the list below.

**The smallest version I would see tried among the team.** The spec's cut line, rules 1 to 11, with three changes: the wait before sharing again is in it and counts between any two shares by one sharer; the feature is behind a server setting that is off unless the server is the team's; and rule 10's sentence says the app cannot be sure the other person is near, or that the place is real. Hackathon visitors and judges are not the team.

**Before anyone outside the team uses it:**

1. The control that silences one person, with rule 13, and a share refused from a member the room has muted.
2. A way for the receiver to report a share that counts toward the room's vote, or a person who reads reports.
3. The made-up-position screen and address out of the build.
4. The owner's answer on ages.
5. An encrypted address for the server.
6. A trial on an iPhone and an Android phone showing that a locked phone stops reporting and its share ends within about a minute, that the map draws in Expo Go, and that it offers no way to open the place elsewhere.

**5. Claims.** The owner's words in the spec match the record in `docs/DECISIONS.md` word for word, and so does "their agreement, for this feature". The other lines of "Where it meets the decisions" are there as given. Three are not the owner's, and the spec says so of each: that a silenced person is never told is Ethan's (`docs/plans/specs-intake/ethan-02/answers.md`, answer 23); "nothing lets a person be found who did not choose to be" is the lead's brief; and taking the made-up-position screen out is on the lead's own list.

**6. What it touches, and its size.** Large.

- Read: no feature is handed a position (`apps/server/src/featureRooms.ts`); nothing is pushed when only positions change, and a change of liveness alone tells no feature (`docs/zones/rooms.md`). The share needs all three: the sharer's newest report, a push to one phone at each report, and an end when reports stop. So it needs a new opening in what the rooms hand a feature, the scan's exception, and the three texts of answer 2.
- State: for each share two member keys, its times, opened and closed. Memory holds it. On each phone, that the facts were shown, and an entry in the conversation.
- A new dependency, `react-native-maps`, which changes hub files and goes on its own branch first. One config key.
- Screens: the map, the two first-time notices, and a line above every screen while sharing. Built plainly.
- Checking: tests for the server's rules. The map only on an emulator or a phone, and `docs/ANDROID-SETUP.md` records that neither emulator has yet handed the app a device position, so a made-up one would be used. Nothing of the place can be seen in the web build, which is where teammates try things today.

**7. Where it meets the rest.**

- **Pause (02)** agrees: a pause ends the person's shares.
- **Rough positions (03).** Rule 12 needs the phone's figure to travel to the server and on to the receiver; 03 alone needs it only on the phone. By 03 a sharer whose readings turn rough has no position, so their share ends within a minute of walking indoors and does not come back. Neither spec says so. Both want to change what `apps/mobile/src/lib/position.ts` asks the phone for, so not at the same time.
- **Reporting.** Ethan's answer 27 says a member the room has muted cannot challenge anyone. Nothing says whether they can start a share. Recommend they cannot.
- **The merge change:** rule 14, and the files below.
- **"No private messages":** the one decision that wants the opposite. See answer 9.
- **The 1 km width limit** keeps "about a kilometre" as the reach of a share.

**8. Questions for the author (5).**

1. Is the wait before sharing again (rule 15) in the cut line, and does it count per receiver or between any two shares? Recommend in the cut line, between any two shares by one sharer.
2. After the receiver closes a share, can they open it again while it runs? Recommend no.
3. How long is the owner's "a little while"? As written it is `LIVE_WINDOW`, 60 seconds, with a report every 30, and a fix that takes over 10 seconds sends none (`apps/mobile/src/lib/positionSource.ts`). So one missed report can end a share for good. Recommend a setting of its own, starting at 90 seconds, set at the first trial on phones.
4. In a merge that takes several calculations, does the share end when one of the two crosses first? Recommend yes, with a case, so rule 14 holds only when both cross together.
5. Can a member on the web build start a share, and what is a receiver shown where no map can be drawn? Recommend: they can start one; and for the team's trial the receiver is shown how far and which way, in words. It gives away the same thing, needs no map service, and can be tried in a browser.

**9. What needs the owner's word.** Of the six in `QUESTIONS.md`:

- **1, who starts it,** follows from the owner's own sentence, "a member of a room can share their location". Nobody has asked for requests. Tell it; do not ask.
- **2, the receiver asked first,** and **3, one at a time,** are the lead's additions, stricter than the owner's words and inside them ("individually"). The author decides. Tell them.
- **4, private messages,** is the owner's, and the record says it is to be brought back. Recommend wordless and private as written, for the team only.
- **5, before the silencing control exists,** is the owner's, but as put it rests on "nobody outside the team uses it", which nothing holds today. Recommend the answer is the switch: off by default, on for the team's server, off at any demo to visitors until the list above is met.
- **6, ages,** is the owner's and wider than this feature. `docs/DECISIONS.md` records that not asking a birth year was Ethan's proposal and not the owner's, so it has never been decided. Recommend: accept for the team, and one item on the before-real-users list for every feature in which two strangers deal with each other unseen.

What it misses:

- **A share can carry a made-up place, from the stock app.** The spec puts it under "Not in this spec" and the page does not mention it. Recommend the owner hears it, with item 3 of the list.
- **How far a share reaches:** a track, for about a kilometre, for 30 minutes.
- **A share is outside Reporting as decided.**
- **The map service** is on the page as a fact. The brief asks that an outside service is put to the owner first. Recommend a yes, for Expo Go only; a build of our own would need a key from a map company, which is a new question.

**10. Verdict.** The owner decides first: question 4, and the switch.

---

## The two together

**Order.** The merge change and Room names land first; neither is mine. Then the board, on its two answers. The share's map dependency can be ordered once the owner has answered, since it touches only hub files. The share's cut line follows when the whole merge change is in.

**At the same time?** Yes, by two builders. Inferred from the file lists, not from a build:

- **The board** adds its own files and one line each in `packages/shared/src/protocol/index.ts`, `apps/server/src/handlers/index.ts`, `apps/server/src/config.ts` and `apps/mobile/src/wording.ts`, and a way in from `apps/mobile/src/screens/ChatScreen.tsx`.
- **The share** adds its own files and the same lines, and changes `apps/server/src/featureRooms.ts` with `apps/server/src/rooms/roomsOffer.ts` or `apps/server/src/handlers/rooms.ts`, `apps/server/src/testing/roomScene.ts`, `apps/mobile/src/lib/messageLog.ts`, `apps/mobile/src/screens/ChatScreen.tsx`, `apps/mobile/app/_layout.tsx` and `apps/mobile/src/lib/storage.ts`.
- The two meet only at the one-line additions and the chat screen, where each side's lines are kept.

**Beside the work in flight.** Read, from `git diff --name-only main...<branch>` at each head:

- **The merge change** (`t3/preserve-conversations-on-merge`, server and shared so far) has changed `apps/server/src/handlers/rooms.ts`, `apps/server/src/testing/roomScene.ts`, `apps/server/src/rooms/roomView.ts` and `apps/server/src/config.ts`, and its design adds `apps/mobile/src/lib/messageLog.ts` and the chat screen. The share needs four of those. Build the share after it, not beside it. The board meets it only at `apps/server/src/config.ts`.
- **Room polls** (`t3/room-polls`) and **the cuss filter** (`t3/add-personal-cuss-filter`) change the chat screen and `apps/mobile/src/wording.ts`; polls also the two index files, the config and `docs/zones/rooms.md`; the cuss filter also `apps/mobile/src/lib/storage.ts`. Both of mine can be built beside them, keeping both sides' lines. One real meeting: the cuss filter's chat screen reads a text from every kind of line but a delivered one, and a share's entry has none.
- **The width limit** is a design so far and changes how groups are formed, which neither of mine touches.

## What I read

- The six specs and `docs/plans/specs-intake/owner-01/QUESTIONS.md`; mine in full, the other four for where they meet mine.
- In the repository: `CLAUDE.md`, `docs/TEAM-BRIEF.md`, `docs/specs/SPEC-FORMAT.md`, `docs/DECISIONS.md`, `docs/SPEC-INTAKE.md`, `docs/PLATFORM.md`, `docs/zones/rooms.md`, `docs/specs/001-room-clustering.md`, `docs/specs/002-core-loop.md`, and the lines of `docs/ANDROID-SETUP.md` about the emulators.
- Code: `apps/server/src/featureRooms.ts`, `apps/server/src/rooms/roomsOffer.ts`, `apps/server/src/handlers/index.ts`, `apps/mobile/src/lib/position.ts`, `apps/mobile/src/lib/positionKeeper.ts`, `apps/mobile/src/lib/positionSource.ts`, `apps/mobile/app/_layout.tsx`, `apps/mobile/package.json`; by search, `packages/shared/src/protocol/rooms.ts`, `apps/server/src/rooms/roomStore.ts`, `apps/mobile/src/lib/serverAddress.ts`, the server's log calls, and `node_modules/expo/bundledNativeModules.json`.
- Outside it: `docs/plans/merge-joins-design.md` in full; by search, `docs/plans/specs-intake/ethan-01/specs.md`, `docs/plans/specs-intake/ethan-02/answers.md` and `docs/plans/specs-intake/vrishin-02/review.md`.
- Not read: `docs/specs/003-room-welcome.md` and `docs/specs/004-room-names.md` beyond what the record and the zone doc say of them, the two other reviews in this folder, and the diffs of the branches in flight (only their file lists).
