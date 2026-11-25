# Intake review: Room voice memos, revised

An intake reviewer's report, 2026-11-15, by an agent the lead started (Claude Opus 5.5), under the brief in `docs/SPEC-INTAKE.md` with the lead's additions. It covers `docs/plans/specs-intake/vrishin-03/specs.md`, Vrishin's revision of 2026-11-15. Every recommendation here is the reviewer's own and none is a decision. Nothing was run, installed or started, and nothing here has run on a phone.

Paths without a drive are in the repository, `C:\Users\leofo\IdeaProjects\proximity-chat`.

| Verdict | Size | Waits on first |
|---|---|---|
| **Ready once the author answers (2 questions).** Both have a recommended answer a builder could take as a default if he is slow to reply. | **Large** | **A recording seen to work on the owner's iPhone in Expo Go.** The owner set this condition on 2026-11-14 and it is still not met. The smallest probe is in answer 10. Vrishin's two answers can come at the same time. Before anyone outside the team hears a memo, the owner settles the three things in answer 9. |

## Three things the owner most needs to hear

1. **The revision does what the owner asked.** It has stop-and-wait at 30 seconds, memory only, the ceiling of 4 memos in 5 minutes and 15 minutes of play, and no mute of its own. **It still has not run on any phone, and reading cannot settle whether it can.** The audio package is not installed. The SDK's list names it, but that list is not a list of what Expo Go contains. A phone's browser cannot record at all as the app is served today. One short trial on the owner's iPhone settles whether the feature can be built.
2. **The memory ceiling holds for each identity, not for the server.** At the recorder's standard rate, one identity can have 12 memos alive at once, about 5.8 MB. A room of 200 at full rate holds about 1.15 GB. There is no total, because identities cost nothing and nothing limits how many rooms exist. For the team's trial this is a few tens of megabytes. My recommendation: the lead adds a server-wide cap as its own guard.
3. **Nothing in the app can stop one person's voice yet, and a voice is recognisable in every room.** Nobody can silence a sender. The cuss filter cannot read a voice. A report carries nothing that was said. A memo can be replayed, or recorded by a second phone, for 15 minutes. My recommendation: memos sit behind a server switch, as the location share does, until the silence control exists.

## How this was checked

- **Read:** I read it today, in the file named.
- **Inferred:** it follows from what I read, but was not run.
- **Recorded:** it is written in `docs/DECISIONS.md` or in the earlier review (`docs/plans/specs-intake/vrishin-02/review.md`), and I did not check it again. Most of these are summaries of Expo's documentation pages, read on 2026-11-14.
- **Memory:** I knew it before today and did not check it.

What I read in full: the new spec; the earlier spec and its review; `CLAUDE.md`; `docs/TEAM-BRIEF.md`; `docs/specs/SPEC-FORMAT.md`; `docs/DECISIONS.md`; `docs/SPEC-INTAKE.md`; `docs/specs/002-core-loop.md`, `005-room-polls.md`, `006-cuss-filter.md` and `007-send-limit.md`; `docs/zones/rooms.md`; `docs/zones/mobile.md`; and `docs/PLATFORM.md`. I also read the pipeline's size terms in `.claude/skills/spec-pipeline/SKILL.md`, and searched the owner's queue (`docs/plans/ui/phase3/queue.json`) for memo items. It has one status line and asks the owner nothing.

Code and packages I read, each because an answer depends on it:

- **What is installed.**
  - `node_modules/expo/package.json` gives `expo` 58.0.25.
  - `node_modules/expo/bundledNativeModules.json` lists `expo-audio` at `~58.0.12` and `expo-file-system` at `~58.0.13`. It does not list `expo-av`.
  - A search of `node_modules`, `apps/*/node_modules` and `packages/*/node_modules` found no `expo-audio` and no `expo-av` installed.
  - `apps/mobile/package.json` names neither.
  - `apps/mobile/app.json` has `"plugins": ["expo-router"]` and no microphone text.
  - `apps/mobile/src/dependencies.test.ts` states that the SDK's list "is not a list of what Expo Go contains".
