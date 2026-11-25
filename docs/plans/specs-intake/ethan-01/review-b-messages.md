# Intake review B: Shout, Message tags, Welcome card, Reaction race

Intake reviewer B, 2026-11-14, on `docs/plans/specs-intake/ethan-01/specs.md` (20 specs by Ethan, handed in 2026-11-14). Mine are specs 2, 3, 5 and 12. Every recommendation here is this reviewer's, and none is a decision.

Repository paths below are relative to `C:\Users\leofo\IdeaProjects\proximity-chat`, read on `main` between `767591d` and `d82df48`. The two commits between them changed two lines of `docs/DECISIONS.md` (spec intake and the teammate desk) and one rule of `docs/SPEC-INTAKE.md` above its brief. I read both changes, and neither bears on these four specs.

| Spec | Verdict | Size | Waits on |
|---|---|---|---|
| 2. Shout | The owner decides first: may something cross rooms, and may it tell people that one person is within 1 km of them | Normal, with one piece others depend on | The owner's yes; then 4 answers from the author; then a way for a feature to read rooms, which does not exist. Rule 6 waits on specs 13 and 14 |
| 3. Message tags | The owner decides first: the Crush tag with real names, and the tags that ask for contact or gossip. With the place tags alone: ready once the author answers 2 questions | Normal (it changes the two messages every message feature uses) | The owner on the list; 2 answers. Rule 4 waits on spec 11 and does not match it |
| 5. Welcome card | Already built, as far as its cut line goes (rules 1 and 2). What is left is one fact and one moment, and the owner decides those first, because it meets Vrishin's built welcome | Small, in the app only, and inside the redesign | The owner on one conflict; 2 answers. Rule 3 waits on spec 1 |
| 12. Reaction race | Ready once the author answers 3 questions | Normal | 3 answers; a way for a feature to read rooms and a one-off timer, neither of which exists; the owner's approval as for any whole feature. Rule 8 waits on specs 13 and 14, and should not be built as written |

## The three things the owner most needs to hear

