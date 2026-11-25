# Brief: the scaffold for the three directions

You are a builder. Three designers will each draw one visual direction of a phone chat app's one page, and the app's owner will compare their pictures and pick. You build what makes those pictures fair to compare: one set of made-up scenes, one function that turns a scene into what a page may show, and the frames and pages the pictures are taken from. You design nothing: no colour, no type, no layout of the app's page.

## Where you work, and what you may touch

- You write only under `docs/plans/ui/phase3/mockups/`. Create it. It is not a git repository.
- You may read the app's repository, `C:\Users\leofo\IdeaProjects\proximity-chat` (branch `main`), and change nothing in it: no file, no install, no test run, no process. A server, an app and a sandbox run from it; leave them alone.
- Start no agents and no page server. The pages you build open straight from disk (`file:///C:/Users/leofo/plans/…`), so they are plain HTML, CSS and classic scripts: no modules, no build step, no package, no network request of any kind.
- An escape such as a backslash-u code typed into the Write or Edit tool can land in the file as the character itself. Read back the bytes of any file you write one into.

## Why plain web pages, and the limit that follows

The real app is built with React Native. A first design of the scaffold inside the app was checked and would have taken an afternoon before a designer could start. The lead's call (2026-11-14): the directions are drawn as plain web pages, quickly, and the direction the owner picks is then built for real in the app. So a picture must never show what the app's toolkit cannot draw. You write that limit down for the designers (see "The rules page") and build the frames within it yourself.

## What the app does