- **What adding the package would change.** `node_modules/@expo/cli` 58.1.20 is the installed copy. In it, `build/src/install/applyPlugins.js` and `utils/autoAddConfigPlugins.js` show that `expo install` adds a package's config plugin to the app config's `plugins` when the package ships a plugin file and is not on prebuild-config's automatic list. `node_modules/@expo/prebuild-config/build/plugins/withDefaultPlugins.js` holds that list (`getAutoPlugins`): `expo-av` is on it and `expo-audio` is not.
- **How large a send may be.** `apps/server/src/transport.ts` sets `MAX_MESSAGE_BYTES = 16 * 1024` and passes it to socket.io as `maxHttpBufferSize`. `apps/server/src/server.ts` serves `/whoami` and nothing else over HTTP.
- **How long a request waits.** `apps/mobile/src/lib/socketClient.ts` sets `REPLY_WAIT_MS = 10_000`.
- **What a feature can learn about rooms.** `apps/server/src/featureRooms.ts` is the room offer. A feature reads rooms as phones see them, sends to every *connected* member, and is told of moves and of ended rooms with where their people went (`into`). It is never told which members are connected.
- **The phone's message log.** In `apps/mobile/src/lib/messageLog.ts`, `MAX_LOG_ENTRIES = 300`. `droppedBefore` counts every line cut from the front except a marker, and is used to number lines.

## What the revision answers, and what it does not

Measured against the earlier review's points.

| The earlier review's point | Now |
|---|---|
| Q1: rule 13 also switched off playing | **Answered.** Rule 13 keeps playback, and case 15 shows it. |
| Q2: who has a memo (closed app, reload, leaving and coming back) | **Answered, with one new gap.** Rules 4 and 9 and cases 7 to 9 follow the review's recommendation. "Closes … the app" now has two possible readings (question 1). |
| Q3: no ceiling | **Answered.** 4 in 5 minutes and 15 minutes of play, as the owner accepted. A line that says the memo is gone is new. The ceiling is per identity, not per server (answer 6). |
| Owner: one control or two | **Answered.** The mute left the spec, under the owner's decision of 2026-11-14. |
| Owner: sending without a press | **Answered.** Rule 2 and case 1. |
| Owner: memory only, never a file or a log | **Answered** for the server. The spec says nothing of copies on phones (answer 3). |
| The one sentence did not cover the mute | **Answered:** the mute is gone. |
| Three "settings" that are rules written twice (Playback start, Replay, Simultaneous playback) | **Not answered.** |
| No result when sending fails (no connection, too slow, the app put away mid-recording), and the microphone never asked for | **Not answered.** A builder can take defaults (answer 1). |
| Case 2 repeats rule 4. Case 8, now case 10, has a "Ben leaves and Carla joins" that does nothing. No case shows a merge. | **Not answered.** |
| The limits check answers "Yes" where the format's answer is "No" | **Not answered.** It is harmless. |
| The demo cannot fit 30 seconds, because a change of room takes about a minute | **Not answered.** |
| A voice makes a person recognisable, a recording carries the place, bystanders are recorded | **Not answered.** The "Reveals" line still names only "a memo and its sender". |
| The shared room piece did not exist | **Answered by the build, not the spec.** The room offer landed on 2026-11-14 (`34af741`). |

**New in the revision:**

- The cut line now excludes rule 11, which is no longer in the spec, so it cuts nothing.
- Rule 4 ("for as long as they stay in that conversation") and rule 8 ("until its room ends") disagree at a merge that joins conversations (question 2).
- Case 3's second half and case 13 can each happen only in a way the case does not name.
- Enforcing "whose app was open … when it was sent" on the server needs something the room offer does not provide (answer 6).
- The limits check claims the per-member limit bounds what the server holds. It bounds only each identity.

## The eleven answers

### 1. Format

Every heading of version 2 is present. These parts do not do their job:

