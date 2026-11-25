# Intake review: Room voice memos

An intake reviewer's report, 2026-11-14, by an agent the lead started (Claude Fable 5.2), under the brief in `docs/SPEC-INTAKE.md`, with one addition from the lead: whether the feature can be built today, as far as reading can tell. It covers the one spec in `docs/plans/specs-intake/vrishin-02/room-voice-memos-spec-v2.md`, by Vrishin, handed in 2026-11-14. Every recommendation is the reviewer's. None is a decision. Nothing was run, installed or started, and nothing here has run on a phone.

| Spec | Verdict | Size | Waits on |
|---|---|---|---|
| Room voice memos | Ready once the author answers (3 questions), for its cut line: rules 1 to 10, 12 and 13. Rule 11, muting one sender, is the owner's first: it is the block Ethan's Reporting has just taken on, under another name. | Large | Vrishin: 3 questions. The owner: one control or two, and two things at approval. The lead: the audio package on its own branch first, a way for a clip to travel, and the shared room piece. Two people with phones for its first real check. |

## Three things the owner most needs to hear

1. **By the documentation it can be built today for phones in Expo Go, with no build of our own and no cost. It cannot record in a phone's browser.** Expo's page for this SDK marks its audio package as included in Expo Go, for Android and iPhone. A browser gives a page the microphone only when the page is served securely, and phones open our web build at a plain address, so a phone in the browser can at most listen. The spec's rule 13 takes even that away: it switches playing off whenever the microphone is unavailable. None of this has run on a phone, and no agent here can check it: its first real check is two people with two phones.
2. **One memo is about 30 times larger than anything the app can send today, and the spec has the server hold every memo for as long as the room lasts, with no limit.** Thirty seconds at the package's standard setting is about 480 KB. The largest thing a phone may send is 16 KB. A room has no maximum age, and old rooms are meant to be worth something, so "until the room ends" can be all day. That makes the feature large: it needs a way for a clip to travel, a ceiling that Vrishin has to name, and the shared room piece that Ethan's specs are also waiting for.
3. **A voice is the one thing in the app that nothing can filter, nobody can read, and no one can take back, and it makes a person recognisable.** The cuss filter hides written words. A report names a member and carries nothing that was said. The spec's smallest version leaves out its only control, muting one sender, and that control is the block Ethan accepted for Reporting, with another name and another reach. My recommendation: one control for both specs, built once, and memos stay inside the team until it exists.

## How this was checked

Four kinds of statement, kept apart below:

- **Read:** I read it today in the file named.
- **Inferred:** it follows from what I read and was not run.
- **Documentation:** a search tool's summary of the public page named, asked on 2026-11-14 with words that name neither this project nor its people. I could not open the pages themselves: with the tools I have, that means starting a browser or another agent, and this brief forbids both. So every documentation fact is a summary of a page, not the page, and the summaries could not give a trustworthy date for most pages. The addresses are listed at the end of the feasibility section.
- **Memory:** what I knew before today, not checked.

Read in full: the spec; in the repository, `CLAUDE.md`, `docs/SPEC-INTAKE.md`, `docs/TEAM-BRIEF.md`, `docs/specs/SPEC-FORMAT.md`, `docs/DECISIONS.md`, `docs/PLATFORM.md`, `docs/specs/002-core-loop.md`, and `docs/zones/rooms.md`, `mobile.md` and `server.md`. Outside it, `docs/plans/specs-intake/ethan-01/SUMMARY.md`, `review-d-safety.md` and `for-ethan.md`; Ethan's own specs for Shout, Cuss filter and Reporting a member in `specs.md`; the opening of `room-seam-design.md`; and `docs/plans/specs-intake/ethan-02/reply-to-owner.md`.

Code read, each because an answer depends on it:

- What a message is and how large it may be: `packages/shared/src/protocol/messages.ts`, `apps/server/src/handlers/rooms.ts`, `apps/server/src/transport.ts`, `apps/server/src/server.ts`.
- What the transport's bound applies to: three places in the installed `node_modules/engine.io/build` (`socket.js` line 82, `server.js` line 488, `transports/polling.js` line 121).
- How the app sends and waits: `apps/mobile/src/lib/socketClient.ts`.
- What the SDK is and what is installed: `node_modules/expo/package.json`, `node_modules/expo/bundledNativeModules.json`, `apps/mobile/package.json`, `apps/mobile/app.json`, `apps/mobile/src/dependencies.test.ts`.
- Whether the shared room piece exists: a search of `apps/server/src`.

