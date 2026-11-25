# Feature: Private location share

Author: the lead, for the owner. Date: 2026-11-14. Format version: 2. Revised the same day after intake review C (`review-c-board-location-share.md` in this folder).

**Whose each line is.** "(owner)" is the owner's decision of 2026-11-14. "(lead)" is the lead's answer of 2026-11-14 to the reviewer's questions. "(C)" is reviewer C's finding. "(put to the owner)" is a recommended answer written in as the default, waiting for their word. A line with no mark stands from the first version, as the lead's default.

The core is the owner's, in their words: "a member of a room can share their location with another member individually. The location appears in the transcript but is only visible to the two members. It's available until 1, the sharing member stops reporting their location (closed the app for a little while, location not up to date), or 2, the time limit they set is exhausted. The highest time window will be 30 minutes. You can decide how fast it increments down." It is their agreement, for this feature, to the brief's rule that nobody is shown where exactly someone is (owner).

**This is the least version, which is what a builder gets** (C: the first version was more than one feature). Three rules wait for other work and are parked under "Cut line". **It is for the team only:** rule 1 keeps it switched off everywhere else until the list under "Before anyone outside the team uses it" is met.

## In one sentence

A member shows one other member of their room where they are, for a time they pick, and only those two can see it.

## Why it belongs in this app

A room is the people around you, and it can be 200 of them across a kilometre. This is how two of them find each other, and it ends when they stop sharing a room.

## Rules