- **The cut line cuts nothing.** "Rules 1–10, 12, and 13" is every rule the spec has, because rule 11 was removed. Hand-in item 8 says "Yes", which is wrong. *My recommendation:* after the owner's three decisions this probably is the smallest version, and the lead can record "no smaller version" as the author's own. Not worth a round trip.
- **Rule 9's "closes … the app" needs judgement.** On a phone, a closed app can mean ended for good, or just put away (screen locked, another app opened). The two lead to different results for a memo already received (question 1).
- **No result at a merge.** Since 2026-11-14 a merge keeps the conversation on its members' screens. Rule 8 ends a memo "when its room ends", and only expiry has a stated line ("the memo is gone"). Case 13 ("a former member tries to play it") can happen only after a merge, because anyone else whose room ended has an emptied conversation and no line to tap (spec 002, rule 10). The case does not say so (question 2).
- **Case 3's second sentence has no values and no reachable cause.** A limit can be "reached while recording" only through a memo still on its way when the next recording starts, or through a second device under the same identity. *Inferred.* A builder can test the first.
- **Case 14 says less than rule 12.** The rule says a member with no room cannot record. The case says only that "no recording can be sent". It should say recording cannot start.
- **Case 2 restates rule 4.** It needs numbers, for example "150 of the 200 have the app open: those 150 get one line each, the other 50 get nothing then or later".
- **Case 10's "Ben leaves and Carla joins" changes nothing.** The case needs only "Ana is moved while recording".
- **Three settings are rules written twice:** Playback start, Replay, Simultaneous playback. Changing the first would break the spec's own "must not happen". They belong in the rules, not the table.
- **No stated result for these, each a builder's default unless Vrishin says otherwise** (my defaults):
  - The microphone is asked for at the first attempt to record.
  - A send that fails is refused, the recording is discarded, and the person is told. That covers no connection, no answer within the 10-second wait, and a refusal because the room changed as it was sent.
  - A recording is discarded when the app is put away.
  - A recording refused at the limit stays waiting to be sent or discarded.
  - Playing is not offered while recording.
- **Length.** A plain count of everything above "Cases" is about 500 words, against the format's "about 300". The earlier version came to about 410 by the same count. It is one feature, though, and nothing in it is padding.
- **The limits check says "Yes".** By the format's question the answer is "No": nothing from "cannot do today" is needed, and nothing outlives a restart.
- **The demo cannot fit 30 seconds.** A change of room takes about a minute (`ROOM_HOLD`) and a recording at most 30 seconds. To "move her to another room while recording", the move has to be set going, with a made-up position, at least half a minute before she starts.

### 2. Already built, or decided otherwise

Nothing of it is built. *Read:* no audio package is installed and no protocol file carries sound. No block or silence control has landed either: there is no such protocol or handler, and none in the last 60 commits.

It agrees with what is decided:

- The owner's choice of memos over a call or hold-to-talk (2026-11-14).
- The three accepted recommendations (2026-11-14): stop and wait at 30 s, memory only, the 4-in-5-minutes and 15-minute ceiling.
- One silence control, built with Reporting (2026-11-14).
- "An activity cannot span more than one room": a memo stays in its room.

Places where it departs from something landed or decided, none a contradiction:

- **Spec 002, rule 14: "A message is not kept."** A memo is the first thing the server keeps of what a member said. The owner accepted that, in memory only.
- **The opposite of the owner's rule for a typed draft.** "A person moved to another room while typing keeps the half-written message" (2026-11-14). Rule 10 discards a recording at a move. The owner's rule names typing only, and the author's choice holds up, since the sender cannot listen to check what they recorded for the people they left. Worth knowing; it needs nobody's word.
- **The opposite of polls at a merge.** "An activity whose room is absorbed in a merge follows its players" (2026-11-14) keeps the ended room's polls alive. Rules 8 and 10 end the same room's memos. A memo is a message, not an activity, so this is the author's to choose (question 2).
- **"A person is recognisable from one room to the next only if they switch it on"** (2026-11-14). A voice makes a person recognisable whether or not they switch anything on (answer 3).

### 3. Limits