Read these in the repository, in this order: `docs/TEAM-BRIEF.md`; the specs `docs/specs/002-core-loop.md`, `003-room-welcome.md` and `004-room-names.md` (each has "What is built" or rules, and "Accepted for now"); `docs/zones/rooms.md`; the protocol in `packages/shared/src/protocol/` (`rooms.ts`, `messages.ts`, `nicknames.ts`, `reach.ts`, `position.ts`, `connection.ts`); and in `apps/mobile/src/`: `wording.ts` (every sentence a person is shown), `lib/messageLog.ts`, `lib/memberList.ts`, `lib/sendChoice.ts`, `lib/nicknameChoice.ts`, `lib/positionKeeper.ts`, `lib/socketClient.ts` (the connection's states), `lib/format.ts`. You may read `apps/mobile/src/screens/ChatScreen.tsx` to learn which facts the page is given and which sentence goes with which state, and for nothing else: **nothing about how today's screen looks or is arranged goes into anything you write**, because the designers must not be led by it.

If `docs/plans/ui/phase1/inventory.md` exists when you start, read it too: it is the list of everything a person can do and is told, written for the designers.

## What to build

### 1. `shared/scenes.js`: the scenes

One classic script that sets `window.SCENES`, an ordered list of scenes, each plain data with a `name`, a one-line `about` in plain words, and:

- `nowMs`: the scene's fixed present. Every time in a scene is written out as a number. Nothing in the scaffold reads the real clock.
- `connection`: `connected`, `reconnecting`, `offline`, `replaced` or `stopped`.
- `report`: how the position report went, with the app's own kinds (`starting`, `reported`, `permissionRefused`, `unavailable`, `notDelivered`, `stopped`).
- `roomState`: `null` before any is known, or a room state exactly as the server sends it: `reason`, `you`, `room` (`id`, `beganAtMs`, `members` with `memberKey`, `nickname`, `isLive`) or `null`, `arrived`, `left`, `roomsEndedInto`, `reachM`.
- `seenNicknames`: the names the app has seen for member keys in this room, so that someone who left can still be named.
- `lines`: the room's messages in order, each as the app's message log holds it: delivered (with the server's fields and whether it is the reader's own), or the reader's own while pending, sent, refused (with its code) or not delivered.
- `anotherName`: whether the control may be pressed, whether a request is on its way, and the last outcome that would be shown (none, `NO_MORE`, not delivered).
- `draft`: what is typed in the composer. `isKeyboardOpen`.
- `notHeldToday`: facts a design might want that the app does not hold today, each with one line on what it would take (for example: a time on the reader's own unsent line; arrivals and departures kept as lasting lines; which room merged in; how many messages arrived below while reading older ones). A designer may draw one of these only by naming it.

Every scene must be one the real app can reach: the same rules the code keeps (a message is the reader's own if and only if its member key is the reader's; `arrived`, `left` and `roomsEndedInto` are empty unless the reason is `members`; `reachM` is null with no room or one member, and otherwise a whole multiple of 50 between 50 and 1000; ids and member keys in the server's patterns; names of at most 40 characters, two words from lists like the server's in `apps/server/src/rooms/nicknameWords.ts`, with a number added as the server writes it). Write those rules as a check, `shared/check-scenes.js`, that the sheet page runs on load and that prints every broken rule at the top of the page in red; a scene that breaks one is a failure of yours, not a picture.

The scenes, in this order:

1. `finding-position`: just opened; the app is looking for its position.
2. `permission-refused`: the person refused the location permission.
3. `no-position`: the phone could not find its position; the app keeps trying.
4. `finding-room`: the position was reported; no room state has come yet.
5. `no-room`: told there is no room; nobody is near.
6. `quiet-two`: a room of 2, nothing said yet.
7. `busy-twelve`: a room of 12 with a real-looking conversation of about 25 messages among six of them: the reader's own messages; three consecutive messages from one member; a message of about 400 characters; a short one-word one; one with a web address in it; one member away; and at the end the reader's own message still on its way.
8. `busy-twelve-failed`: the same room where the reader's last two messages are one the server refused as too long and one not delivered.
9. `two-hundred`: a room of 200 at the size cap ("1 km or more"), with a fast conversation among many members.
10. `people-changed`: the busy room just after two people arrived and one left.
11. `merged-in`: the busy room just after another room merged into it, bringing five people.
12. `moved`: the reader has just been moved to another room: a new room, a new name for the reader, no messages yet.
13. `left-alone`: the reader is the only member of their room.
14. `no-room-again`: the reader was in a room and is now told they have none.
15. `name-changed`: the busy room just after the reader took another name; their earlier messages carry the new one.
16. `name-no-more`: the reader asked for another name once too often.
17. `name-asking`: a request for another name is on its way.
18. `long-names`: a room of 4 whose names include one of 40 characters and one with a number.
19. `reconnecting`: the connection dropped and is returning; the room is still known.
20. `offline`: the server cannot be reached.
21. `replaced`: the app was opened somewhere else with the same identity; nothing can be sent from here.
22. `report-unanswered`: the server did not answer the last position report.
23. `keyboard-open`: the busy room with the keyboard open and half a message typed.

Leave out of the scenes: the developer's made-up-position bar and the debug screen. They are a developer's tools, and the designers treat them apart.

### 2. `shared/model.js`: what a page may show

One function, `window.pageModel(scene)`, that turns a scene into the facts a page shows, deciding everything the app's own code decides, so that no designer re-derives a rule and gets it wrong. Port the app's pure rules faithfully and name, in a comment on each, the file it comes from:

- the members in the server's order, each with whether they are the reader and whether to show them as away (the reader is never shown as away);
- the reader's own name;
- each message with its sender's name as it is now (`senderNickname` and the seen names), whether it is the reader's own, its time already formatted, and for the reader's own unsent lines their state and the sentence that goes with it;
- whether a message may be sent and whether Send may be pressed;
- whether "another name" may be pressed, and the sentence for its last outcome with whether it is a warning or a refusal;
- every sentence the app would show for this state (the connection, the position report, the room line with its count and size, no room), **word for word from `wording.ts`**, each under a key that says what it is. All three directions use these same words; wording is not what is being compared.
- `notHeldToday`, passed through.

One time formatter, with a fixed locale and time zone written into it, used for every time.

### 3. `shared/frame.js`, `shared/frame.css`, `sheet.html`, `one.html`: the frames

- A **frame** is a phone's screen, 412 by 915 CSS pixels, drawn on the page with a plain status strip at the top (the scene's time, no icons that belong to one platform) and made-up insets handed to the direction as numbers: 40 at the top, 24 at the bottom. With the keyboard open the page's height shrinks by 300 and a plain grey block marked "keyboard" fills the space below, as a real phone does: it never covers the composer.
- A **direction** is a folder beside `shared/`, named `a`, `b` or `c`, holding `direction.js`, which registers `window.DIRECTIONS.a = { name, render(model, env) }`, and `direction.css`. `render` returns one DOM element for the whole page inside the frame; `env` holds the appearance (`light` or `dark`), the frame's width and height, the insets, and the keyboard's height. A direction reads nothing else: not the clock, not the window's size, not the browser's light or dark setting, not the scene's name, not the network. Each direction's CSS is scoped under its own class so that two directions on one page cannot touch each other.
- Create the three folders, each with a placeholder direction that draws the model as an unstyled list of its facts, so that every page works before a designer has drawn anything and a designer can see every fact there is.
- `sheet.html?d=a&appearance=dark` draws every scene of one direction in one appearance, three frames to a row, each with a caption under it. `one.html?d=a&scene=busy-twelve&appearance=light` draws one frame alone. The page scrolls as an ordinary document, so a full-page screenshot holds everything.
- Above the frames, as text, and as attributes on the root element: the direction, the appearance, the number of scenes, and a short hash of `scenes.js`'s data, so that a picture says what it is and two directions' pictures can be shown to come from the same data. `data-ready` is set when every frame has drawn and `data-error` lists the scenes that threw. One scene that throws is caught and drawn as a plain red box with the error in its frame; it never blanks the sheet. An address naming a direction, a scene or an appearance that does not exist draws a plain sentence saying which, never an empty page.
- Nothing moves: no animation, no blinking caret, no spinner that turns.

### 4. `RULES.md`: the rules page for the designers

Plain words, one page:

- What a direction is handed and what it may not read (above).
- **What the app's toolkit can draw**, so that no picture promises what cannot be built. Read the installed React Native's own style types for this (`node_modules/react-native/Libraries/StyleSheet/StyleSheetTypes.d.ts` in the repository) and write the list from them, not from memory: flexbox rows and columns, wrapping, absolute positioning inside a parent; solid fills, borders, corner radii, opacity; text size, weight, line height, letter spacing, alignment, truncation with an ellipsis after a number of lines; a scrolling list; a multi-line text field; a pressable with a pressed look. Say plainly what is out: CSS grid, gradients, blur and backdrop effects, anything that shows only on hover, shadows beyond what those types hold, pseudo-elements carrying content, and any image or icon file (no icon or image library is installed: shapes drawn from views and text are in; a designer who wants an icon set names it as a request). One typeface per direction besides the system's is allowed if it is free to embed and has a file the app could load; the designer names it and embeds the font file locally in their folder, since no page may reach the network.
- Sizes are in the app's density-independent pixels, one to one with CSS pixels here.
- The smallest touch target, the contrast ratios and the other numbers come from the design brief, which the lead hands to the designers; do not restate them.
- How to see a direction: the two addresses. How a picture is proven to be what it claims: the caption and the data hash.
- Everything in `notHeldToday`, and that drawing one of them must be said.

### 5. `README.md`

For the lead: what is where, how to open each page, what each check proves and does not, and anything you could not do.

## Verify, and say what you saw

Open `sheet.html` for each placeholder direction in both appearances in a browser (the Chromaphore browser tool, headless, from `file:///`), read `data-ready`, `data-error` and the scene count from the page by script, confirm the scenes check printed nothing, and take one full-page screenshot of a sheet and one of `one.html` into `docs/plans/ui/phase3/mockups/proof/`. Look at both pictures. Plant one broken scene and one direction that throws, see each caught as described, and take them out again.

## Report

Short: the files written; the scenes, and any you changed or could not make reachable, with the reason; every rule the model ports and its source file; what you saw in the browser, with the two pictures' paths; the planted faults and what caught them; the data hash; anything in this brief that is wrong, with the evidence.
