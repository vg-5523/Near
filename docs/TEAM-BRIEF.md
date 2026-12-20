# Team brief: what we are building, and where your feature fits

For teammates. Read this before you choose a feature, and paste it into your LLM together with `SPEC-FORMAT.md` when you write your spec. Written 2026-11-13. The owner (who started the project and is refining the core) updates it as the core changes. Brought up to date 2026-11-14 by the lead, at the owner's request, after the core was built and the first specs came in: who the app is for, what is built, what is being built, and what a feature may not do.

**Written during the hackathon, which ended on 2026-11-15.** The one day is over, and the list of what is built, below, was last brought up to date that day by the lead (2026-11-23, for the handoff); `docs/HANDOFF.md` has what is built since and what is built but not landed.

**We have one day. Wasted time is the main risk.** A feature that does not fit, or that two people design in opposite directions, costs hours nobody gets back. This page exists to prevent that.

## The idea

A chat app with no friends list and no channels. You open it and you are in a room with the people physically around you. Go somewhere else and you are with whoever is there.

It is for people of 14 to 22, people in school (the owner, 2026-11-14). Nothing in it should put them off.

That is the whole product. The app stays light, and every feature should make that one idea better or clearer. A feature that adds a second idea does not belong, however good it is.

## How rooms work

Decided by the owner, except the distances other than the 1 km width, which are starting guesses that will be tuned.

- **Who counts.** You are present if you had the app open in the last 30 minutes, at the last position your phone reported. Nothing happens while the app is closed.
- **Gatherings become rooms.** People within about 50 m of each other chain together, and any chain of 2 or more is a room. A crowd of 200 is one room. There is no maximum number of people, but a room is never wider than 1 km.
- **Lone people look further.** Someone with nobody that close searches outward in steps, up to about 1 km, and joins only a room whose people are all within 900 m of them. They join the nearest existing room, or pair up with another lone person within 900 m.
- **Nobody within reach.** They have no room for now.
- **Nobody chooses a room,** and nobody is invited to one. For now a room follows the majority of its people: a group that walks off together keeps its chat, and whoever splits off gets a new one. When a room parts into two exact halves, one half, drawn at random, keeps it. A room is never wider than 1 km. When its people spread past that, it parts there, and the side with more than half of the people who have the app open keeps it; when the two sides are exact halves there is no draw, and the half farther from the rest of the room is put out (the owner, 2026-11-14 and 2026-11-15). When rooms come together the older room survives, whether or not anyone in it has the app open, and the conversations join: everyone keeps what is on their screen and their name, unless someone in the older room already has that name (the owner, 2026-11-14). A person who walks into another room alone, or without most of their own room, is moved: an empty conversation and a new name. A change of room takes about a minute to happen.
- **Old rooms.** An old room can no longer grow past 1 km by absorbing others. Rooms that meet become one only when everyone of one is within 900 m of everyone of the other; otherwise they go on side by side, each with its own age. So at a gathering wider than that the oldest room is not the gathering's one room, a younger room beside it never takes its age, and the oldest room can be the small one in the corner. This follows from the owner's 1 km limit (2026-11-14).

## What your feature can count on

1. While the app is open, it knows the user's position, roughly.
2. Every user is in exactly one room, or in none.
3. Members of a room can send text messages, and the other members get them live.

These three are built and running. Assume nothing else exists, except what the next section lists.

## Already built, or being built: do not spec these again

Read this list, and try the app, before you write anything. The first spec handed in asked for things the app already did.

Built:

- **Being told you have no room.** The screen says so, and changes by itself: within seconds when you are first placed in a room, and after about a minute when you are moved to another or left without one. With no room you cannot send a message.
- **How many people are in your room,** and each member shown as live or away.
- **Every phone in a room is told who arrived and who left.** When a room joins an older one, its people keep their conversation and are shown "Your room joined an older room."; the people of the older room are shown how many came. A person who is moved any other way is told only that this is their room now.
- **A room knows when it began.** Nothing said before you arrived is shown to you, and nothing is kept when the server restarts.
- **Roughly how big your room is,** from where you stand.
- **Names the app gives:** two words, different from everyone else's in the room, new in every room except through a merge, and you can ask for another one a few times. Nobody types a name.
- **Which member you are:** your own name and your own messages are marked on your screen.
- **Polls.** A member asks the room a question with 2 to 4 answers; everyone in the room can vote and change their vote, and sees the count for each answer, never who voted for what. A poll closes after 5 minutes or when its asker closes it. When rooms merge, a room's polls carry on only if all of its people are in the merged room (Ethan's, landed 2026-11-14).
- **A filter for swear words,** each person's own: listed words in what you read show as asterisks, it starts on, and you can switch it off. It changes only what you see, never what is sent or what anyone else sees (Ethan's, landed 2026-11-14).
- **A limit on how fast you can send:** 10 messages in any 30 seconds; one more is refused as too fast.
- **A position the phone says is very rough is not used:** rougher than 500 m counts as no position, and a phone that allows only approximate location is told to allow precise.
- **A line in the chat when a poll opens,** naming who asked and the question; pressing it opens the polls.
- **Voice notes.** A member records up to 30 seconds, then sends or discards it. It shows as a line in the chat that each person plays with a tap; it never plays by itself. 4 in any 5 minutes, and each can be played for 15 minutes. Only people who had the app open in the room when it was sent have it. A browser plays them and cannot record. On for a team member's own server, off on the public link (Vrishin's, `docs/specs/009-voice-memos.md`).
- **Silencing one person, for yourself.** Press their tile: you stop seeing what they write and say, they are not told, and you can hear them again.
- **How many are about, when you have no room:** fewer than 5, 5 to 19, or 20 or more, in a fixed square of 3 km. Never a distance or a direction.
- **Shout.** One line of up to 140 characters that every room within about 1 km hears, once in 10 minutes. Other rooms are not told who said it. Off on the public link.
- **Pause.** On the page for your name: you leave the room at once and the app tells nobody where you are, until you go on, 2 minutes later at the soonest.
- **A call sign for each room,** such as Kilo 7, the same for everyone in it.
- **Reactions.** Press and hold a message or a voice note and give it any emoji, one for each person. The three most used are shown under it, and holding one shows who gave it. The only place in the app with emoji.
- **Wave.** One press says hello to the room, when you come in or while nobody has written; waves share one line in the chat, with a key to wave back. Once in 5 minutes.
- **How lively a room is,** on the card that says you have come into one: how many messages were sent in the last 10 minutes, never what or by whom.
- **Light up.** A member asks, and everyone who says yes has the same colour on their whole screen for a minute, to find each other. Nobody is lit who has not said yes. A room is asked once in 10 minutes. Off on the public link.
- **Five ready-made polls,** which fill in the question and the answers.
- **The new look, Lineage,** on the room page: the room's age, your name, the members and the polls in a bar at the top, the conversation drawn along one line, and pages of their own for when you have no room.
- **A web version on a public link,** open in a phone's browser: it asks the browser for your position, offers "Try again" when the browser refuses, and gives back the conversation you had seen after a reload.
- **Built, reviewed and not yet landed** (`docs/HANDOFF.md`): reading older messages without being pulled down; a card and quiet lines that tell you your room changed and who arrived or left; a first screen before the location question; a key to the phone's settings; and trying a failed message again.

## What follows from that

Design around these. Most feature ideas that fail, fail on one of them.

- **Rooms are not stable.** People arrive and leave all the time, and a room can merge with another or split as people move. Anything that needs a fixed group (a vote, a game with turns, a shared setting) has to say what happens when the group changes underneath it.
- **A room can be 2 people or 200.** Your feature has to make sense at both ends.
- **Someone may have no room.** Say what your feature does for them, even if the answer is "nothing".
- **Positions are rough.** Indoors a phone is often wrong by tens of metres. Do not design anything that needs to know two people are 3 m apart.
- **Only while the app is open.** No tracking in the background, and nothing can reach a person whose app is closed.
- **Assume nothing is remembered.** There are no accounts, and what the server knows is lost when it restarts. A feature that needs to remember something for longer has to say so, and it costs more.
- **A person's position is private.** Other people are never shown where exactly someone is, unless the owner agrees to it. That rules out more than a map: a distance to one person, even a rounded one, can be used to find them by moving about and watching it change. A feature may say something rough about the room as a whole. It may not say how far away, or which way, any one person is.

