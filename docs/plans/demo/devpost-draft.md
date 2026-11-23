# Devpost draft, 2026-11-14

Written by the lead for the owner's first submission. The app's name is **Blip** (the owner's, 2026-11-14). Every claim below is true of the repository at `aff105b`. Two things are the owner's to adjust: the first paragraph of "Inspiration", which only the team can say, and whether to keep the two tags marked with a note.

## 1. Tags ("Built with"), 25

1. TypeScript
2. JavaScript
3. React Native
4. Expo
5. Expo Router
6. Expo Go
7. React
8. React Native Web
9. Node.js
10. Socket.IO
11. WebSockets
12. Zod
13. Vitest
14. Vite
15. Metro
16. ESLint
17. Prettier
18. npm workspaces
19. Android
20. iOS (note: the app is built to run inside Expo Go on an iPhone, but has not been run on one yet; drop this tag if the form implies tested)
21. Web
22. Geolocation (expo-location)
23. AsyncStorage
24. Android Emulator (Android Studio)
25. Claude Code (note: most of the code was written and reviewed by AI agents; keep this if the hackathon wants AI tooling listed)

Not used, so not listed: no cloud service, no database (the server keeps its state in memory), no third-party API.

## 2. About the project

## Inspiration

Every chat app starts by asking who you already know: add a friend, join a server, share a number. But a lot of the moments when you most want to talk are with people you don't know yet and are standing right next to: the line for the light show, the lecture hall before the exam, the bus stop when the bus is late.

So we asked what a chat would look like with no friends list and no channels at all. That is Blip: you open it, and you are in a room with the people physically around you. Walk somewhere else, and you are with whoever is there. It is for people of 14 to 22, people in school, and it stays light on purpose: that one idea is the whole product, and every feature has to make it better or clearer.

## What it does

Blip puts you in a chat room with the people physically around you, and nothing else.

- **Rooms form from where people are.** Nobody types a name, picks a room or adds a contact. People within about 50 m of each other chain together, and any chain of two or more is a room. A crowd of 200 is one room.
- **Lone people look further.** Someone with nobody that close searches outward, up to about 1 km, and joins the nearest room or pairs up with another lone person.
- **A made-up name in every room.** The server gives each person a two-word name such as "Mellow Otter", different from everyone else's in the room and new in every room. You can ask for another one a few times.
- **Chat with the room.** You see only what is said while you are there. Nothing is kept on the server.
- **Rooms follow their people.** When a group walks off together it keeps its chat. When two rooms meet, the older room carries on and the conversations join: everyone keeps what is on their screen, with one line marking the moment ("Your room joined an older room.").
- **Polls.** Anyone can ask the room a quick question. Votes are counted and never attributed.
- **A personal word filter.** Each person can hide listed swear words in what they read. It changes only their own screen.
- **A send limit**, so that one person cannot flood a room.
- **Nobody is shown where anyone is.** Blip tells you roughly how far your room reaches, rounded up to 50 m, and nothing about any one person.

## How we built it

Blip is one TypeScript repository in strict mode, with npm workspaces:

- **`packages/shared`**: the wire protocol (every message is a Zod schema), the distance function, and the room calculation. It is pure: no platform, no I/O, no clock, so the same code runs on the server, in tests, and in a browser sandbox of draggable dots.
- **`apps/server`**: a small Node.js server on Socket.IO. It holds who is where, recalculates the rooms every 5 seconds, and routes chat. All state is in memory.
- **`apps/mobile`**: an Expo (React Native) app with Expo Router. It runs inside Expo Go on a phone and as a web build.
- **`apps/sandbox`**: a Vite page that runs the same clustering calculation on dots you drag around.

The distance between two reported positions is the haversine distance:

$$d(a,b) = 2R \arcsin \sqrt{\sin^2\!\frac{\varphi_b-\varphi_a}{2} + \cos\varphi_a \cos\varphi_b \,\sin^2\!\frac{\lambda_b-\lambda_a}{2}}$$

Two people are linked when \\(d(i,j) \le 50\ \text{m}\\), and the rooms are the connected sets of that graph with at least two people. A person counts for 30 minutes after their last report.

Positions are noisy, so rooms must not shuffle every time a reading jumps. A change of room has to hold for about a minute before it happens, and a group \\(G\\) keeps a room \\(R\\) only if it holds most of the room's people with the app open:

$$|G \cap R_{\text{open}}| > \tfrac{1}{2}\,|R_{\text{open}}|$$

When a room parts into two exact halves, one half keeps it. The half is chosen by a hash the server never reveals, so nobody can choose it:

$$k = \arg\min_{u \in R}\; h(\text{seed},\, R,\, u)$$

Blip was built during the hackathon, mostly by AI agents working from feature specs that the team wrote. Each change was built on its own branch, checked by one gate (`npm run check`: types, lint, format, tests, and both bundles), reviewed by a second, stronger model that only reads, and each whole feature landed only after a person on the team approved it. At the last landing the gate ran 1,394 tests.

## Challenges we ran into

- **Rooms that feel stable.** The first version moved people the instant the map changed. Making a room follow the majority of its people, wait a minute before any change, and survive a merge with its conversation intact took several designs, each checked against the code before it was built.
- **Privacy.** A distance to one person, even a rounded one, can be used to find them by walking around and watching it change. So the app never says how far away, or which way, any person is, and the room's size is worked out through coarse squares. We also wrote down what is still not solved: someone with a modified app could work out where a member is from who shares a room, which has to be settled before strangers use it.
- **Android would not give us a position.** On Android emulators the app said it could not find its position although the device had one. We added diagnostics before changing anything, and they showed the cause: asked for a rough position, Android never switched GPS on while its network location was off. The app now asks the sharper way in exactly that case.
- **No Mac.** We built and checked a phone app from Windows machines, so everything runs inside Expo Go and as a web build.
- **Many agents on one machine.** Several builders worked at once, each in its own checkout with its own ports, and a few shared files could be changed by only one branch at a time. We also learned that tests written by the builder often pass with the rule they name broken; the second reviewer caught those before they landed.

## Accomplishments that we're proud of

- The core idea works end to end: open Blip near someone and you are in a room together, with a name, in seconds.
- Two rooms that meet become one, and nobody loses the conversation on their screen.
- A design language of our own for the app, called Lineage, drawn and measured through three rounds.
- An honest record: every decision, who made it and when, and every known gap.

## What we learned

- The hard part of a location app is not finding people; it is deciding when *not* to move them.
- "What does this reveal about where a person is?" has to be asked of every feature, including the ones that look harmless.
- Confirm the cause before fixing: both of our worst bugs today were found by reading a log, not by guessing.
- Writing a feature as a short spec, with its cases and a cut line, is what let a small team and many agents work at the same time.

## What's next

- The new look, Lineage, built into the app.
- Trying it on real phones: so far it has run in the browser and on two Android emulators, and not yet on a real phone or an iPhone.
- Room names, a way to pause being placed, rooms no wider than 1 km, a board of the oldest rooms, voice memos, and reporting.