## Can it be built today

**Short answer.** In Expo Go on an Android phone and an iPhone: yes by the documentation, with one new package that Expo Go already contains. In a phone's browser: playing yes, recording no, as the web build is served today. What stands between the spec and a build is not the phones but the road: nothing in the app can carry or hold a clip yet.

### 1. Is the recorder in Expo Go, and does it record in a phone's browser?

- **Read:** the installed SDK is `expo` 58.0.25. Its own list names `expo-audio` at `~58.0.12` and `expo-file-system` at `~58.0.13`. The older `expo-av` is not in the list. `expo-audio` is not installed (there is no `node_modules/expo-audio`). `expo-file-system` is installed, because `expo` itself depends on it; the app does not name it.
- **Read:** that list says what the SDK supports, not what Expo Go contains (`apps/mobile/src/dependencies.test.ts`, `docs/zones/mobile.md`). So the list alone settles nothing.
- **Documentation:** the page for this SDK, `https://docs.expo.dev/versions/v58.0.0/sdk/audio/`, is tagged Android, iOS, tvOS, Web and "Included in Expo Go". The unversioned page, `https://docs.expo.dev/versions/latest/sdk/audio/`, gives the recommended version as `~58.0.12`, the same as the installed list, so today it describes this SDK. Expo's permissions guide says a permission needs no build-time set-up when a project runs in Expo Go.
- **So, for Android and iPhone in Expo Go:** included, by the page. The tag does not separate the two platforms, and I found nothing that excludes either. Not run.
- **In a browser, documentation:** the package's recorder is listed for the web. Expo's page for an earlier SDK (54) says: "Web browsers require sites to be served securely for them to listen to a mic." The permissions guide says the same of camera and location: only from `https://` or `http://localhost`.
- **Read:** a phone's browser opens the web build over plain `http` at a LAN address (`docs/PLATFORM.md`, `docs/zones/mobile.md`).
- **Inferred:** so a phone's browser cannot record today, and cannot even be asked for the microphone. On the build machine itself, `localhost` counts as secure, so a desktop browser there could record. A secure page for phones means a tunnel or a certificate. A tunnel needs the owner's word (`docs/PARALLEL.md`). From memory: a securely served page also may not open a plain connection to our server, so the server's address would have to become secure with it.
- **Playing in a phone's browser** needs no microphone and no secure page (memory). Rule 13 of the spec forbids it all the same: see question 1 for the author.

### 2. Format and size, and whether a clip plays elsewhere

Documentation, from the unversioned page: the standard recording setting (`RecordingPresets.HIGH_QUALITY`) is a `.m4a` file, 44,100 samples a second, 2 channels, 128,000 bits a second; on Android an MPEG-4 file with AAC sound; in a browser `audio/webm` at 128,000 bits a second. A recording can be given a longest length when it starts (`record({ forDuration })`), which is what rule 2 needs. Recordings are written to the phone's cache folder.