1. **The specs claim the owner's word for things `docs/DECISIONS.md` does not hold.** Every spec is signed "Ethan Sisitsky (owner)". In my four: "Names are allowed (owner's decision)" in Crush messages, the list of 16 tags "(owner, from the inspiration list)", and "A person with no room cannot shout (owner's decision)". None is in `docs/DECISIONS.md`, and no "inspiration list" is in the repository. That file records Ethan's list as one taken in by intake, which is how a teammate's spec is read, and the only entry near his claims says of gamifying, on 2026-11-14, "Nothing of it is decided or built."
2. **The Crush tag makes the app ask for real people's names in a room of strangers of 14 to 22 who are standing near each other.** The spec's own case sends a full name to 149 people. The named person cannot take it down, and the protection the spec leans on, reporting (spec 11), is not built, removes nothing, and cannot be used by someone who is named but not in the room. I would build tags without Crush, Confess, Spill, Hit me up and Drip check.
3. **Shout undoes two landed rules and says something about where one person is.** Nothing is delivered outside the sender's room today (spec 002), and a name is sent only to its own room (spec 004). A shout also tells every room it reaches that its sender is within 1 km of them, at an exact edge, which several phones at made-up positions could turn into a place. I would allow it with no name outside the sender's room, with its reach measured through the privacy squares the room's size already uses, and with a limit on what one room is told.

A fourth, outside my four specs, for the lead: the owner's decision of 2026-11-14 that the older room survives a merge is not what `main` does. `claimFor` in `packages/shared/src/room-step.ts` still ranks by live members shared, then by age, as spec 002 rule 6c still reads. It decides which room's age a newcomer would be told.

## What I read

Confirmed by reading, unless a line below says "inferred": `CLAUDE.md`, `docs/SPEC-INTAKE.md`, `docs/TEAM-BRIEF.md`, `docs/specs/SPEC-FORMAT.md`, `docs/DECISIONS.md`, `docs/PLATFORM.md`, `docs/PARALLEL.md`, `docs/specs/README.md`, `docs/specs/002-core-loop.md`, `docs/specs/003-room-welcome.md`, `docs/specs/004-room-names.md`, `docs/zones/rooms.md`, `docs/zones/server.md`, `docs/zones/mobile.md`.

Code, only where a rule depended on it: `packages/shared/src/protocol/rooms.ts`, `messages.ts` and `index.ts`; `packages/shared/src/reach.ts`; `packages/shared/src/room-step.ts` (the claim step only); `apps/server/src/feature.ts`, `clock.ts` (the scheduler), `config.ts`, `handlers/index.ts`, `handlers/rooms.ts`, `rooms/roomStore.ts`; `apps/mobile/src/wording.ts`, `lib/format.ts`, `screens/ChatScreen.tsx`, `hooks/useRoomState.ts`.

Outside the repository, for the Welcome card only: `docs/plans/ui/phase2/structure.md`, `docs/plans/ui/phase3/words.md` and four lines of `docs/plans/ui/phase1/brief.md`.

Not read: specs 000 and 001 beyond their titles, the other zone docs, and any test beyond the head of `apps/server/src/handlers/rooms.welcome.test.ts`. Nothing was run.

## Two things true of all four

- **A feature cannot ask who is in a room.** Confirmed: `apps/server/src/feature.ts` hands a feature the config, the clock, a random source, the log, `sendToUser` and `isConnected`. Rooms, members, positions and nicknames live in a `RoomStore` that is private to `roomsFeature` in `apps/server/src/handlers/rooms.ts`, the only feature in `handlers/index.ts`. Shout and Reaction race both need "the members of this room" and "this member left". Inferred: whichever is built first has to open that way, and polls, regulars and reporting from the rest of the file would use it. In the pipeline's terms that is a piece others depend on, landed first.
- **Every one of them adds to the chat screen,** which is being redesigned: a tag chooser, a shout control, a race panel, an arrival moment. Each is built plainly now and styled later, and each changes `apps/mobile/src/screens/ChatScreen.tsx` and `apps/mobile/src/wording.ts`.

---

## Spec 2: Shout

**1. Format.** It follows version 2. What does not do its job:

- Rule 2, "members are no longer told it", reads two ways: the shout disappears from people who have it, or it only stops being given to people who arrive. The cut line keeps rule 2 and drops rule 5, which makes sense only in the first reading.
- Rule 1 does not say when the reach is decided. No case gives a result for a room that forms or comes within range during `shout_life`, for a reached room that merges into one that was not reached, or for the sender changing room.
- No case says what a person with no room, standing in range, is told. By rule 1 it is nothing.
- "One member flooding nearby rooms" is answered by a wait per member. Nothing bounds what one room is told by many members, and "a member" is an id the app made up: a fresh id is a fresh allowance. The web build takes one from its address (`/?user=<id>`, `docs/zones/rooms.md`).
- "Keeps" leaves out each sender's last shout time, kept for `shout_cooldown`, which is longer than `shout_life`.
- Hand-in line 6 answers yes and then says "The sender is known only to be within 1 km." That is a no.
- All five settings are guesses. None is decided.

**2. Already built, or decided otherwise.** Not built. It contradicts two landed rules:

- Spec 002, "What must not happen": "A message delivered twice, or to a room the sender is not in", with case 7, "A message is never delivered to a user in another room."
- Spec 004, built rule 8: "a nickname is sent only to the members of its room." A shout tells other rooms "the sender's app-given name".

No decision allows either. The one permission of this kind in `docs/DECISIONS.md` is the room's rough size (2026-11-14), given for that number alone.

**3. Limits.** Rules 1 to 5 need nothing from the "cannot do today" list. Rule 6 needs points, so accounts and permanent storage. It changes nobody's room.

It does tell people something about where one person is, and more than the spec admits:

- Each receiver learns that a named person is within `shout_radius` of some member of their own room. The spec says so under "Reveals".
- The edge is exact: a room is reached or not at exactly 1 km from the sender's true position. `docs/zones/rooms.md` holds, as a rule with tests, that any measure a phone is told about where members are goes through the centre of a privacy square, "or it leaks". Measured that way, cases 1 and 2 still hold (600 m and 1.5 km), and no case could be written within about 70 m of the edge.
- Inferred, not run: someone with several pairs of phones at made-up positions sees which pairs were reached by one shout, and the overlap of those circles is where the sender is. The means are in every build (`docs/DECISIONS.md`, "Before the app has real users").
- A member key is the same in every room for as long as the server runs (`docs/specs/004-room-names.md`). A shout that carried one, as a message does, would let other rooms follow one person. The spec asks only for the name; the build must send no key.

The sender is told nothing about whom the shout reached. That should stay so, and be written under "Must not happen": a count of people reached would be a way to find where users are.

It is the first feature whose text the server keeps after sending: three minutes, in memory.

**4. The people it is for.** A shout is free text to every room within 1 km, which on a campus is hundreds of strangers of 14 to 22.

- Nobody outside the sender's room can do anything about one: they cannot reply, and spec 11 lets a member report only "another member of their room".
- The text can name a person or a place to meet, to all of them at once.
- The cuss filter (spec 10) speaks of "messages". Nothing says it covers a shout.
- Rule 6 prices reach in points that come back daily (spec 14), which is a reason to return.

What would make it safe: no sender name outside the sender's own room, the reach measured through privacy squares, a limit on shouts told to one room, the reader's filter applied, and any receiver able to report a shout once reporting exists.

**5. Claims.** "A person with no room cannot shout (owner's decision)": not in `docs/DECISIONS.md`. It matches what is built (with no room nothing can be sent). The signature "(owner)" is not borne out there either.

**6. What it touches and how big.** Normal, with a piece others depend on.

- A rule about positions and distance belongs in `packages/shared`, which is "normal" by the pipeline's definition.
- It needs the way to read rooms described above, with each member's position as the last calculation used it, and to hear of a member joining (rule 5).
- State: live shouts for 3 minutes and each sender's last shout time for 10. Memory holds it. A restart clears the waits.
- No new dependency. Four settings now, five with points, in the server's config module.
- A screen: a way to send one, and shouts marked among the messages.
- Inferred: built as its own request and event it leaves `message:send` alone. Built as a flag on a message it collides with specs 3 and 8.

**7. Where it meets the others.**

- 14 (points): rule 6. Spec 14's own demo and its case 3 are a shout, so 14 leans on this one.
- 11 (reporting): a muted member cannot shout, and a shouter cannot be reported from the rooms reached.
- 10 (cuss filter): whether a shout is a message.
- 9 (no-room radar): agrees that a person with no room cannot shout.
- 3 (tags): "Lost item" is Shout's own example. Neither spec says whether a shout can carry a tag.
- 7 (crowd pulse): neither says whether a shout counts toward a room's pulse.

**8. Questions for the author.**

1. After `shout_life`, does a shout disappear for people who already have it? I would leave it on their screens like any message, and let `shout_life` decide only who is still given it on arriving.
2. What do other rooms see as the sender? A name is unique only in its own room, so it can equal a name in the room reading it. I would tell other rooms "a shout from nearby" with no name.
3. Is the reach decided once, when the shout is sent? I would say yes: rooms that form or come near afterwards get nothing, and only a person joining a reached room is told (rule 5).
4. Should one room have a limit on shouts it is told? Three hundred people in range can each shout every 10 minutes, which is one every two seconds. I would add a setting, most shouts a room is told per minute, starting at 6 (guess).

**9. What needs the owner's word.**

- May anything cross rooms? I would say yes for this one feature, as a thing apart from the room's messages, so that spec 002's rule stays true of messages.
- May people be told that a person is within 1 km of them? I would say yes only with the reach measured through privacy squares and no name outside the sender's room, and I would add it to the list to settle before real users.
- Free text to every room in range, with no report possible from them. I would accept it for the day while the users are the team, and not past that without a way to report a shout.
- Rule 6 belongs to the gamification thread and is not built now.

**10. Verdict.** The owner decides first: crossing rooms, and what a shout says about where its sender is. Then ready once the author answers 4 questions.

---

## Spec 3: Message tags

**1. Format.** It follows version 2. What does not do its job:

- Rule 3 is not a rule. The app cannot tell whether a message names a person, and the rule asks the app to do nothing. It is a claimed decision written as a rule.
- Rule 4 points at something spec 11 does not have. Spec 11 reports "another member of their room"; it has no report of a message.
- Case 4 has no one result: "only one is allowed" does not say whether a message with two tags is refused or sent with one of them.
- "A tag that is not on the list" must not happen, and no case says what does happen. I would refuse the message; it can only come from a modified app.
- "Reveals: nothing new" is wrong for the Crush tag, as answer 4 says.
- `tag_list` is a fixed list, not something tuned while the server runs. Inferred: it lives in the protocol, and changing it means a new app and a new server together.

**2. Already built, or decided otherwise.** Not built. Three things already said bear on it:

- The brief's "does not fit" column has "Reactions, GIFs, themes": fine in a chat app, not this app's idea. A label on a message is of that kind. The author's answer, that most tags only make sense in one place, holds for some tags and not for others.
- The app gives every name so that "Nobody types a name" (the brief), and typed names were sent back to their author because nothing stops a rude one (`docs/DECISIONS.md`, 2026-11-14). Rule 3 invites real names into the room by another door.
- The rules the lead took for generated names (2026-11-14, read by the owner, not yet answered) keep out anything about looks and all slang. They are rules for names, not tags, and "Drip check", "W", "L", "Spill" and "Hit me up" go against the same reasoning.

**3. Limits.** Rules 1 and 2 need nothing from the "cannot do today" list, change no room and tell no distance. The server keeps nothing: a tag travels with its message, and messages are not kept (spec 002 rule 14).

It reveals more than the spec admits: a Crush message shows a third person's real name to everyone in the room, who are people within tens of metres of each other. The "Why" says the crush "might be in the room".

**4. The people it is for.** This is the risk in my group.

- **Crush, with names allowed.** Case 2 sends "Crush: Ethan Sisitsky" to 149 others. For someone of 14 to 17 at school that is being named, for attention or for mockery, in front of the people around them. The open question leans to the named person being unable to remove it, and no other answer can be built: the app does not know anyone's real name.
- **The protection named is spec 11.** It is not built. It mutes a sender for 15 minutes after three reports from the same room. It removes no message, does nothing in a room of 2, and cannot be used by a person who is named and not there.
- **Hit me up** asks strangers within walking distance for contact. The app has no private channel, so it draws phone numbers and handles into the room. The file's own spec 10 says rooms "put 14 year olds in the same chat as whoever is nearby".
- **Confess and Spill** ask for secrets and gossip, which are mostly about someone else. **Drip check** is a comment on looks. **L** is a put-down.

All of this can be typed today with no tag. The difference is that the app would offer the category.

What would make it safe: build the tags that are about the place (Local rec, Lost item, Ask, Heads up, Happening, Just in), and leave out Crush, Confess, Spill, Hit me up and Drip check until reporting exists and the owner has said yes to each.

**5. Claims.**

- "Names are allowed (owner's decision)": not in `docs/DECISIONS.md`.
- `tag_list` "(owner, from the inspiration list)": not in `docs/DECISIONS.md`, and no inspiration list is in the repository.

**6. What it touches and how big.** Normal: it adds a field to `message:send` and `message:delivered`, the messages every message feature uses.

- Confirmed in `packages/shared/src/protocol/messages.ts`: the largest `message:send` is sized to fit one frame, and adding a field means doing that sum again.
- No state on the server, no new dependency, no setting in the environment.
- A screen: a way to pick a tag beside the composer, and the tag on each message. The 16 names are wording, from typed codes, in the app's wording module.

**7. Where it meets the others.**

- 8 (question of the day): "a message marked as an answer" is a second mark on the same two messages. The two cannot be built at the same time, and neither says whether an answer may carry a tag.
- 2 (Shout): above.
- 11 (reporting): rule 4, and the whole Crush argument, rest on it.
- 17 (private threads): Hit me up in the room and then a private thread is the path from a public tag to private contact between an adult and a minor. Spec 17 says reporting is the only protection there too.
- 10 (cuss filter) and 7 (crowd pulse): a tagged message is a message to both. Nothing to settle.

**8. Questions for the author.**

1. May a shout, or an answer to the day's question, also carry a tag? I would say no: one mark on a message.
2. Drip check has nothing to show until photos exist. I would drop it until they do, against the spec's lean.

**9. What needs the owner's word.**

- The Crush tag, and names in it. I would leave Crush out of the first list. "Names are allowed" is not something the app can keep or break; offering the tag is the app asking for them.
- Hit me up, Confess, Spill, Drip check and L. I would leave them out of the first build.
- Whether tags are this app's idea at all. I would say yes for the place tags, which need the room to be the people around you, and that is the cut line with Crush taken out and Happening put in.

**10. Verdict.** The owner decides first: Crush with names, and the contact and gossip tags. With the place tags alone it is ready once the author answers 2 questions.

---

## Spec 5: Welcome card

**What exists, what is new, what contradicts.** Asked for with care, so first.

Exists, confirmed by reading:

- **Rule 2, the member count.** Every room state carries the member list (`packages/shared/src/protocol/rooms.ts`). The chat screen shows it from the first room state on, in the line `chat.room` of `apps/mobile/src/wording.ts`: "In a room of 12 that reaches about 150 m from you, since 7:40:00 PM." It counts the reader, so cases 2 and 5 (221 members; two arriving together each counted) are what the app does. This is also Vrishin's rule 1 in `docs/specs/003-room-welcome.md`, which is built.
- **Rule 1, as a fact.** The room state carries `beganAtMs`, and the same line ends "since" and the local time of day (`formatTime` in `apps/mobile/src/lib/format.ts`). A person is told when the room began, on arrival and for as long as they stay. They are not told how long ago.
- **Case 3** (moved to another room, told the new room's age and count): the line changes with the room.
- **Case 4** (no room, no welcome): the line is replaced by the no-room sentence.
- **"Telling a newcomer what was said before they arrived"** cannot happen: no message is kept (spec 002 rule 14).

New:

- **The age said as a length of time,** "20 minutes" where the app says "since 7:40". The fact is the same and the way it reads differs, which the format leaves for a later round.
- **Rule 4, a telling that happens once.** Today nothing marks an arrival. The phone is told the reason `entered`, and no code of the app reads it: a search of `apps/mobile` finds the word in one test file only. The line is simply there, and it updates.
- **Rule 3, the open polls.** Polls are not built. Spec 1 already tells a newcomer each open poll in their room (its rule 6 and its "Is told"), so rule 3 adds only that they are named at the arrival.

Contradicts:

- **Vrishin's rule 6, built:** "While the user remains in the room, the welcome member count and approximate radius update as the room changes." Ethan's rule 4 and his "Must not happen" say the welcome is told once and not repeated. As built, "There is no welcome message and no new push" (`docs/specs/003-room-welcome.md`): Vrishin's welcome is a standing line. The two fit together only if the card is an extra, one-off telling beside that line. If the card replaces the line, spec 003 is undone.
- **What a welcome holds.** Vrishin's has the count and the room's rough size. Ethan's has the count, the age and the polls, and no size. Two authors define the same moment differently.
- **The redesign's own rule for this moment.** The lead's structure for the new look lists "Just placed in a room", says the person must learn "that they are now with N people, and who they are here", and gives as what must not happen: "Bury this under a welcome" (`docs/plans/ui/phase2/structure.md`, state 7). Its words for the moment exist (`joined` and `moved` in `docs/plans/ui/phase3/words.md`), with the count, and without the age or polls.
- **The hand-in checklist's first line,** "Not built or being built: yes", is wrong. The brief's built list has "How many people are in your room" and "A room knows when it began".

**1. Format.** Besides the above:

- The one sentence joins three facts. The author says so on checklist line 2.
- Rule 4 does not say what an arrival is for someone who reopens the app, or reconnects, while still in the same room.
- No case covers the two people who begin a room. By rule 1 each is told an age of nothing and 2 members.
- The cut line, rules 1 and 2, is the part already built.

**3. Limits.** Nothing from the "cannot do today" list, no change to rooms, no distance. The phone has to remember that it gave the welcome for this stay. The server keeps nothing.

**4. The people it is for.** No risk found. A poll's question is a member's own words shown to a newcomer at once, so whatever covers poll text (spec 10, spec 11) covers this.

**5. Claims.** "Uses: room membership and the room's start time, both already built" is true.

**6. What it touches and how big.** Small, and in the app only. Rules 1, 2 and 4 need no new message, no server change, no state on the server, no dependency and no setting: the phone already holds the reason, the start time and the member list. It is a change to the chat screen that the redesign is already drawing. Rule 3 is part of polls' own screen.

**7. Where it meets the others.** The arrival is where the file piles up:

- 1 (polls): rule 3.
- 4 (room collision): a person moved in by a merge would get this welcome and spec 4's merge notice at the same instant, with three counts between them.
- 8 (question of the day): its rule 2 tells the day's question "when a person is placed in a room".
- 6 (regulars): the regular's arrival time is, in a room that has not merged, the room's age again.
- 7 (crowd pulse), 2 (a live shout, by its rule 5) and 12 (a race open to join) each give a newcomer one more thing.

Inferred: someone has to decide the arrival moment once, as an ordered list of facts, and the redesign is where that is being done.

One more, confirmed: the age a mover is told depends on which room survives a merge. The owner decided the older (2026-11-14). `claimFor` in `packages/shared/src/room-step.ts` still prefers the room sharing more live members.

**8. Questions for the author.**

1. The app already tells the count and when the room began, on arrival and all through the stay. What should the card add beyond saying the age as a length of time? I would take this spec as two additions to what exists: the age, said as a length of time, in the arrival moment the redesign already has; and the open polls named there once polls exist. No separate card.
2. Someone reopens the app and is still in the same room. Welcomed again? I would say no: only when the room is a different one, or they left it and came back.

**9. What needs the owner's word.** The conflict between two teammates' specs over one moment: Vrishin's standing, updating line (built) and Ethan's one-off card. I would keep the line as built, put the age into the redesign's arrival moment, and tell Vrishin nothing changes for him. That makes this a minor change to an existing feature, which lands without the owner once the redesign carries it.

**10. Verdict.** Already built as far as its cut line goes. For the rest the owner decides first: one conflict. Then 2 answers from the author, and rule 3 waits on spec 1.

---

## Spec 12: Reaction race

**1. Format.** It follows version 2. What does not do its job:

- **A race can never end.** Rule 5 gives a winner only when someone taps after go. No result is stated when nobody taps, when every player is out before go, or when the room itself ends. Rule 7 then stops that room from ever having another race. A setting is missing: how long a race waits for a tap.
- **The rule that decides every race is in a case.** Case 6, "the tap the server receives first wins", belongs under Rules. That the starter is a player is only implied, by cases 1 and 3.
- **"Is told" does not say who.** Every member, or only the players? Is a player told they are out? Is anyone told a race was cancelled (rule 2)?
- **Nothing limits how often races start.** Rule 7 stops two at once, not one after another. Each tells the whole room "that a race is open, who joined": 80 names in a room of 200.
- **The cut line breaks its own "Must not happen".** Rules 1, 2, 3 and 5 leave out rule 7, and "Two races at once in one room" must not happen. Without rule 4 the game is who presses most, not who reacts.
- **The room changing** is covered for one player leaving (rule 6) and not for a merge, a split or the room ending, which the brief asks of any game.

**2. Already built, or decided otherwise.** Not built. `docs/DECISIONS.md` (2026-11-14) has "player-against-player minigames in the chat, which a person might practise while they have no room" as "Planned for later, not decided in detail", and of gamifying, "Nothing of it is decided or built." So it matches a direction and no decision. The owner's thought has a person with no room practising; case 5 lets them do nothing.

**3. Limits.** Rules 1 to 7 need nothing from the "cannot do today" list, change no room and tell no distance. Rule 8 needs accounts and permanent storage. Missing from "Must not happen": a phone learning when go will come before it comes.

**4. The people it is for.** Without points the risk is low: a member can keep a large room in a race for as long as they like.

With rule 8 it is a points tap. The prize has no stake, and nothing limits how often a race runs. Two phones can run one about every 20 seconds and take 50 points each time, which is about 9,000 an hour against the 200 a day spec 14 gives. Those points then pay for shouts, stakes and private threads, and feed the boards. A modified app can answer go at once and win every race.

Inferred, not run: "first" is the order taps reach the server. Go reaches phones at different moments, and the transport falls back to slower requests on networks that block the usual one (`docs/DECISIONS.md`, why socket.io). On a venue's network the winner will often be the best connection.

What would make it safe: no prize, or one paid out of the players' own stakes; a wait between races.

**6. What it touches and how big.** Normal. Its own protocol file, handler and a panel on the chat screen, and two things that do not exist:

- the way to read rooms and hear a member leave, described above;
- a one-off timer. Confirmed: the server's scheduler only runs a task every so many milliseconds (`apps/server/src/clock.ts`), and `docs/zones/server.md` forbids a timer set any other way. The end of `join_window` and the go signal need one. Inferred: polls' `poll_length`, a shout's life and blackjack's turn limit need the same.

State: one race per room, in memory, for about 20 seconds. No new dependency. Three settings without points. The random wait can come from the random source a feature is already handed (confirmed in `apps/server/src/feature.ts`).

The feature is timing over a network and nothing else. Nothing has run on a phone yet (`CLAUDE.md`), so tests and the web build will show that its rules hold and not whether it is fair or fun.

**7. Where it meets the others.**

- 14 (points): rule 8, above.
- 18 and 19 (badges, leaderboards): both count "games won". Neither says whether a race is a game. If it is, the same tap fills them.
- 16 and 20 (two-player games, blackjack): the same shape, a game that lives in a room with joiners, timers and leavers. One room could hold a race, a table and several games at once, and no spec says whether that is meant.
- 11 (reporting): a muted member cannot send messages, shouts or polls. Starting a race is not on that list.
- 1 (polls): the same lifecycle, made by a member, ended by time, limited per room.

**8. Questions for the author.**

1. What ends a race with no winner? I would add a setting, `tap_window`, 5 seconds (guess): if nobody has tapped by then, or no player is left, or the room ends, the race ends and the room is told nobody won. One player left before go stays in and wins by tapping.
2. Who is told what? I would tell every member that a race is open, how many have joined and who won; tell only the players the go signal; and tell a player when they are out.
3. Should there be a wait before a room can have another race? I would add a setting, 60 seconds for the room (guess).

I would also read the cut line as rules 1, 2, 3, 5 and 7, and say so to the author.

**9. What needs the owner's word.**

- Whether a minigame goes in now, when minigames are "planned for later". I would say yes to this one without points, as the cheapest trial of a game in a room, and after the app has run on phones.
- Rule 8. I would not build it as written, whatever is decided about points: a free prize with no limit undoes every price the other specs set.

**10. Verdict.** Ready once the author answers 3 questions. Rule 8 waits on specs 13 and 14 and on the owner.

---

## The group as a whole

**An order to build them in.**

1. **Welcome card: build nothing as a feature.** Hand the age to the redesign's arrival moment and rule 3 to whoever builds polls.
2. **Message tags, with the place tags,** once the owner has answered on the list. It needs nothing that is missing.
3. **The piece the rest wait on:** a way for a feature to read rooms and hear who joined and left, and a one-off timer. Inferred from reading; how it is built is the lead's.
4. **Reaction race, without points.**
5. **Shout, last:** it waits on the owner's two answers, and it adds a rule about distance to `packages/shared`.

**What could be built at the same time.**

- Tags and Reaction race share no server or protocol file: tags change `packages/shared/src/protocol/messages.ts`, the message handling in `apps/server/src/handlers/rooms.ts` and the app's message log; the race has its own protocol and handler files. They do share `apps/mobile/src/screens/ChatScreen.tsx` and `apps/mobile/src/wording.ts`. So they can run together only if each puts its part of the screen in a file of its own and the screen takes one line from each.
- Tags cannot be built beside spec 8's marked answers, or beside a Shout built as a kind of message: all three change the same two messages.
- Reaction race and Shout both wait on step 3 and cannot start before it lands. After it they share no server file except the config module, where each adds its settings, and the same screen and wording.
- None of the four needs a hub file as I read them: no dependency, no token is required for a plain build.
