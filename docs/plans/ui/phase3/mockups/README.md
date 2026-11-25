# The scaffold for the three directions

For the lead. Built 2026-11-14 by a builder from `../scaffold-brief.md`. Plain HTML, CSS and classic scripts that open from disk; no server, no module, no build step, no network request. Read from the repository at `main`, commit `a5b93f4`; nothing in the repository was changed.

## What is where

| Path | What it is |
|---|---|
| `sheet.html` | Every scene of one direction in one appearance, three frames to a row, a caption under each |
| `one.html` | One scene of one direction, alone |
| `compare.html`, `shared/compare.js` | One to six directions side by side from one scene (`dirs`, default `a,b,c`), or one row per scene with `scene=all` |
| `d/`, `e/`, `f/` | Round 2's directions; each starts as the placeholder |
| `shared/scenes.js` | `window.SCENES`: the 35 scenes, plain data. **Written by `tools/make-scenes.js`; do not edit it by hand** |
| `shared/words.js` | The server's nickname word lists, copied from `apps/server/src/rooms/nicknameWords.ts` |
| `shared/check-scenes.js` | `window.checkScenes(scenes)`: every rule a scene must keep to be reachable, each naming its source |
| `shared/model.js` | `window.pageModel(scene)`, the app's rules ported, every sentence from `wording.ts` (two replaced, below), the lead's new words from `../words.md` as `model.sayNew`, and the one time formatter |
| `shared/frame.js`, `shared/frame.css` | The 412 × 915 frame, the status strip, the keyboard block, loading a direction, the header, the hash, error handling |
| `a/`, `b/`, `c/` | One direction each: `direction.js` and `direction.css`. Today each is the placeholder that lists every fact of the model |
| `tools/make-scenes.js` | The Node script that writes `shared/scenes.js`. Run `node tools/make-scenes.js` from this folder |
| `RULES.md` | The rules page for the designers |
| `proof/` | The two pictures taken while verifying |

## How to open each page

- `docs/plans/ui/phase3/mockups/sheet.html?d=a&appearance=dark`
- `docs/plans/ui/phase3/mockups/one.html?d=a&scene=busy-twelve&appearance=light`
- `docs/plans/ui/phase3/mockups/compare.html?scene=busy-twelve&appearance=light`, or `?scene=all&appearance=dark` for every scene; add `dirs=d,e,f` for another set

`appearance` defaults to `light` when left out. An unknown direction, scene or appearance, or no direction, draws one sentence that says which. The root element carries `data-direction`, `data-appearance`, `data-scenes`, `data-hash`, `data-check` (the number of broken scene rules), `data-error` (scenes that threw, comma-separated) and `data-ready="true"` once every frame has drawn and the fonts are ready; an address error sets `data-address-error` and `data-ready`.