| Recorded on | What the standard setting gives | 30 s (the spec's longest) | 18 s (case 1) | 12 s (case 2) |
|---|---|---|---|---|
| Android in Expo Go | `.m4a`, AAC, 128 kbit/s | about 480 KB | about 288 KB | about 192 KB |
| iPhone in Expo Go | `.m4a`, AAC, 128 kbit/s | about 480 KB | about 288 KB | about 192 KB |
| A browser | `audio/webm`, 128 kbit/s | about 480 KB at most | about 288 KB | about 192 KB |

The sizes are my arithmetic: 128,000 bits a second is 16,000 bytes a second, plus a little for the file's own header. Written as text inside one of today's messages, a clip grows by a third: about 640,000 characters for 30 seconds.

- **Could it be smaller?** The quality is a setting of the recording, and half the rate is half the bytes. The page's low setting (`LOW_QUALITY`, 64 kbit/s) is not a safe way there: on Android it records another kind of file (3GP, AMR-NB), which from memory iPhones and browsers do not play. No setting brings 30 seconds anywhere near one of today's frames: that would take about 4 kbit/s.
- **Phone to phone, and phone to browser:** AAC in an MPEG-4 file is the format every current phone and browser plays (memory). I found no statement on Expo's page of which formats its player plays. Expected to work; not settled.
- **Browser to iPhone:** not settled, and from memory the likeliest failure: the iPhone's own player does not read WebM. A secondary source says Safari before 18.4 records only MP4 with AAC, while Expo's page asks the browser for `audio/webm`; what the package does when the browser refuses that format I could not find. Since phones' browsers cannot record today, the only browser that can is a desktop at `localhost`.
- **On an iPhone, documentation:** recording needs the audio mode set to allow it (`allowsRecording`, off by default), and by default a clip then plays through the speaker and plays with the ring switch on silent.

### 3. How a clip would travel: what the rules need

How things are now (read):

- The app and the server talk over one socket.io connection. Every message is JSON, checked against a schema on both sides. A chat message's text is at most 2,500 code points on the wire and 500 by the server's own rule.
- The largest message a phone may send is 16,384 bytes (`MAX_MESSAGE_BYTES` in `apps/server/src/transport.ts`, given to socket.io as `maxHttpBufferSize`). A larger one closes the connection. In the installed library that number bounds one WebSocket frame, or the whole body of one long-polling request, coming from a phone. In the three places I read, nothing bounds what the server sends to a phone.
- The server's HTTP side answers `GET /whoami` and nothing else.
- The server keeps no message. The handler builds the delivered message, sends it to each member of the room who is connected, and forgets it. A member who is not connected gets nothing, then or later.
- A request from the app waits 10 seconds for its answer, and is then told "not delivered", whether or not it arrived.
- No feature on the server is told that a room ended. The piece that would tell it is designed and not built (`room-seam-design.md`; a search of `apps/server/src` finds none of it).

What the spec's rules need from that, as facts:

- **How many bytes.** Up to about 480 KB a memo at the standard setting: about 29 times today's ceiling, or 39 times if the clip rides as text in a message. So either the ceiling rises for every message from every phone, or a clip travels in pieces, or by another road. `docs/zones/rooms.md` records that raising a bound means doing the frame sum again.
- **To how many phones.** Once from the sender to the server. Then to every member who was in the room when it was sent and who plays it, at the latest when they tap. In the spec's room of 200, one 30-second memo handed to every phone is 96 MB leaving the server; case 2's 12-second memo is 38 MB. Nothing in the rules says a phone must have the sound before the tap, so the smaller figure is "only those who tap".
- **Held where, and for how long.** Rules 5 and 7 need a replay to come from somewhere until the room ends: the server's memory, or each phone that has the clip. On the server it is about half a megabyte a memo: 100 memos are 48 MB, 1,000 are 480 MB, and a room of 200 in which everyone sends one is 96 MB, kept for the room's whole life. The spec sets no ceiling on memos, and a room has no maximum age. Memory can hold it only with a ceiling.
- **Who it was for.** Rules 4 and 8 need the server to remember, for each memo, who was in the room when it was sent. Today that list is read at the moment of delivery and not kept.
- **When it goes.** On the server, "when the room ends" needs the missing room piece. On a phone, the app already empties the conversation when its room id changes (spec 002, rule 10), which is where a phone's copies would go; a file the recorder wrote stays in Expo Go's cache folder until something deletes it.
- **After a restart.** The server's memory is empty at once. A phone learns of it only when it reconnects and reports. If phones hold copies, "must not remain available after the server restarts" is true from that moment, not before.
- **The 10-second wait.** A 480 KB clip needs a steady 400 kbit/s upward to arrive inside it. On a weak network the sender is told "not delivered" for a memo that may still arrive.
- **One connection.** While a clip is on it, that phone's text messages, room states and position reports wait behind it (inferred).

### 4. The microphone permission

- **When it asks:** only when the app calls for it (`requestRecordingPermissionsAsync`, documentation). The spec does not say when; see answer 1.
- **In Expo Go, memory, not checked on a phone:** the system's own dialog appears, and it names Expo Go, with Expo Go's sentence, not ours. On an iPhone the choices are allow or don't allow, and a refusal is final: the dialog never returns, and only Settings can change it. On Android the choices are while using the app, only this time, or don't allow, and after a second refusal Android stops asking. The answer comes back with a flag saying whether the person can be asked again (documentation).
- **The permission belongs to Expo Go, not to our app** (inferred). A teammate who already allowed it for another project is never asked. One who refused it before is refused for us too.
- **In a browser:** the browser asks for the site, and only on a securely served page. On today's plain address there is nothing to ask.
- **When refused:** the recorder cannot start (documentation). Playing needs no microphone on any platform (memory). The spec's rule 13 switches both off.

### 5. What a new dependency means here

- **Read:** an app dependency is added with `npx expo install`, one branch at a time, and a builder never adds one: the lead orders it on its own small branch, landed first (`docs/PARALLEL.md`). No library beyond what Expo Go includes without the owner's word; by the documentation this one is included, so the owner's word is not needed for it.
- **Hub files it changes:** `apps/mobile/package.json` and the lockfile, for `expo-audio`. From memory, the install command may also add the package's line to `plugins` in `apps/mobile/app.json`, a third hub file; inside Expo Go that line does nothing, and its microphone sentence is for a build of our own.
- **Possibly a second line:** if the app has to read a recording's bytes or write received ones to a file, `expo-file-system` becomes a dependency the app names. It is already installed and in the SDK's list. Documentation: its file object reads bytes and writes them.
- **The gate:** `apps/mobile/src/dependencies.test.ts` passes for both (read: both are in the list). The gate bundles the web build, which would show at once if the package did not bundle for the web. It proves bundling, not recording.
- **Tests:** the native module cannot load in the test run, so the feature's rules live in plain modules with the recorder and player handed in, as `docs/zones/rooms.md` already asks.
- **No dependency on the server** that I can see (inferred).

### What I could not settle

- **Whether the Expo Go in the stores opens an SDK 58 project today.** This is larger than this spec. `docs/PLATFORM.md` says the App Store copy supported SDK 58 as of 2026-10-22, confirmed. A search summary of Expo's own SDK 58 announcement (`https://expo.dev/changelog/sdk-58`, dated 2026-10-15 by the summary) says the store release would follow "within a few weeks", and that until then Expo Go for SDK 58 reaches an Android phone through the command line and an iPhone through `eas go`. Both can be true. One phone settles it in a minute, and nothing has run on a phone yet.
- Whether a clip recorded in a browser plays on an iPhone in Expo Go.
- What the package does in Safari, which may refuse `audio/webm`.
- Whether a phone honours a lower recording rate.
- What happens to a recording when the app is put away or a call comes in.
- Whether the browser an agent drives here has a microphone or a stand-in for one. If not, an agent can check a memo only through tests with a made-up recorder.

**Addresses, all asked on 2026-11-14:** `https://docs.expo.dev/versions/v58.0.0/sdk/audio/`; `https://docs.expo.dev/versions/latest/sdk/audio/`; `https://docs.expo.dev/versions/v54.0.0/sdk/audio.md` (the secure-page sentence); `https://docs.expo.dev/guides/permissions/`; `https://docs.expo.dev/versions/latest/sdk/filesystem/`; `https://expo.dev/changelog/sdk-58` (2026-10-15); `https://expo.dev/blog/how-to-upgrade-to-sdk-58`; `https://expo.dev/go`; and for Safari, a secondary guide at `https://www.testmuai.com/web-technologies/mediarecorder/`. The summaries gave no date I would trust for the documentation pages.

## The ten answers

**1. Format.** Every heading of version 2 is there. What does not do its job:

- **Rule 13 mixes two things.** "If microphone access is unavailable, recording and playback are both disabled." Playing needs no microphone. "Unavailable" also covers four states with one result: refused, not asked yet, no microphone, and a browser on a plain address. As written, a person who has not been asked yet can do neither, and the spec never says they are asked: "Is told" has no line for it.
- **Rule 4 does not say who "the members in that room at that time" are.** A member whose app is closed stays a member for up to 30 minutes and is sent nothing today. Three people have no stated result: that member when they reopen; a member who had the memo and reloads the app; and a member who leaves the room and returns to the same room, which spec 002's case 11 allows. No case covers any of them. Rule 8 names a merge and no case shows one.
- **Rule 7 has no number.** "Until its room ends" is not a length of time: a room lasts as long as people keep arriving. Nothing limits how many memos a member sends, or how many a room holds. `docs/DECISIONS.md` already records that nothing limits how often a person may send.
- **No result when sending fails:** no connection, the server refuses it, or the app is put away during a recording. Rule 9 covers only a change of room before sending. A memo refused because the room changed as it was sent is not covered either; spec 002's rule 10 keeps a text line marked "Not sent" in that case, and this spec's "must not follow a member into a different room" pulls the other way.
- **Three settings are not settings.** "Playback start", "Replay" and "Simultaneous playback per member" are rules written twice; changing the first would break the spec's own "must not happen". The one setting the rules lack is the ceiling above.
- **The sentence does not cover the feature.** Muting a member (rule 11, and in "Can do") is a second thing a person could want separately, and it is not in the one sentence. Everything above "Cases" is about 375 words by my count, against about 300.
- **"Why it belongs in this app" does not say how it depends on the room being the people around you.** It would work the same in any chat app. The owner chose the feature with the author, so that is settled, and noted only as a part that does not do its job.
- **Cases 12, 13 and 14 repeat rules 12, 13 and 7.** Case 2's result, "one message for the members in that room at send time", is rule 4 again. Case 8's "Ben leaves and Carla joins" changes nothing in the case.
- **Words that are not the brief's:** "message cue", "locally mutes", "loses their room".
- **The demo cannot be shown in 30 seconds as written.** A change of room takes a minute and a memo is at most 30 seconds, so Ana's room can change during a recording only if the change was set going at least half a minute before she began (inferred from spec 002, rule 6e).
- **The cut line** keeps 12 of 13 rules. It leaves something out, as the format asks. What it leaves out is the only control a listener has: see answer 4.

Small gaps a builder could fill with defaults, each to be written down as a default: the microphone is asked for at the first attempt to record; a recording is discarded, and the person told, when sending fails or the app is put away; a memo refused because the room changed is discarded and told as rule 9 says, not kept as a line; playing stops at any change of room, not only when the member has none; a memo's line shows its sender's name and its length.

**2. Already built, or already decided otherwise.** Not built (read: no audio package is installed, and nothing in the protocol carries sound). It agrees with the owner's decision of 2026-11-14: a recorded message that sits in the conversation and is played by tapping, not a live call and not hold-to-talk; the spec rules both out itself. Its rules 8 and 9 agree with "an activity cannot span more than one room" and with "the older room survives": people moved into a surviving room are newcomers and see nothing from before, and a room that ends takes its memos with it. Three places where it departs from what is landed:

- **Spec 002, rule 14: "A message is not kept."** A memo would be the first thing the server keeps of what a member said.
- **Read literally, rules 4 and 7 give memos a history that text does not have.** A member who reloads the app loses every text message and would get the room's memos back.
- **Local muting (rule 11) does not exist.** It is the same control as the block now in Ethan's Reporting: see answers 7 and 9.

**3. Limits.** Nothing from "cannot do today": no live call, no push, nothing while the app is closed, no add-on beyond the phone's own microphone, no account, no AI, nothing after a restart. The spec's own limits check answers "yes" out of honesty; by the format's wording the answer is no. It does not change who is in which room, and it measures no distance. What it keeps and reveals beyond what it admits:

- **A voice identifies a person.** Names are new in every room on purpose, and whether a person may be recognisable from room to room is the question the owner still holds on Ethan's badges. A voice answers it without asking: the same voice is the same person in the next room, and, since listeners are physically near, at the next table.
- **A recording carries the place.** An announcement, a song or a lecturer behind the voice tells a listener that the sender is in the same hall, in a room that can reach about 1 km. It is no measured distance and the sender chose to send, but under rules 2 and 3 they have not heard what they sent.
- **Other people's voices.** Whoever stands near the sender is recorded and agreed to nothing.
- **Copies.** The recorder writes a file on the sender's phone (documentation), and a phone that played a memo has had its bytes. "Discarded" has to reach those too. A listener can record a playing memo with a second device, so a memo that has been played cannot be taken back by anything the app does.
- **For how long.** "Until the room ends" has no upper bound short of a restart.

**4. The people it is for.** Strangers of 14 to 22 who are physically near each other, now with voices.

- **Harassment with no one to stop it.** Whatever is said in a memo, nothing in the app can see it: the cuss filter reads written words, a report names a member and carries nothing that was said, nobody reads reports, and an AI is ruled out. The smallest version drops muting, the only control. In a room of 200 one person's memos reach 200 screens.
- **Tap to play is a real protection** and the spec holds it firmly: nobody hears anything they did not ask for. It should stay absolute.
- **Sent without a press.** Rule 2 sends at 30 seconds by itself, and rule 3 forbids listening first. A phone put in a pocket with the recorder running sends half a minute of whatever was around it to up to 200 strangers, and nothing takes it back.
- **Finding each other.** A voice and its background, as in answer 3.
- No money, no wagering, no pressure to stay or return, and no private contact: a memo goes to the room.

What would make it safe, a line each:

- The one-person block covers memos, and exists before anyone outside the team uses them.
- At the limit the recording stops and waits for the person to send or discard it.
- A sender can take their own memo back, for everyone, while it is available.
- Ethan's room mute, when built, stops a muted member's memos, and what it hides stops being playable.
- A ceiling on how many memos one member may send.

**5. Claims.** The spec says nothing about what the owner or the lead agreed to. "Voice memos are not listed" on the brief is true (read). One line of my own brief, that "nothing is recorded or stored permanently unless a feature is worth the cost" was decided on 2026-11-14, is not in `docs/DECISIONS.md` in those words. The nearest are the brief's: "Assume nothing is remembered", a feature that needs to remember longer "has to say so, and it costs more", and "anything stored permanently that an account does not need" among what cannot be done today.

**6. What it touches and how big it is.** Large: a new mechanism, several times over. It is the first payload that is not text, the first thing larger than one frame, the first state the server keeps for a conversation, the first native package since the foundation, and the first second permission.

- **State:** for each room, its memos: who sent each, when, how long it is, who was in the room then, and the sound, wherever it is held. Memory alone can hold it only with a ceiling (feasibility, part 3).
- **Dependency and config:** `expo-audio`, and perhaps `expo-file-system` by name; hub files, on their own branch first (part 5).
- **Shared code it reaches into** (inferred): the transport's bound or the HTTP side, which every feature shares; the room piece that tells a feature a room ended, not built; and in the app the one chat screen and its message list, where a memo sits in order among the text (`apps/mobile/src/screens/ChatScreen.tsx`, `apps/mobile/src/lib/messageLog.ts`, `apps/mobile/src/wording.ts`).
- **Screens:** yes. A way to record, a recording in progress with its cancel, a memo's line with play and stop, the refused-microphone state, and the two notices. Built plainly now. The redesign's inventory of what a person can do does not have these yet.
- **Checking it:** an agent can check the rules in tests with a made-up recorder and player, and no more. The Android emulator is not installed and no iPhone can be seen from here (`docs/PLATFORM.md`). Recording, playing and a clip crossing from one platform to another need people with phones.

**7. Where it meets Ethan's specs in intake.**

- **Reporting a member (11): the mute.** His rule 3 stops a muted member sending "messages, shouts or polls". A memo is not named, so a muted member could still speak to the room. The memo's send has to ask the mute as the others do.
- **Reporting: hiding what was said.** Ethan took the recommendation that a mute hides the member's messages of the last ten minutes for everyone. A memo is one of them, and its sound has to stop being playable then, which meets this spec's rule 7, "remains available until its room ends". Reporting should win, and both specs should say so.
- **Reporting: the block.** Ethan took the recommendation of a block that one person applies alone: "they are told nothing more from that member", it silences nobody for anyone else, and the blocked member is never told. This spec's rule 11 is the same control with another name and another reach: it hides only memos, hides those already sent, and comes back on unmuting. Built from the two specs, the app would have two controls for one need. "Mute" would also mean two things in one app: in Ethan's, something the room does to a member; in this one, something a member does for themself. That is a conflict between two specs, so it is the owner's (answer 9).
- **Reporting: what a report carries.** A report names a member and no message. If the owner allows reports to be kept for a person to read, still open, a reported memo is a recording to keep, against this spec's rule 7 and its "must not remain available".
- **Cuss filter (10).** It hides listed written words on the reader's phone and starts switched on, because "rooms put 14 year olds in the same chat as whoever is nearby". It can do nothing with a recording, so a person with the filter on hears every word. Neither spec says so. The filter's own description should say it covers written words only.
- **Typed tags (Ethan's reply of 2026-11-14).** A tag is typed onto a message, and refused when it holds a listed word. Neither spec says whether a memo can carry one. Default: it cannot.
- **Shout (2), in.** A shout is a written message that crosses rooms. A memo stays in the room it was sent in (rules 4 and 9). Nothing to settle, as long as a memo can never be shouted.
- **Crowd pulse (7).** It tells a room whether its chat is quiet, busy or flooding, from the messages delivered. Neither spec says whether a memo counts. In the room piece's design a feature hears only of messages the rooms feature delivered, so a memo delivered another way would not be counted (read: `room-seam-design.md`).
- **Private threads, "whisper" (17), waiting on the owner.** This spec offers no memo between two people. It should stay that way whatever is decided there.
- **The shared room piece.** This spec needs it as Ethan's do, to know that a room ended.
- **Nothing in Ethan's list wants the opposite** of a memo itself. The opposites are the two words "mute" and the two ideas of what a member can undo.

**8. Questions for the author.** Three.

1. **Rule 13 switches playing off when the microphone is unavailable. Playing needs no microphone.** As written, a person who refuses the microphone can never listen to a memo, and neither can anyone using the app in a phone's browser today. Is that meant? Recommendation: no. Without the microphone a person cannot record, and can still play.
2. **Who has a memo?** Rule 4 says the members in the room when it was sent. Three people are not covered: a member whose app was closed at that moment and who opens it again; a member who had the memo and reloads the app; a member who leaves the room and comes back to the same room. For a text message the answer to all three is that it is gone. Recommendation: the same as text. A memo is had by the members who had the app open in the room when it was sent, for as long as they stay in that conversation. The other answer has the server hold every memo for the room's whole life, and costs more.
3. **How much?** Nothing limits how many memos a member sends, and a room can last all day, so "until the room ends" has no size. Recommendation: two settings, both guesses to be tuned. A member may send at most 4 memos in 5 minutes. A memo can be played for 15 minutes after it was sent, or until its room ends, whichever comes first, and after that its line says it is no longer available.

**9. What needs the owner's word.**

- **One control or two.** Rule 11's local mute and the block in Ethan's Reporting are one need. Recommendation: one control, built once with Reporting, covering written messages and memos alike, under one word. Rule 11 leaves this spec, whose cut line already leaves it out. "Mute" is kept for what the room does to a member.
- **Memos before the block exists.** The smallest version puts strangers' voices in a room with nothing a person can do about one sender. Recommendation: yes among the team, for the trial. Add to "Before the app has real users": voice memos have no block, no filter and nobody who can hear what a report is about.
- **At approval: the server holding recordings of members' voices.** Recommendation: yes, in memory only, never written to a file or a log, under the ceiling from question 3. The team brief gains a line: a memo that has been played cannot be taken back.
- **At approval: sending without a press.** Rule 2 is the author's to set, and the owner approves the whole feature. Recommendation: at the limit the recording stops and waits to be sent or discarded.
- **Not asked for:** a secure page so that phones can record in a browser. It would take a tunnel, which is on the list that needs the owner's word. Recommendation: do not. Browsers listen; Expo Go records.

**10. Verdict.** Ready once the author answers (3 questions), for the cut line, rules 1 to 10, 12 and 13. Rule 11 waits for the owner. Large.

## Where it stands in the build order

One spec, so no order within it. Around it:

1. **A phone first.** Nothing has run on one. Before a builder starts: an Android phone and an iPhone each open the app in Expo Go, then one throwaway trial that a recording made on each plays on the other and in a browser. `docs/DECISIONS.md` has the rule: each choice is checked on a real phone before work is built on it. This feature is the first whose core no agent can check.
2. **The audio package on its own small branch,** ordered by the lead, landed before the feature.
3. **The shared room piece,** already first in Ethan's order.
4. **Memos at the cut line,** once Vrishin has answered.
5. **Muting one sender,** with Reporting's block, once the owner has said one control or two.

What can be built at the same time: on the server and in the protocol, a memo's own protocol file and handler collide with nobody's (inferred), apart from the two one-line index entries. Anything that changes the transport's bound collides with every feature at once and is better landed alone. In the app it meets every spec that shows something in the chat: Cuss filter, Reporting, Room polls and the redesign's rebuilt page all change `apps/mobile/src/screens/ChatScreen.tsx` and `apps/mobile/src/wording.ts`. So a memo builder starts beside one of those only if each is told which part of that screen is the other's, and is best started after the redesign's real page exists.