1. Shares exist only while the server's `LOCATION_SHARE` setting is on. It is off unless the server is the team's (lead; put to the owner).
2. Only the person whose location it is can start a share. Nobody can ask for one (C: it follows from the owner's sentence).
3. The sharer picks one live member of their room and a limit from `SHARE_CHOICES`, and has one share running at a time. A member on the web build can start one (lead; C).
4. The share is an entry in those two conversations and no other. It carries no words, and nobody else is told it exists (put to the owner).
5. Nothing of the location reaches the receiver's phone until they open the share. The sharer is told whether it was opened.
6. An opened share shows where the sharer's phone last reported and the time left, stepping down every `SHARE_COUNTDOWN_STEP`. Where no map can be drawn, as in the web build, the receiver is told in words how far and which way: the distance to the nearest `SHARE_DISTANCE_STEP` and one of eight compass directions (lead; C).
7. A share ends at the first of: its limit; the sharer stops it; the sharer's phone has reported no position for `SHARE_STALE_AFTER`; any change of room for either of the two, a merge included. It never restarts by itself (lead).
8. The receiver can close a share: nothing more reaches their phone, they cannot open it again, and the sharer is not told (lead; C).
9. When a share ends or is closed, the position leaves the receiver's phone, the entry stays without it, and the server keeps nothing. A phone sent no position for `SHARE_STALE_AFTER` hides it by itself.
10. While a share runs, the sharer is told, wherever they are in the app, that they are sharing, with whom, the time left and how to stop.
11. Once on each phone, before a first share and before a first opening, the app tells the person the facts under "is told".
12. The app gives no way to copy, forward, save or open a shared location elsewhere.
13. After a share ends, its sharer cannot start another, to anyone, for `SHARE_AGAIN_WAIT` (lead; C).

## What a person can do, and what they are told

- Can do: start a share and stop it; open one and close it.
- A sharer is told, before their first: that only the member picked will see it; that it shows where this phone says it is, follows it for as long as the share runs, and can be off by tens of metres or more; what ends it; that the other person can photograph their screen, which the app cannot undo; that the app cannot be sure the other person is near, or that a place it shows is real (lead; C).
- A receiver is told who is sharing, by their name in the room, and for how long. Before their first opening: that the app cannot be sure the place is real (lead; C); that opening tells the sharer; that they can close it and not open it again.
- Both are told when a share ends, never why.

## Cases

`SHARE_CHOICES` are 5, 15 and 30 minutes, `SHARE_STALE_AFTER` 90 seconds, `SHARE_AGAIN_WAIT` 2 minutes. Cases 2 to 6, 9, 10, 15 to 17 and 21 start from case 1.

1. Ana and Ben are in a room of 12. At 12:00 Ana shares with Ben for 15 minutes. Ben opens it at 12:01 and is shown where Ana's phone last reported, with 14 minutes left, and Ana is told it was opened. The other 10 phones received nothing of it.
2. Ana's phone reports at 12:02:30 from 40 m further on. Ben is shown the new spot from that report.
3. At 12:15 the share ends: the position is gone from Ben's phone, both conversations keep an entry without it, and the server holds nothing of the share.
4. Ana stops the share at 12:04. Ben's phone no longer shows the position, and he is told the share ended.
5. Ana's phone last reports at 12:02:45 and she locks it. By 12:04:20 the share has ended. She unlocks at 12:06: it has not started again.
6. Ana's phone reports at 12:02:30 and next at 12:03:45, one report missed. The share runs on (lead; C).
7. Dee shares with Eli for 5 minutes and Eli never opens it. Eli's phone was never sent Dee's position, and Dee is told "not opened" until it ends.
8. A room of 2: Fay shares with Gus for 30 minutes at 12:00, and Gus opens it at 12:01. Gus's app is closed from 12:10 to 12:20. Nothing is sent to his phone then, and at 12:20 he is shown where Fay is, with 10 minutes left (C: the condition).
9. The room changing: Ben walks off and is moved into another room at 12:07. The share ends at that calculation.
10. A merge: Ana and Ben's room joins an older room at 12:07 and both cross at the same calculation. In this version the share ends.
11. A room of 200: Hal shares with Ivy. The other 198 phones receive nothing, and nothing in their conversations or member lists changes.
12. No room: Cy cannot start a share, and nobody can pick him.
13. While her share with Ben runs, Ana starts one with Cy: refused, and told she has one running.
14. At the same moment Ana shares with Ben and Ben with Ana: two shares, each with its own entry and limit.
15. Ben closes the share at 12:05. The position leaves his phone, nothing more of it is sent to him, his entry gives no way to open it again, and Ana's phone still says "opened" (C).
16. At 12:03 Ana goes to another page of the app. There too she is told she is sharing with Ben, with 12 minutes left, and can stop it (C).
17. Ana's share ended at 12:15:00. At 12:16:00 she starts one with Cy: refused as too soon. At 12:17:00 she can (lead; C).
18. Ana's first share shows her the facts before it begins; her second, on the same phone, does not. The same holds for Ben's first and second opening (C).
19. On an iPhone and on an Android phone, Ben taps the marker and the map of an opened share. Nothing offers another app, a copy or a save. A person looks, on each kind of phone: no test can show an absence (C).
20. Ben uses the web build, and Ana's phone last reported 240 m north-east of where his page reports. He opens her share and is told "about 240 m, north-east" and the time left (lead; C).
21. Ben's phone loses its connection at 12:05:00, half a minute after its last position. By 12:06:00 it shows none. It reconnects at 12:08 and shows where Ana is then, with 7 minutes left.
22. Kai, on the web build, shares with Ana, on a phone. Ana opens it and is shown where Kai's page reports (lead; C).
23. With `LOCATION_SHARE` off, no phone offers a share, and a request to start one is refused (lead).
24. Ana walks 600 m away from the room during her share, with nobody else within reach. She is still a member, the share runs on, and Ben is shown each report along the way (C: it is a track, and it follows).
25. With Rough positions built: every reading Ana's phone gives from 12:05:00 is too rough. By 12:06:35 the share has ended, and it does not come back when her readings do (C).
26. A test plants the sharer's position in what is sent to a third phone, to the receiver before opening, and to the receiver after the end. Each is caught (C).

## Must not happen

- A shared position reaching any phone but the receiver's, or the receiver's before they opened it, or after the share ended or was closed.
- A share starting from anything but the sharer's own action at that moment: a request, a default, a setting left on.
- A share running while its sharer is not being told.
- A shared position, or who shared with whom, in the server's log, or kept anywhere after the share ends (C: the pair).
- A share between two people who are not members of one room.
- A share carrying words.
- A share on a server where the setting is off (lead).

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| `LOCATION_SHARE` | off; on for the team's server only (lead; put to the owner) | Whether shares exist on this server |
| `SHARE_CHOICES` | 5, 15 and 30 minutes | The limits a sharer picks from. 30 is the owner's maximum; the steps are the lead's |
| `SHARE_COUNTDOWN_STEP` | 1 minute | How often the time left steps down. The owner left it to the lead |
| `SHARE_STALE_AFTER` | 90 seconds (lead; set at the first trial on phones) | The owner's "a little while": how long without a report ends a share, and without a position hides it |
| `SHARE_AGAIN_WAIT` | 2 minutes (guess) | The wait between any two shares by one sharer |
| `SHARE_DISTANCE_STEP` | 10 m (guess) | The rounding of the distance told in words |

## What it uses, keeps and reveals

- Uses: position, the sharer's, as their phone already reports it for placing; room membership.
- Keeps: on the server, while a share runs, who shares with whom, when it began and ends, and whether it was opened; nothing once it ends. On each phone, that the first-time facts were shown. In the two conversations, until they end, an entry without the position.
- Reveals, to the receiver: a track, not a spot (C). The sharer's position at every report, one each 30 seconds, so up to 60 points: where they go, how fast, where they stop, and how far and which way from the receiver. It follows a sharer who walks away alone for about a kilometre, to a bus stop or a door. Once the two meet, the receiver knows which person carries that name.
- Reveals, to the sharer: whether the receiver opened it. To the server: who shares with whom. To the maker of the receiver's phone: the map is drawn by its own map service, which learns the area looked at.
- Reveals to the room: nothing. So nobody can vouch for what happened, and the room's vote cannot reach it (C).
- The place may not be real. A made-up position puts anyone in any room and can be shared, from the unmodified app, as a private "come here" to one chosen person (C).
- The rules that take the position away bind only the unmodified app. A modified one can keep every position, show it past the end and pass it on; it cannot read one without opening. Nor can any app stop a receiver photographing the screen (C).
- On the network: the app reaches the server unencrypted today, so the sharer's position also crosses the receiver's network readable (C).

## Limits check

Nothing on the "cannot do today" list, and no AI. One outside service: the phone's own map service, which the brief asks to be put to the owner first (C). The platform doc says maps work inside Expo Go on both kinds of phone; that has not been tried on a phone here. The words of rule 6 need no service. A restart ends every share.

## Put to the owner

Four things are the owner's. Each is written in as the recommended answer (lead; C).

1. **Private between two, on the day private messages were ruled out.** Written in: wordless and private, as the owner wrote it, for the team only (rule 4). It differs from a message in one way: nothing can be said through it.
2. **Who may use it.** Written in: the switch of rule 1, on for the team's server, off at any demo to visitors or judges until the list below is met.
3. **Ages.** Nothing in the app asks a person's age, and the record shows it has never been decided. Written in: accepted for the team, with one item on the list of what to settle before real users, for every feature in which two strangers deal with each other unseen.
4. **The map service.** Written in: yes, inside Expo Go only. A build of our own would need a key from a map company, which is a new question.

## Before anyone outside the team uses it

Reviewer C's list, as it stands. The rule it calls 13 is the parked rule on silencing.

1. The control that silences one person, with rule 13, and a share refused from a member the room has muted.
2. A way for the receiver to report a share that counts toward the room's vote, or a person who reads reports.
3. The made-up-position screen and address out of the build.
4. The owner's answer on ages.
5. An encrypted address for the server.
6. A trial on an iPhone and an Android phone showing that a locked phone stops reporting and its share ends within about a minute, that the map draws in Expo Go, and that it offers no way to open the place elsewhere.

## Where it meets the decisions

All the owner's, 2026-11-14, unless a line says otherwise.

- The brief: "Other people are never shown where exactly someone is, unless the owner agrees to it." This is the owner agreeing, for this feature and no other.
- No private messages between two members for the hackathon: see "Put to the owner", 1.
- An activity cannot span two rooms: rule 7. That it follows its players through a merge is the parked rule.
- Silencing one person for yourself is one control, built once with Reporting: the parked rule. That the silenced person is never told is Ethan's rule for that control.
- "No position, no place": a share lives on the same reports. With Rough positions built, a sharer whose readings turn rough has no position, and the share ends (case 25).
- A person is recognisable from room to room only by choice: the receiver knows the sharer by their name in this room. A member key stays the same in every room while the server runs, so a receiver with a modified app can know the sharer again (C; already on the list before real users).
- Nothing lets a person be found who did not choose to be: the lead's brief for these specs. Rule 2.

## Cut line

Rules 1 to 13, as written: this spec is the least version. It leaves out three rules, so any change of room ends a share, and an unwanted share is refused only by not opening it or by closing it.

**Parked, each for the work it waits for** (C):

- With the control that silences one person, built with Reporting (owner): when either of the two silences the other, every share between them ends at once, both ways; a silenced person cannot start one to whoever silenced them and is not told, so it looks started and is never opened; and a member the room has muted cannot start a share at all (lead).
- With the change to merges: a share carries on through a merge only when both people cross at the same calculation. When one crosses first, they are in two rooms for a moment and the share ends (lead; C).
- With the phone's accuracy figure, if it ever leaves the phone: parked in `03-rough-positions.md`.

## Demo

On the team's server. Three phones in one room: Ana shares with Ben for 5 minutes, Ben opens it and sees where she is, the third phone shows nothing, Ana stops it and it is gone from Ben's. About 30 seconds. In browser tabs the same, with rule 6's words in place of the map.

## Not in this spec

- Asking another person for their location.
- Sharing with several people at once, or with the room.
- A note, a caption or a reply on a share.
- Saving a location, or a route to it.
- Telling the receiver that a position is made up: the made-up-position screen is to come out before real users.
- Noticing or blocking a screenshot.

## Open questions

None blocks a builder. Each is the author's.

- **What "exact" means.** The position shared is the one that places the sharer: the phone's own reading, not rounded and not moved to a privacy square. The app asks for a reading good to about 100 m, so two people may not find each other by it. Lean: ask for the sharpest reading while a share runs, decided at the first trial on phones.
- **The opened mark** is a read receipt, which the brief lists as not fitting, and a sharer standing a few metres away sees "not opened" (C). Lean: keep it. It is the sharer's own location, and it is how they know someone is looking.
- **Telling how long is left of rule 13's wait.** A refusal carries no number today (reviewer A's finding on the send limit), so the person is told "too soon" and not how soon.