The data hash today is **`e6ecb668`** (`7e0acb76` before the dropped count, `ab17b97c` before the ten words, `67b9a433` before the call signs and the long conversation, `7a178387` before round 3's additions, `ef37b6f1` before the critic's three gaps, `57d405a6` before round 2's facts, `5c88ffeb` before the cue numbers, `2c9d1e9a` before the fourth round). It is FNV-1a, 32 bits, over `JSON.stringify({ scenes: window.SCENES, models: window.SCENES.map(pageModel) })`: what a direction is handed, the scenes together with the model of every scene, so it changes whenever a scene or the model does. (Before the third round it covered the scenes alone: `4a7b0250` with 23 scenes, `8572f9b3` with 27.)

## What each check proves, and what it does not

- **`check-scenes.js`** proves every scene keeps the rules written in it: the protocol's patterns (member keys, room and message ids, tokens, nicknames of 1 to 40 code points shaped "Adjective Animal" with an optional number from 2, from the server's lists unless the scene lists the name in `namesBeyondTodaysLists`), members in key order, unique keys and names, the reader a member, `reachM` null with no room or one member and otherwise a multiple of 50 from 50 to 1000, `arrived`, `left` and `roomsEndedInto` empty unless the reason is `members`, a message own exactly when its key is the reader's, lines only with a room, delivered texts of 1 to 500 code points and refused-too-long ones over 500, the seen names holding every member's current name, "another name" pressable exactly as `canAskAnother` says, a stopped report only on a stopped connection, no "reported" with no room state, `ui` with only its four fields and their allowed values (`step` only with no room state and the report `starting`; `open` only in a room; `nameJustChanged` only with reason `members` and nobody arrived or left; `readingOlder.lastSeenKey` a delivered message with exactly `newBelow` lines after it, none of them the reader's own), and `previous` only with reason `entered` or `left`, never the current room, and never the reader's name now. It was seen to catch a planted `reachM` of 75, a wrong `isOwn`, a non-empty `arrived` on a `reply`, members out of order, a missing name exception, a stopped-connection control left pressable, and "reported" with no room state. It does **not** prove a scene is reachable in every respect: timing between scenes, the order rooms' counters were made, and whether a liveness pattern could arise are not checked.
- **`model.js`'s sentences** were compared by script with `apps/mobile/src/wording.ts`: all 41 literal sentences it holds appear there unchanged. Two of them are no longer what the model hands out: for the report kinds `permissionRefused` and `unavailable`, `model.say.report` holds the lead's replacements from `../words.md`, because the app's own send the person to the debug screen. Every fixed sentence of `model.sayNew` and the two replacements were found word for word in `../words.md` by script (rerun 2026-11-14 after this round); the ones built from values (counts, names, distances) differ from its examples only in the values, apart from the builder's singulars below. The sentences built from values (the room line, member labels, "from" lines, "Your nickname…") were read against the source by eye, and the room line printed for the busy room and the room of 200 matched the app's shape.
- **The pages** were opened in Chromaphore, headless, from `file:///`: see "What was seen".
- **Not proven:** that a picture drawn within `RULES.md` can be built in React Native as drawn; that the frame's keyboard and insets match a real phone (nothing has run on one); that a direction reads nothing forbidden beyond the four calls that throw.

## Second round (2026-11-14): what was added

Only additions; no field of the model changed, except the two `say.report` sentences the lead replaced.

- Every scene has `ui` (`{ step, open, readingOlder, nameJustChanged }`) and `previous` (`{ roomId, readerNickname }` or null), passed through as `model.ui` and `model.previous`.
- Four scenes: `before-location` (first), `reading-older` and `members-open` (after `two-hundred`), `name-open` (after `name-asking`). `name-changed` has `ui.nameJustChanged`; `moved` and `no-room-again` have `previous` = the busy room and "Curious Otter". `reading-older` is the room of 200 without the reader's second message, so that none of the 14 below the last one seen is their own (the check refuses that, as the reader's own sending would bring them down).
- `model.sayNew`, every key of `../words.md`; `status.mayRetry` on own lines; `timeShort`, `room.beganAtShort`, `room.liveCount`, `room.awayCount`.
- `notHeldToday` gained: the step before the location question, a way to settings, retrying, taking the app back here, and knowing the room before.
- The builder's own choices, open to the lead: `status.mayRetry` is also false while the connection has stopped (`replaced`), since nothing can be sent then; the singulars of `membersTitle` and `merged` are now the lead's own, in `words.md`; `joined` is null for entering a room of one, which `words.md` has no words for.

## What was seen (2026-11-14, first round)

- All six sheets, `a`, `b`, `c` in light and dark: `data-ready` true, `data-error` empty, `data-scenes` 23, `data-hash` `4a7b0250` (the same as computed in Node), `data-check` 0, 23 frames, no error box.
- `one.html?d=a&scene=keyboard-open&appearance=light`: one frame, the page 615 high, the keyboard block under it.
- Pictures: `proof/sheet-c-dark.png` (full sheet, 23 frames, the keyboard frame last) and `proof/one-a-keyboard-open-light.png`.
- Planted faults, then removed: a `reachM` of 75 in `busy-twelve` was printed in red at the top ("busy-twelve: reachM 75 is not a whole multiple of 50 from 50 to 1000 (spec 003)", `data-check` 1); direction `a` made to throw on the room of 200 drew a red box in that frame only, with `data-error="two-hundred"` and the other 22 frames drawn; `a` made to call `Date.now` on the room of 2 drew a red box saying "A direction may not read the clock (Date.now)." After removal, `scenes.js` was byte-identical to the generator's output and the sheet was clean again.
- Address errors: `d=q`, `scene=nope`, `appearance=sepia` and no `d` each drew their sentence.

