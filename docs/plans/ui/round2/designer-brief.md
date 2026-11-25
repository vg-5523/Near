# Round 2: brief for a designer

Written by the lead, 2026-11-14. Three designers get this same page; each is told which direction is theirs.

You are a designer. A phone chat app puts each person in a room with the people physically around them. It has one page. A first round drew that page in three competent, conventional directions, and the app's owner asked for something else. You draw the page again, in every scene, light and dark, with a look that is this app's own. Two other designers do the same from other starting points, and the owner compares the three.

## What the owner said (2026-11-14)

Read these as the brief above all others. They are the owner's words.

- "I like using Discord, instagram, snapchat, youtube, spotify etc, but I don't want to just copy existing designs. This design should be refreshingly new but still usable."
- "A few hard rules: absolutely no emojis in the UI (users can still send them though). Avoid using designs that are considered common with vibecoded apps."
- "The UI of my own javafx app nodriver is really growing on me (the redesign, not the main branch). There's a lot of fun little quirks like abstract icons for conversations and full credit card displays in profiles. Don't copy that but be creative in a similar way. Don't be afraid to mess up."
- On a name and a logo: the app may be called Blip; nothing is settled. "Don't design a logo yet… The rest of the app can be designed without it and we'll base the logo on the styles in the app." So no name and no logo on the page, and what you invent should be strong enough that a logo could later be made from it.
- "Old rooms will be something of value." When rooms merge, the older one survives. A room's age matters now, and a leaderboard of the oldest rooms may come.
- For a person with no room: an honest line for now; and "I think it'd be cool if it told the user where the nearest group was." Not built yet. The scenes with no room carry a nearest group for you to give a place to.

It is for people of 14 to 22, people in school.

## What the owner said after seeing round 1 (2026-11-14, later the same day)

- "I prefer stream but just for the transcript. We also would like to see some renders with no color (or very little). I prefer the top bar design in the Bubbles render but it could definitely be a little more compact. You can keep a similar layout."
- On the notice shown when a person is moved to another room while typing: "Render c is best in principle. Very compact and to-the-point. Nice that you can close it too. I still feel like this app looks like AI slop unfortunately. It's probably related to the color scheme and button styles. I'd like to see some seriously different renders from now on. We haven't honed in on a design langauge yet."

**So the layout is settled, and the look is wide open.** You do not see round 1, so here is what those three things were. Keep this layout, and put your direction's idea into it:

- **The transcript ("stream"):** one column. Every message starts at the same left edge with its sender's mark and name; nothing sits on two sides; consecutive messages from one person share one name; a time shows only after a gap; the person's own lines are told apart by a mark on the line, not by side; in a big room it gets denser, with the name set inline before the text.
- **The top bar (from "Bubbles"), made more compact:** the room's facts on one line (how many are here and away, how far it reaches), then the person's own name first, as something pressable that opens their name, then a single control that shows a few members' marks and the count and opens the full list. It took 169 pixels including the 40-pixel status inset. The owner wants less.
- **The notice for a change of room ("render c"):** one compact card just above the composer, lying over the conversation without resizing it: the sentence, the old name struck through beside the new one, and a way to close it.

**Button styles are named as part of the problem.** Round 1 had a pill-shaped message field beside a filled, pill-shaped "Send", pill chips and rounded cards: the shapes every generated app has. Decide what a button, a field and a chip are in your language, on purpose, and make them unmistakably this app's.

**How much colour** each of the three directions uses is fixed in your task, so that the owner can compare one with none, one with very little and one with some. "Seriously different" is the instruction. Usable is still the floor.

## Read, in this order

1. `docs/plans/ui/round2/research-generic-look.md`: what people point at when an app looks AI-made, the trap of leaving one cliché for its opposite, what authored work has in common, the lines not to cross, and a self-test. You are a model, so its "defaults" are your own first instincts. Read it as a description of yourself.
2. `docs/plans/ui/round2/research-nodriver-quirks.md`: what kind of creativity the owner means, from their other app, with their own reactions quoted, and twelve seeds for this app. The principle in one line: every quirk is a fact, drawn, generated from the thing's own data or faithful to the real object the data describes; it has one home at full size; and everything around it is made plainer to pay for it. You may open the five pictures it names in its answer to see the level of craft. Copy nothing from them: not the generated tiles, not the card.
3. `docs/plans/ui/phase1/brief.md`: the principles and the numbers. They all still apply. Where its "calls the lead made" say the system's typeface and a quiet single accent, round 2 lifts both: choose a typeface and a palette for reasons you can say aloud.
4. `docs/plans/ui/phase2/structure.md`: what a person comes to do, and what each state must tell and allow.
5. `docs/plans/ui/phase3/mockups/RULES.md`: what you build, what you are handed, and what the app's toolkit can and cannot draw. It binds you. `docs/plans/ui/phase3/words.md`: the words for states the app has no sentence for.
6. `docs/plans/ui/phase1/inventory.md`: a reference for exactly what the app does. Look things up in it; do not read it through.

## What you must not look at

The app's repository: not its screens, its theme, its components or the running app, even though your working directory is inside it. Round 1's directions and pictures: the folders `a`, `b`, `c` under the mockups, the `pictures` folder and the `critique` folder. The other two designers' folders. What round 1 taught is below; that is all of it you need.

## What round 1 taught

Three critics measured round 1. Keep what worked, and know what all three designers fell into without being asked.