## Depends on

- Rooms and the member list (built).
- The owner's word on the four things above. None stops the build for the team.
- From the rooms, three things no feature is given today (C): the sharer's newest report, a push to one phone at each report, and an end when reports stop. No feature is ever handed a position, and nothing is pushed when only positions change.
- Three landed texts change on its branch, by the owner's decision (C): spec 002's rule 4, case 24 and "What must not happen"; the line in `docs/zones/rooms.md` that nothing a phone is told is measured from another member's true position; and the brief's line on privacy.
- The tests' privacy scan fails on any position sent to a phone. Its exception is the largest risk in the build: it has to be this event, to this member, between opening and the end, and case 26 has to show it (C).
- A map in the phone app: a new dependency, not installed, ordered on its own branch first (C).
- The change to merges landed, its app half included: the share needs four of the files it rewrites (C).
- A share's entry has no text. Since the cuss filter landed (owner), the chat screen reads a text from every kind of line but a delivered one, so a share's entry is drawn before that line (lead; C).
- Checking (C): tests hold the server's rules, and rule 6's words can be tried in a browser. The map can be seen only on an emulator or a phone, and neither emulator has yet handed the app a device position, so a made-up one is used there.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes, now that three rules are parked. It is still over the format's 300 words above "Cases", about 600: one feature whose every edge the lead and the reviewer asked to be stated.
3. Every rule checkable, every number in Settings: yes. Rule 12 is an absence, held by a person's look on each kind of phone (case 19), not by a test.
4. No screens or technology: yes, with two notes. It says "a map" and whose service draws it, because that is what a person sees and what is given away; and "Depends on" tells a builder where the code stands.
5. Cases cover a room of 2 (8), a large room (11), the room changing (9, 10), no room (12), the same moment (14): yes.
6. Doesn't change rooms or tell a distance: no to the second, on purpose. Showing one member where another is, is the feature, by the owner's decision, for this feature only.
7. Nothing from "cannot do today": yes, and no AI. One outside service, put to the owner.
8. Cut line leaves something out: yes, the three parked rules.
9. Guesses marked, and the lead's decided: yes. Four answers are put to the owner.

Read for it: `review-c-board-location-share.md`, and reviewer A's note on what a refusal carries, in this folder; `docs/DECISIONS.md` (this feature; private messages; activities and rooms; the one control; the cuss filter landed; the six merge defaults); `docs/TEAM-BRIEF.md`; `docs/specs/002-core-loop.md`; `docs/zones/rooms.md`; `docs/PLATFORM.md`; `docs/ANDROID-SETUP.md` ("The emulators"); `apps/server/src/featureRooms.ts`; `apps/mobile/src/screens/ChatScreen.tsx` (the line that reads a text); `apps/mobile/src/lib/position.ts`; `apps/mobile/src/lib/positionKeeper.ts`; `docs/plans/merge-joins-design.md` (section 1).