## What could not be done, or differs from the brief

- **`finding-room` cannot be what the brief describes.** A report's reply is a room state, so "reported, with no room state yet" cannot happen. The app's report status stays `starting` until the first report ends, so `finding-room` is connected with the report `starting`, and the app shows it exactly as `finding-position` except for the connection line. The scene says so and carries the gap in `notHeldToday`.
- **No 40-character name can come from today's word lists.** The longest pair is 22 characters, 26 with a three-digit number. `long-names` holds "Antidisestablishmentarian Hippopotamus 2" (40 code points), which the protocol allows, and lists it in `namesBeyondTodaysLists`; the check exempts only that name.
- **The style types' path in the brief does not exist.** React Native 0.88.1 has no `Libraries/StyleSheet/StyleSheetTypes.d.ts`; its types are `types_generated/Libraries/StyleSheet/StyleSheetTypes.d.ts` (the package's `types` entry), which `RULES.md` was written from.
- **Those types hold gradients, box shadows, filters with blur, and blend modes,** which the brief lists as out. `RULES.md` keeps them out and says so, for the lead to decide.
- Fonts loaded by path from disk were not tried; `RULES.md` advises a `data:` URL.
- The time formatter is fixed at `en-GB`, UTC, 24-hour with seconds, as `16:28:33`; the app uses the phone's own locale. The builder's choice.

## What was seen (2026-11-14, second round)

- All six sheets: `data-ready` true, `data-error` empty, `data-scenes` 27, `data-check` 0, `data-hash` `8572f9b3` (the same in Node), 27 frames, no error box. `one.html?d=a&scene=before-location&appearance=light` drew `model.ui` and `model.sayNew` in the placeholder.
- Pictures retaken: `proof/sheet-c-dark.png` (27 frames, nine rows) and `proof/one-a-keyboard-open-light.png` (the page 615 high, the keyboard below).
- The first version of `reading-older` failed the new `readingOlder` rule (an own message among the 14 below); the scene was changed, not the rule.

## Third round (2026-11-14): only additions to the model

- `left-alone` is the one way the server leaves a person alone in a room: the partner closed the app after their last line at 16:09:30 (their last report about 16:09:40), stopped counting 30 minutes later (`ACTIVE_WINDOW`, step a of `packages/shared/src/room-step.ts`), and the reader, alone since, is held about a minute (`ROOM_HOLD`) before being told "no room", about 16:40:45. The room is its own (`...-34`), began 15:58:20; the present is 16:40:00. A partner who walks off instead takes the room away from both together after the hold, so it is not that.
- `quiet-two`'s room began at 16:39:40, 20 seconds before the present, within the time the app holds `entered` (until the next report's reply).
- `people-changed`'s last line is the reader's own in the state `sent`: the server accepted it and its delivery to the reader's own connection failed (`apps/server/src/handlers/rooms.ts` counts such a failure and still answers ok).
- `long-names` says in its caption that the names are longer than today's lists make and are there to test the layout. The room of 200's "21:50" is now "nearly quarter to five"; the generator's comment on the server's start says 13:00.
- `room.id` added. The hash now covers the scenes and the model. The scene's time is formatted inside the frame's `try`. While `render` runs, `new Date()` with no argument, `Date()`, `performance.now`, `setTimeout`, `setInterval`, `requestAnimationFrame` and the three observer constructors throw, beside the four that did.
- `RULES.md`: times have room for `12:39:58 PM`; a mark character is a stand-in for a named icon; nothing hangs outside its parent (Android clips); multi-line truncation only at the end; `fixed` and `sticky` out; transforms in; a capture script checks `data-address-error`.

## What was seen (2026-11-14, third round)