- **It needs nothing from "cannot do today".** No live call, no push, nothing while the app is closed, no add-on beyond the phone's own microphone, no account, no AI, and nothing after a restart.
- **It does not change who is in which room, and it measures nothing.**
- **It keeps or reveals more than it admits:**
  - **A voice identifies a person.** Names are new in every room on purpose. The same voice in the next room, or at the next table, is the same person. The "Reveals" line does not say so.
  - **A recording carries the place and other people.** A lecturer, an announcement or a song behind the voice tells listeners where the sender is, in a room up to 1 km wide. Anyone standing near is recorded without agreeing. Rule 3 forbids the sender from listening first, so they cannot check. The app works none of this out. It is the sender's choice, as typing "I'm in the library" is. But the spec should admit it.
  - **Copies on phones.** "Keeps" says "server memory only". *Recorded*, from the earlier review's documentation summary: the recorder writes a file to the phone's cache. A phone that plays a memo has had its bytes, and a modified app or a second device can keep them. *My recommendations:* "Keeps" adds that the sender's file is deleted once sent or discarded, and that a phone holds a memo's sound only while it plays it. The owner's own line, "a memo that has been played cannot be taken back" (2026-11-14), belongs in the spec's "Keeps".
  - **Who a memo was for.** To enforce rules 4 and 9, the server holds, for each memo, the members it was for, for up to 15 minutes. That says nothing the server does not already know, and nothing of it is sent.
- **Recording in a phone's browser.** *Read:* in `docs/zones/mobile.md`, `crypto.randomUUID` throws on a page served over plain `http` at a LAN address, which is how a phone opens the web build. So that page is not a secure context. *Memory:* browsers give the microphone only to a secure context. So a phone's browser can play memos and never record them. A desktop browser at `localhost` is a secure context and probably can record (inferred, not run). Rule 13 handles this correctly as written.

### 4. The people it is for

Strangers aged 14 to 22, near each other, now with voices.