## Not decided yet

Do not build on a guess about any of these. If your feature depends on one, say which answer you assumed.

The owner is working on:

- the final rules for what happens when you move or your room changes. The stand-in above holds until then
- any change to how rooms are formed

Open, and any of them could be someone's feature:

- what a person with no room is told besides that they have none, and what they can do while they wait
- whether someone who joins a room sees what was said before they arrived (the server keeps no messages today, so this one costs more)
- what the room shows its members when people arrive or leave, or when the room splits (the phones are already told; nothing is shown). A merge is shown.
- what happens to a room that grows too large to follow
- names a person types for themselves. It needs an answer to how a rude name is stopped, and "an automatic check" is not an answer until the spec says exactly what decides

## What we cannot do today

These are out for the day:

- push notifications, so the app cannot alert someone who has it closed
- anything while the app is closed
- hardware add-ons beyond the basics, such as Bluetooth or NFC
- profiles, and anything stored permanently that an account does not need. Accounts themselves are no longer ruled out (the owner, 2026-11-14, because the team wants points), but none is built yet: a feature that needs an account says so in "Depends on" and waits for the accounts spec
- anything that needs an AI or another outside service to decide or write something: a summary, a smart moderator, a translation. It costs money, it needs a key, and it sends members' words off our server
- a live call, voice or video, between phones: it needs a library that Expo Go does not contain, and a build of our own that an iPhone cannot install without a paid Apple membership (the lead's reading, 2026-11-14)

If your idea needs one of these, tell the owner before you write it up.

If your idea seems to need technology we do not have, do not choose the technology, and do not judge the idea's size from one. Say what the feature must do and ask whether that can be done today. The usual way of building something is often the costly one here, and a cheaper way only shows once the question starts from what a person does. (The lead, 2026-11-14, after a voice idea was sized from a media server it may not need.)

## Choosing a feature: four questions

0. **Is it already there?** Read "Already built, or being built" above, and try the app.
1. **Does it only make sense because your room is the people around you?** If it would work the same in any chat app, skip it.
2. **Can you say it in one sentence, and show it in 30 seconds with two or three phones?**
3. **Can it be built without another feature being built first?**

To calibrate, not to pick from:

| Fits | Does not fit |
|---|---|
| What you see while nobody is near you | Direct messages |
| What the room shows when a split takes half of it away | Friends lists and profiles |
| Knowing roughly how wide your room is | GIFs, themes |
| What a newcomer learns about the room they landed in | Read receipts and typing indicators |

The right-hand column is fine in a chat app. It is just not this app's idea, and we have one day.

## How it goes

1. **Pick a feature and send the owner one sentence** before writing anything. This stops two people designing the same thing, or opposite things.
2. **Write the spec with your own LLM,** following `SPEC-FORMAT.md`. Function only: what the app does, never how it looks. Looks come in a later round.
3. **Hand the spec to the owner.** An agent builds it. Expect one batch of questions about what the feature should do, never about code.
4. **Try it** when you are told it is ready, and say whether it is right: on your own phone once phones are working, and until then in a browser on the build machine's network. Nothing goes in until you have.

Small is good. A feature that takes more than a few hours to build will not make it.

## Get your phone ready now

- Install **Expo Go** from the App Store or Google Play. It is the app our app runs inside.
- On an iPhone, sign in inside Expo Go to the team's shared Expo account. The owner has the details. Without this an iPhone shows an error and nothing else.
- You can only try a build while your phone is on the same network as the machine that builds it. The owner will say where that is.