- All six sheets, with the three directions' own designs: `data-ready` true, `data-error` empty, `data-scenes` 27, `data-check` 0, no `data-address-error`, `data-hash` `2c9d1e9a` (the same in Node), 27 frames, no error box.
- A probe direction in a folder of its own, deleted afterwards, made each of ten forbidden calls in one scene each: all ten scenes drew a red box with the call named, `new Date(0)` in an eleventh drew normally, and after the sheet `Date`, `setTimeout` and `performance.now` were the browser's own again.

## Fourth round (2026-11-14)

- Scene `moved-typing`, right after `moved`: `moved` with the keyboard open and the draft "wait which side of the fountain are", `previous` included. 28 scenes.
- `sayNew.nameAsking`, "Getting another name…", non-null while a request for another name is on its way: only in `name-asking`.

## compare.html (2026-11-14)

- `compare.html?scene=<name>|all&appearance=light|dark` draws, per scene, a row headed by the scene's number, name and `about`, then the frames of a, b and c, each captioned with its letter and name. It loads a, b and c in turn and draws each frame with `shared/frame.js`'s own `drawFrame`, exported read-only as `window.ScaffoldFrame` at the end of that file; `sheet.html` and `one.html` do not use the export and behave as before.
- The root carries `data-scene` (a name or `all`), `data-appearance`, `data-scenes`, `data-hash`, `data-check`, `data-directions` (`a,b,c`), `data-width` (the page's width in CSS pixels, 1340), `data-error` (`scene:letter` for each frame that threw, or for every frame of a direction that could not be loaded) and `data-ready` once every frame has drawn and the fonts are ready; an unknown or missing scene or appearance sets `data-address-error` and `data-ready`.
- The page is 1340 CSS pixels wide (three frames of 412, two gaps of 28, a margin of 24 each side) on a plain grey ground. A browser's full-page screenshot is as wide as its window, so a capture script crops to `data-width`, or sets its window to that width.
- Seen: `scene=busy-twelve` light and `scene=merged-in` dark drew one row of 3 frames; `scene=all` light and dark drew 28 rows of 84 frames; all with `data-ready` true, `data-error` empty, `data-check` 0, hash `5c88ffeb`, no red box. `scene=nope` and `appearance=sepia` drew their sentence. `proof/compare-busy-twelve-light.png` is the single-scene row, cropped to 1340 pixels with Windows' own System.Drawing.
- Leak check: for `busy-twelve`, `members-open` and `moved-typing` in light, every element of each direction's frame on `compare.html?scene=all` was read (its tag and class, its rectangle relative to the frame, and its computed colour, background, font size, family and weight, border colour and line height) and hashed; the same was read for each frame alone on `one.html`. All nine pairs were identical (a: 272, 1204 and 72 elements; b: 222, 1191 and 58; c: 180, 1119 and 59). Read statically as well: each `direction.js` adds nothing to the global scope but `window.DIRECTIONS.<letter>`, and every selector in each `direction.css` begins with `.dir-<letter>`; b's only document write is `--b-*` custom properties on its own root node.

## Cue numbers (2026-11-14, the lead's call)

- Every scene with a room has `cues`, member key to a whole number from 0, for every member and everyone in `seenNicknames`; `null` with no room. `tools/make-scenes.js` gives them in scene order per room id: a room's first scene numbers its members and seen people in member-key order, in a later scene of the same room, a member already numbered keeps the number and an arrival takes the lowest number nobody in that scene holds. In the busy room the reader is 6 in every scene (`name-changed` included); `people-changed`'s arrivals are 12 and 13 (9 is still held by the member who left, who is named in that scene) and `merged-in`'s 12 to 16; in `moved` and `moved-typing` the reader is 1, and their `previous.readerCue` is 6.
- The model adds `cue` on each member, `senderCue` on each delivered message, `room.readerCue`, `previous.readerCue` (the scene's `previous` carries it) and `cue` on each entry of `change.arrived` and `change.left`.
- The check adds: every member, seen person and sender has a number; no two keys in a scene share one; the same key in two scenes of one room id has the same number; `previous.readerCue` matches the reader's number in that room. Seen to catch a planted shared number, a missing one, a changed one across scenes of one room and a wrong `previous.readerCue`.
- `notHeldToday` names it in every scene with a room.

## Round 2's scaffold (2026-11-14)

- Folders `d`, `e` and `f`, each with the placeholder, load on `sheet.html` and `one.html` like the others. The address-error sentences of `shared/frame.js` now name a to f; nothing else of `frame.js` changed.
- `compare.html` takes `dirs` (one to six folders, in order; default `a,b,c`). The page is as wide as its frames (`data-width`: 1340 for three, 460 for one, 2660 for six); the root carries `data-directions`. A direction that cannot be loaded, a name given twice, or more than six is an address error.
- The model adds `room.ageMs`, `room.ageText`, `nameParts` (members, `senderNameParts`, `room.readerNameParts`, `previous.readerNameParts`), `another.changesLeft` and `nearest`; `sayNew.nearestGroup`. `change.roomsEndedInto` already says how many rooms merged in, so no `mergedCount` was added. The scenes add `anotherName.changesLeft` (null with no room) and `nearest`; `notHeldToday` adds the room's age (every scene with a room), name changes left (every scene with a room, pointing to the new field) and the nearest group (`no-room`, `no-room-again`).
- The check adds: `changesLeft` 0 to 3 in a room and null with none, 0 when the server said no more, at most 2 just after a change; `nearest` only with no room, its distance text as `format.ts` writes it, one of eight bearings, at least 2 people. Each rule was seen to catch a planted fault.
- Seen (2026-11-14): the twelve sheets, a to f in light and dark, and `compare.html` with `dirs` left out and with `dirs=d,e,f`, `a,b,c,d,e,f` and `e`, in both appearances: `data-ready` true, `data-error` empty, 28 scenes, `data-check` 0, hash `ef37b6f1`, no red box; widths 1340, 2660 and 460. `dirs=a,z` and a seventh direction drew their sentences. a, b and c are unchanged: every element of all 28 frames of each, in both appearances (tag, class, rectangle, colour, background, font, border colour, line height and leaf text), hashed the same before and after this round.

## The first critic's three gaps (2026-11-14)

- Cue numbers: an arrival in a later scene of a room takes the lowest number nobody in that scene holds (it was the next number after every scene before). `merged-in`'s largest is now 16 in a room of 17. The check adds: the largest number in a scene is below its member count unless someone left in that scene (`people-changed`: 13 in a room of 13, with one left); it was seen to catch a planted 12 in the room of 12.
- `long-names`: the reader is `m21`, the member with the 40-character name; their two messages are their own.
- The server in these scenes starts at 07:45 UTC (`1794642300000`), so every room id and message id carries the new start. The room of 200 (`two-hundred`, `reading-older`, `members-open`) began at 08:10:00: `ageText` reads "8 hours 30 minutes". Every other room's start is unchanged, and so is its age (the busy room's 38 minutes).
- Seen: `compare.html` with and without `dirs=d,e,f`, `scene=all`, in light and dark: 28 scenes, `data-error` empty, `data-check` 0, no red box, hash `7a178387`.

## Round 3, for direction E (2026-11-14)

- **Room names:** `room.name` and `previous.name`, one per room id from a stand-in mood-and-time scheme: Second Wind (the busy room), Blue Hour (the room of 200), Restless Midnight (the room `moved` goes to, 17 characters), Slow Tuesday, Late Summer, Quiet Dusk, Lazy Sunday (the old room) and Bright Morning (the room of five that joined). `notHeldToday` names it in every scene with a room.
- **A merge that joins:** `merged-in`'s conversation now runs to "omw" (16:36:52), then a line from Serene Koala, who came with the room of five, then two from the busy room; `ui.mergeAfterKey` is "omw"; `sayNew.merged` is "A room of 5 joined yours." New `joined-older` (reader Serene Koala, `m33`) and `joined-older-renamed` (reader `m36`, Calm Heron in the room before, Breezy Dolphin now): ten messages of the room of five, the mark, then the reader's own line and two from the busy room, the same messages, with the same ids, as in `merged-in`. The room, its start, its 38 minutes and its name are the busy room's; `previous` is the room of five ("Bright Morning", reader cue 2 or 4). The model adds `merge`; `sayNew.moved` and `newName` are null in these two, and `sayNew.joinedOlder` holds the owner's sentence. The check lets the lines up to the merge belong to the room before, and lets the reader keep their name across this kind of move.
- **An old room:** `old-room`, after `quiet-two`: a room of 5 that began on 2026-11-11 at 12:40, "3 days 4 hours". The server in these scenes now starts on 2026-11-11 at 09:00 UTC (`1794387600000`), so every id carries that start; every other room's start and age is unchanged. `ageText` counts days and weeks past a day.
- **The nearest room by squares:** `nearest` is `{ areaKm: 3, isNextArea: true, roomCount: 1 }` in `no-room` and `no-room-again`; the distance, bearing and head count are gone, and the check refuses any field but those three.
- **Reading older in a small room:** `busy-twelve-older`, after `busy-twelve`: the busy room's 24 delivered messages, the first eight in view, three new below. `ui.readingOlder` gains `firstKeyInView` and `lastKeyInView` here and in `reading-older` (its eight messages ending at the last one seen).
- The check adds: a room's name present with a room and the same for one room id across scenes and `previous`; `merge` and `ui.mergeAfterKey` naming a delivered message with lines after it; the messages in view naming real messages in order; the nearest room holding nothing but its three fields. Each was seen to catch a planted fault.

## Call signs and a long conversation (2026-11-14)

- **Room names are call signs** (the owner's scheme, 2026-11-14): Kilo 7 (the busy room), Echo 24 (the room of 200), Foxtrot 42 (the room `moved` goes to, as long as a name can be), Tango 3 (the old room), Bravo 16 (the room of five that joined), Alfa 5 (`left-alone`), Delta 61 (`long-names`) and Golf 9 (`quiet-two`). The check refuses a name, in a room or in `previous`, that is not one of the ten words of `../words.md` (November and Sierra left out), a space and a number from 1 to 99 other than 69 and 88 (the lead's default, 2026-11-14); it caught "Kilo 69", "Tango 88", "November 8" and "Sierra 16" planted in `previous`, and earlier "Kilo 100" and "Lima 4".
- **`long-conversation`** and **`long-conversation-older`**, after `busy-twelve-older`: the busy room (Kilo 7) at 19:40, 3 hours 38 minutes old, with 300 messages from 16:21:04 to 19:39:30: its own 24, then 276 among the same six speakers (from 47 to 54 each, the reader 48), runs of one speaker, 14 messages over 100 characters, and silences of 40, 25 and 12 minutes. They are made last, with a random source of their own, so that no other scene's ids or tokens changed. In the second, `firstKeyInView` and `lastKeyInView` are the 113th and 120th messages, `lastSeenKey` the 294th, and `newBelow` 6 ("6 new messages"). `notHeldToday` adds that the app drops messages past the newest 300 without a word.

## Messages dropped before (2026-11-14)

- The model adds `messagesDroppedBefore`, beside `messages`: how many messages the phone has dropped from the front of the conversation since the reader joined it, from the scene's `droppedBefore` (0 unless set). The check refuses a negative number or a fraction, and a number above 0 in a scene holding fewer than 300 messages; it caught -1 in `busy-twelve`, 2.5 in `quiet-two` and 40 in `evening-ninety-nine`.
- The long evening is now 512 messages from 16:21:04 to 19:39:30: the busy room's 24, then 488 among the same six speakers, still made last with a random source of its own. `long-conversation` keeps the newest 300 (from 17:18:47) with `messagesDroppedBefore` 212; the silences of 40, 25 and 12 minutes come after the 52nd, 142nd and 222nd kept messages. `long-conversation-older`: the 110th to 117th kept messages in view, `lastSeenKey` the 294th, `newBelow` 6. The busy room began at 16:02:10, so its 3 hours 38 minutes already hold the evening, and no room's start changed.
- New `evening-ninety-nine`, before them: the first 99 of the evening's messages, 16:21:04 to 16:55:15, the present 20 seconds later, the room 53 minutes old, nothing dropped. 35 scenes.