| Risk | What would make it safe, in a line |
|---|---|
| **Harassment by voice, with nothing to stop it.** A member can send 4 memos in 5 minutes to up to 200 phones. Nobody can silence a sender yet. The cuss filter reads written words only. A report carries nothing that was said, and nobody reads reports. | Memos stay behind a server switch until the one-person silence control exists and covers memos (the owner's rule of 2026-11-14 says it comes "before anyone outside the team hears a memo"). |
| **One person with many identities.** Identities cost nothing (accepted on 2026-11-14), and each gets its own 4 in 5 minutes. | The same switch covers it for the trial. Before real users, the silence control has to reach the person, not the name. |
| **A memo replayed or kept.** Anyone who had it can play it as often as they like for 15 minutes, record it with a second phone, or (with a modified app) save its bytes. | Tell senders in so many words that whoever hears a memo can keep it, and take the owner's line into the app's wording. |
| **The sender cannot take a memo back.** Nothing lets them withdraw it before others play it. | A sender may withdraw their own memo for everyone while it is available. It stops further plays, though not a copy already made. Not in this spec; a later minor change. |
| **Bystanders and background recorded unheard.** Rule 3 forbids listening before sending. | Let the sender listen before sending. This is the author's choice, decided against; the one change that most cuts accidental exposure. |
| **Played aloud without warning.** Nothing plays unless tapped, and rule 6 and the "must not happen" list hold that firmly. *Recorded:* on an iPhone, by default a clip plays through the speaker even with the ring switch on silent. | Keep tap-to-play absolute. Check the silent switch in the probe (answer 10). |

There is no money, no wagering, no pressure to return and no private contact. A memo goes to the room.

### 5. Claims

The spec claims no agreement from the owner or the lead. Everything it implies is in `docs/DECISIONS.md`:

- **The mute "belongs to the shared member-reporting control".** Read: "Silencing one person for yourself is one control, built once with Reporting, covering written messages and voice memos alike" (2026-11-14).
- **The numbers, the 30-second stop-and-wait, and "never written to a file or log".** Read: "Voice memos: the lead's three recommendations are accepted" (2026-11-14). The 4-in-5 and 15 minutes were "the reviewer's suggestion" inside the ceiling "Vrishin names", and he named them.
- **"Voice memos are not listed"** on the brief. Read: true.
- **Something the spec does not mention.** The same decision says "the build still waits on his three answers and on a recording seen to work on a real phone". The answers are now in the spec. No recording has been seen on a phone.

### 6. What it touches and how big it is

**Large** in the pipeline's terms: a new mechanism, several times over. It is:

- the first payload that is not text;
- the first larger than one frame;
- the first thing the server keeps of what a member said;
- the first native package since the foundation;
- the first second permission.

Since the earlier review the room offer has landed, which removes one prerequisite.

**The state it needs, and whether memory holds it:**

- **On the server, for each memo:**
  - its room;
  - its sender's member key;
  - when it was sent, and so when it expires;
  - the members it is for;
  - its bytes.
- **On the server, for each person:** the times of their last 4 sends (the pattern of `rooms/sendLimitStore.ts`).
- **On the phone:** the memo's line in the message log.
- **Memory alone can hold it under the ceiling. The arithmetic:**
  - **The rate (Recorded):** the recorder's standard setting is AAC at 128,000 bits a second, which is 16,000 bytes a second. Half that rate is half the bytes. I could not read the presets, because the package is not installed.
  - **The most one identity has alive (Inferred):** 4 per 5 minutes, alive for 15 minutes, so at most 12 memos, which is 360 seconds of sound.

  | Worst case | 128 kbit/s (standard) | 64 kbit/s | 32 kbit/s |
  |---|---|---|---|
  | One memo of 30 s | 480,000 B | 240,000 B | 120,000 B |
  | One identity at the ceiling, 12 memos | 5,760,000 B (about 5.8 MB) | 2.9 MB | 1.4 MB |
  | A room of 200, everyone at the ceiling | about 1.15 GB | 576 MB | 288 MB |
  | The team's trial, 6 people at the ceiling | about 35 MB | 17 MB | 9 MB |
  | The whole server | **no bound:** rooms are unlimited and identities cost nothing | same | same |

  A modified app can also send bytes that are not 30 seconds of anything. So the server needs a byte ceiling per memo (30 s at the rate chosen, plus a header) and, I recommend, a total (answer 9).
- **Delivery (Inferred).** One 30-second memo played by 199 others is about 95 MB leaving the server, whether each phone fetches it at the tap or is sent it at once. That is fine on a local network and heavy on a venue's.

**Getting a memo to the server (Read, then Inferred):**

- A memo is about 29 frames' worth at the standard rate (480,000 / 16,384), and about 39 if sent as text.
- The 16 KB frame bounds every message from every phone (`transport.ts`), and the server's HTTP side answers only `/whoami`.
- So a memo needs one of three things: to travel in pieces over the socket, a new HTTP route, or a higher frame limit for every feature. Each is a new mechanism. Raising the frame limit touches every feature at once and would land alone.
- A whole memo in one request also meets the app's 10-second reply wait. A 30-second memo needs about 384 kbit/s of steady upload to arrive in time.

**Enforcing "whose app was open … when it was sent" (Read, then Inferred):**

- The room offer sends to connected members but never says who they are. A memo feature therefore cannot record the audience on the server without one of three things:
  - adding "who is connected" to the offer, which changes shared code other features use;
  - reading a member's liveness from the room as a stand-in (live means a report within 60 s, which is not the same as connected);
  - leaving it to the phone: only phones that were sent the memo's line can tap it, and memo ids cannot be guessed.
- **"Reloads loses access" can only be held on the phone.** A reload and a locked phone coming back look the same to the server, a new connection under the same identity. **Leaving and being moved can be held on the server**, from the offer's moves.

**A new dependency (a hub change):**

- `npx expo install expo-audio` changes `apps/mobile/package.json` and the lockfile, on its own small branch, landed first.
- *Read:* the installer adds a package's config plugin to `app.json`'s `plugins` when the package ships one, and `expo-audio` is not on the list exempt from that. Whether `expo-audio` 58.0.12 ships one cannot be read, since it is not installed (*Memory:* it does, with a microphone sentence). So the install will probably also change `apps/mobile/app.json`, a third hub file.
- *Inferred:* inside Expo Go that line and its sentence do nothing. Expo Go asks with its own text, so the sentence matters only for a build of our own. Keeping or dropping it is the lead's call.
- `apps/mobile/src/dependencies.test.ts` would pass, because `expo-audio` is in the SDK's list. That proves the package is supported by the SDK, not that it is inside Expo Go.

**Screens:** yes.

- A way to record, with a running recording, its cancel, the 30-second stop and the waiting send.
- A memo's line, with play, stop and "gone".
- The microphone refused, and the four notices.
- It meets the one chat screen and the shared message log (`apps/mobile/src/screens/ChatScreen.tsx`, `src/lib/messageLog.ts`, `src/wording.ts`), all the rooms zone's code. That makes the app side "normal" by itself.
- Built plainly now and styled later. The redesign's inventory of what a person can do has none of these yet.

**What an agent can check:** the rules, in tests with a made-up recorder and player; and loading, recording and playing on the Android emulator. *Memory:* the emulator's microphone may record silence unless the host's input is allowed. Nothing on an iPhone, and nothing about a clip crossing between platforms.

### 7. Where it meets other features

- **The send limit (spec 007).**
  - The limit is one more refusal inside the message handler's `messageRefusal`. A memo is its own request with its own handler, so it never passes through that check (*Read*, `docs/zones/rooms.md`).
  - The two limits are separate. Spec 007 says "voice memos will need a ceiling", and this is it.
  - My defaults, open to Vrishin:
    - A memo does not count toward the 10 text messages in 30 seconds, nor a text toward the 4 memos.
    - Only a delivered memo counts, as in spec 007, rule 4.
    - The memo count is the person's and follows them across rooms, as in spec 007, rule 6. The spec's "member" leaves this open.
    - At the limit the person is told it is reached, with no wait in seconds, as spec 007 is built.
- **The cuss filter (spec 006).**
  - It hides listed written words, starts on for everyone, and is described as "a choice about what you see, never protection".
  - A memo has no text, so a person with the filter on hears every word.
  - Names on a memo's line are the server's own and are not filtered (spec 006, default e).
  - My recommendation: where the app describes the filter, it says it covers written words only. That is a small change to spec 006's wording, not to this spec.
- **Polls (spec 005).** Nothing is shared. The one thing a person may notice is at a merge: the ended room's polls carry on with their players, and its memos stop (answer 2, question 2).
- **Merges that join.**
  - *As written, a memo does not travel* (rules 8 and 10, and "must not follow a member into a different room").
  - Its line does stay on the screens of the ended room's people, because their conversation carries on. Nothing says what that line shows, and rule 4's "for as long as they stay in that conversation" points the other way.
  - A recording in progress at a merge is discarded by rule 10, since the room id changes, though the conversation and its people carry on.
  - The survivors' memos are untouched, and the newcomers never get them (rule 9).
  - All of this is question 2.
- **The message log's dropped count.**
  - *Read:* the log keeps the newest 300 lines, and every line cut from the front except a merge marker adds to `droppedBefore`, which numbers the lines.
  - A memo is "a separate message in the room's conversation" (rule 4), so its line should count like a message, not be typed like a marker (builder's default).
  - *Inferred consequence:* in a busy room a memo's line can be cut from the front before its 15 minutes. It then cannot be played on that phone, though the server still holds it. That fits "access is having the line".
- **Reporting and the block** (decided, not built). When built, a memo's send asks the mute and the block as a message's does, and a hidden member's memo stops being playable. Neither spec says so yet.
- **Typed tags, shout, private messages.** Defaults: a memo carries no tag, cannot be shouted, and is never sent to one member.

### 8. Questions for the author

Two.

1. **Does putting the app away lose a memo you already received?** Rule 9 says a member who "closes … the app" loses access. People lock their phones or glance at another app all the time. If that counts as closing, a memo received a moment ago is gone on their return, while the text around it is still there.
   *Recommendation:* no. A memo stays for exactly as long as its line stays on your screen, as text does. It goes when the conversation is emptied (a reload, a move, leaving the room), when its 15 minutes end, or when its room ends. Only phones that had the app open at the moment it was sent ever get the line. Ending the app for good is a reload.
2. **At a merge, what happens to the memos of the room that ended, and to a recording in progress?** Since 2026-11-14 a merge keeps everyone's conversation on screen. Rule 8 ends a memo "when its room ends", but rule 4 keeps it "for as long as they stay in that conversation". Nothing says what its line shows then.
   *Recommendation:* the spec's own rules apply. The memo's line stays and says the memo is gone, as at expiry. A recording in progress is discarded and the person told, as at any change of room, because it would now reach people it was not recorded for. Case 13 becomes that merge, with names and a time.
   *The other answer:* memos follow the people who had them through a merge, until their 15 minutes end, as polls follow their players. It costs more on the server, and it changes rule 10 and a "must not happen".

### 9. What needs the owner's word

1. **How "memos only among the team" is held.** The owner allowed memos before the silence control "for the trial among the team", and ruled that the control "comes before anyone outside the team hears a memo" (2026-11-14). Nothing in the build holds that.
   *Recommendation:* a server switch, off unless the server is the team's own, as the owner accepted for the location share on 2026-11-14, and off at any event where people outside the team have the app open. A judged demo on teammates' own phones, with only teammates in the room, counts as the team's trial.
2. **A ceiling for the whole server.** The ceiling Vrishin named (4 in 5 minutes, 15 minutes of play) holds per identity. Without a total, the server's memory is bounded only by how many identities and rooms exist. That is about 1.15 GB for one room of 200 at the standard rate.
   *Recommendation:* the lead sets a total of its own as a guard, for example 100 MB (about 200 memos of 30 seconds at the standard rate, more at a lower one). While the server is full a new memo is refused and the person is told so. The owner is told the arithmetic and need do nothing unless they object.
3. **A voice is recognisable in every room.** That sits against the owner's rule that a person is recognisable from room to room "only if they switch it on" (2026-11-14). A recording can also carry where the sender is and who stands beside them.
   *Recommendation:* accepted for the team's trial. The spec's "Reveals" says so in one line, and it goes on "Before the app has real users" beside the line on memos already there.

Not asked for: a secure page so that phones' browsers can record. It would need a tunnel or a certificate, and a tunnel needs the owner's word. *Recommendation:* no. Browsers play, and Expo Go records.

### 10. What must be seen on a real phone first, and the smallest probe

**What reading cannot settle:**

- Whether Expo Go contains the audio module, on the owner's iPhone and on the emulators' Expo Go 58.0.5. The SDK's list names `expo-audio`, but that is not Expo Go's contents. The lead recorded on 2026-11-14 that Expo's page for SDK 58 says "included in Expo Go", and that is documentation, not a run.
- Whether recording and playing work, and what the microphone dialog names.
- What file the recorder makes, and its bytes per second.
- Whether a clip recorded on one platform plays on another. The likeliest failure (Memory): a desktop browser records WebM, which an iPhone's player may not read.
- Whether a tapped memo plays aloud with the iPhone on silent.
- What is left of a recording when the phone is locked during it.
- Whether a 30-second clip uploads within the 10-second wait on the Wi-Fi the team will use.

**The smallest probe:**

- A throwaway branch in the lead's slot, never landed, with `expo-audio` added by `npx expo install`.
- One debug-only screen with Record (stopping itself at 30 s), Stop, Play, and Upload.
- One script on the dev machine, `scripts/voice.probe.ts`, on the slot's own port. It keeps uploaded clips in memory and lists them for playing by address.
- Run with the owner's iPhone in Expo Go, one Android emulator, a desktop browser at `localhost`, and the iPhone's Safari at the LAN address. About ten minutes of the owner's time.

**What it must show:**

1. **On the iPhone:**
   - the microphone dialog appears, and whose name it shows;
   - a 10-second recording plays back on the same phone;
   - the file's type and its size per second, shown on the screen.
2. **Across platforms:**
   - the iPhone's clip plays on the emulator and in both browsers;
   - the emulator's clip plays on the iPhone;
   - a desktop browser's clip plays on the iPhone, or does not.
3. **In Safari at the LAN address:** recording is unavailable and playing works.
4. **iPhone behaviour:**
   - a tapped clip with the ring switch on silent;
   - the phone locked during a recording;
   - the upload time of a 30-second clip.

If item 1 fails, the feature cannot be built in Expo Go. Everything else changes only how it is built.

### 11. Verdict

**Ready once the author answers (2 questions).** It is Large, and it waits first on the probe in answer 10 on the owner's iPhone, which the owner made a condition on 2026-11-14. Both questions have a recommended answer a builder could take as a default if Vrishin is slow. The owner's three items in answer 9 do not block the build. The first must be settled before anyone outside the team uses the app.

**Build order:**

1. The probe.
2. `expo-audio` on its own small branch.
3. The memo feature, with the way a clip travels as part of it, and a server switch.
4. The silence control with Reporting, before anyone outside the team.

It meets every feature that draws in the chat screen and the message log, so a memo builder is told which part of `ChatScreen.tsx` and `messageLog.ts` is theirs, or starts after the redesign's real page exists.