**Worked, and is yours to keep in your own way:**
- Being moved to another room is told where the person is looking, at the composer, with the old name struck beside the new one, and it is still there after the first message arrives.
- The person's own name is always in view, as a sentence, because it changes with the room.
- Nothing that appears while a person reads changes the size of the conversation's box. Notices lie over it or have a fixed place.
- Counts say what they count: here, and away, apart.
- Message states are on the message, in shape and word, with "Try again" on the line.
- Send is quiet and solid when nothing is typed, and looks off only when it cannot send.
- Each state before a room has its own answer to "what is happening, and what can I do": they must not share one picture.

**What all three drew without being asked, and so is the default to leave behind:**
- An indigo accent, the person's own messages filled with it and everyone else's pale grey.
- Concentric rings around a dot, for "place" and for waiting.
- Members as initials or dots in coloured circles.
- A coloured stripe down the edge of a block.
- Facts joined by middle dots.
- A page that, with the words covered, could be any chat app.

**Numbers from round 1, as a floor:** with the keyboard open the conversation kept about 455 of the page's 615 pixels in the best direction; what stays at the top took between 117 and 202 pixels; a busy room showed 10 to 12 messages and a room of 200 between 10 and 22.

## What to draw

Every scene on the sheet, in light and in dark, to the standard of a product from a large software company: finished, not a sketch, in the layout the owner settled (above). Your direction's starting point is in your task; it is a hand of seeds, not a specification. Change it, add to it, drop from it. What must be true at the end:

- **One idea, from what this app is, spent in one place.** The app's own material is what you have: rooms that form by themselves, have an age and a rough size, merge, and end; names the server deals, two words, an adjective and an animal, new in each room; people who are here or away; a person's own standing; messages with states. You should be able to say the idea in one sentence and point to it on the busiest screen.
- **Every invented thing is a fact, drawn.** If it carries no real information from the model, it is decoration: take it out.
- **Everything else is plainer than you would make it by instinct.** No cards around everything, no shadow except the one the rules allow, no gradient, no glow.
- **A palette and a typeface with reasons.** Not indigo or violet; and not the listed opposites taken as an escape (cream with a serif and terracotta, near-black with one acid accent, hairlines with no corners). You may use one typeface besides the system's if it is openly licensed (the SIL Open Font License or similar): fetch its file with a plain request that says nothing of this project, embed it in your CSS as a `data:` URL, and name the face, its licence and where it came from in your notes. The messages themselves are the most-read text on the page: they stay in a face and size made for reading.
- **Each member's mark comes from their `cue` number and, if you like, their name's two words** (`nameParts`). No two alike in a room until your set runs out. No initials in circles.
- **The room's age can be felt,** and an old room looks like it is worth something.
- **A place for the nearest group** on the pages with no room, from `model.nearest` and `sayNew.nearestGroup`, without a map and without showing where anyone is.
- **No emoji** in anything the app itself draws. People's own messages may hold them.
- **Usable first.** Sending, going back, seeing who is here and closing what opened are where anyone would expect them. Novelty is in the look and the idea, not in where things are.

Characters used as marks (arrows, rings) draw in this machine's typeface and will not look the same on a phone: prefer marks built from boxes, borders and turns, which the app can draw exactly.

## Where you work

- You write only in your own folder, `docs/plans/ui/phase3/mockups/<your letter>\`: `direction.js`, `direction.css`, `NOTES.md`, a `pictures\` folder. Change nothing else under `mockups\`. If something shared is wrong or missing, say so in your notes and work around it.
- Start no agents and no page server. The pages open from disk. You may use the Chromaphore browser tools, headless, with a temporary profile, to look at your own pages and take pictures (load the skill `chromaphore:browser` before the first `browser_open`). Close the browser when done. Stop no process you did not start.
- Nothing about this project or its people goes into a request to an outside service.
- An escape such as a backslash-u code typed into the Write or Edit tool can land in the file as the character itself. Read back the bytes of any file you write one into.
- Read every sentence from the model when you draw; never copy one into your own files. Any word of your own on screen is a request, listed in your notes.

## Check your own work before you hand it back

Open your sheet in both appearances and look at every frame. Then:

- **The self-test** in the first research report: put its ten questions to your busiest screen and your emptiest, and write the answers in your notes, honestly. Question 5 matters most.
- **Contrast:** every pair of colours that carries text or meaning, computed, in each appearance: 4.5 to 1 for text; 3 to 1 for large text and for marks that carry meaning.
- **Touch targets:** the drawn size of everything a person presses, read by script: at least 48 by 48, and 8 between neighbours.
- **Nothing cut:** no text clipped or overlapping in any frame, the 40-character name included; the keyboard scenes keep the newest message and the composer in view.
- **Nothing only by colour:** every state that differs in colour also differs in words or shape.
- **Height:** how many pixels and messages the conversation keeps in the busy room, in the room of 200, and with the keyboard open.
- `data-ready` is true, `data-error` is empty and the check line shows no broken rule, in both appearances.

Take a full-page picture of each sheet into your `pictures\` folder (`sheet-light.png`, `sheet-dark.png`) and look at both.

## What you hand back

`direction.js`, `direction.css`, the two pictures, and `NOTES.md` with: the idea in one sentence; each invented thing, the fact it draws and where its one home is; the palette as named tokens with every measured contrast in each appearance, and the reason for it; the typeface and why; how the members' marks are made and how many there are; every size of a thing a person presses; anything drawn that the app does not hold today, by its name in `notHeldToday`; every word of your own on screen; the self-test's answers; and where the direction could not keep the brief, plainly.

Your report to the lead is short: the idea in one sentence, what you invented, the numbers that fail or only just pass, what you could not do, and the paths of the two pictures. A critic who has not seen your notes will measure the pictures afterwards, and the owner has said not to be afraid to mess up: a bold miss is worth more here than a safe average.
