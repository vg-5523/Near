# The scaffold for the directions

The lead's design, 2026-11-14, for phase 3 of the app's redesign: the landing page in two or three visual directions, with made-up data, shown to the owner as pictures.

## The goal

Three designers, working apart, each build one visual direction of the app's one page as a real page of this app's stack. Anyone can then produce pictures of any direction in any state that are fair to compare: drawn from the same made-up data, at a phone's size, in a light and a dark appearance, the same today and tomorrow. No picture needs a server, a position, a permission or real data, and nothing a designer builds can change the app that runs today.

The directions are thrown away after the owner picks: only the picked one's ideas go on to the foundation. So the scaffold and the directions live on a branch that never lands.

## The design

**A scene** is everything the page would show at one moment, as plain data with no functions: the connection's state; how the position report went; the room state as the server sends it (the reader's own member key, the room with its members, their names and whether each is live, who arrived and who left, the room's rough size), or none; the messages of the room in order, each as the app's message log holds it (delivered, with whether it is the reader's own; or the reader's own while pending, sent, refused or not delivered); the state of the "another name" control and its last outcome; what is typed in the composer; and whether the keyboard is open. Its types are the protocol's and the app's own (`RoomState`, the log's entry, the connection state, the report status), imported, so a scene cannot hold something the app could not.

**The scenes** are one module of made-up data, shared by every direction, with a fixed clock: every time in a scene is written out, and nothing reads the real time. They cover: the first open, before permission is asked; permission refused; looking for a position; no position found; no server; connected with no room, waiting; a room of two with nothing said yet; a busy room of twelve with a conversation that has the reader's own messages, other members' consecutive messages, a long message, a message still on its way, one the server refused and one not delivered; a room of two hundred; the same busy room just after two people arrived and one left; just after another room merged in; a member who is away; the reader alone in a room; the reader's name just changed; the last allowed change refused; the connection lost and returning; the app opened somewhere else; and the busy room with the keyboard open and a half-written message. The names in them come from the server's word lists.

**A direction** is a folder of its own under `apps/mobile/src/directions/`, holding one component that takes a scene and an appearance (light or dark) and draws the whole page, and whatever it needs beside it: its own colours, sizes and type in a module of its own, and its own small components. It imports React Native's core components and the shared scene types, and nothing else of the app: no hook, no network, no storage, no component or token of today's app. It decides nothing: a control that would do something takes a function that does nothing.

**The gallery** is two routes of the app, in the web build only:

- one draws one direction in one scene and one appearance, inside a frame the size of a phone's screen (412 by 915), alone on the page;
- one draws a sheet: every scene of one direction in one appearance, each in its own frame with its name under it, three to a row.

Both take the direction, the scene and the appearance from the address. A direction or a scene the address names that does not exist draws a plain error naming it, never a blank frame. With the keyboard open, the frame's lower part is covered by a grey block the size of a phone keyboard, so what stays visible above it can be judged.

**Pictures** are taken from the gallery in a browser: a designer takes them while working, and the lead takes the final set of every direction from one merged branch, so that the pictures the owner compares come from identical data. The branch's dev server is started with the project's own `npm run dev:start`.

**What keeps it honest.** One test renders every direction in every scene and both appearances and fails on one that throws. The scene module's type makes a scene that leaves out a state a type error. A direction that imports anything of the app outside the scene types fails the lint rule that already keeps workspaces apart, extended to this folder.

**Out of it:** fonts beyond the system's (a custom font is a new dependency, ordered through the lead); motion; real input; anything on a phone.
