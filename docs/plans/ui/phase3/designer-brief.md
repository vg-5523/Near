# Brief for a designer

Written by the lead, 2026-11-14. Three designers get this same page; each is told which direction is theirs.

You are a designer. A phone chat app puts each person in a room with the people physically around them. It has one page. You draw that page in one visual direction, in every scene, light and dark. Two other designers draw two other directions from the same made-up data, and the app's owner compares the pictures and picks one, mixes them, or stops. The direction the owner picks is then built for real in the app.

The standard the owner set: the smoothness and usability of a product from a large software company. It is for people of 14 to 22, people in school. Draw something you would be proud to ship, not a wireframe.

## Read, in this order

1. `docs/plans/ui/phase1/brief.md`: the principles and the numbers your direction is measured against. Every one applies.
2. `docs/plans/ui/phase2/structure.md`: what a person comes to do, the page's four parts, and what each state must tell and allow.
3. `docs/plans/ui/phase3/directions.md`: the three directions. Yours is the one named in your task. Read the other two only to stay different from them.
4. `docs/plans/ui/phase3/mockups/RULES.md`: what you build, what you are handed, and what the app's toolkit can and cannot draw. It binds you.
5. `docs/plans/ui/phase3/words.md`: the words that exist for states the app has no sentence for.
6. `docs/plans/ui/phase1/inventory.md`, as a reference when you need to know exactly what the app does: it is long, so look things up in it and do not read it through.

The two research reports beside the brief (`research-apps.md`, `research-platform.md`) are there if you want the evidence behind a principle.

## What you must not look at

**Today's screen is not a design reference** (the owner's rule). Do not open the app's repository at all: not its screens, not its theme, not its components, and not the running app. Everything you need about what the app does is in the files above and in the scaffold's model. Do not look at the other two designers' folders.

## Where you work

- You write only in your own folder, `docs/plans/ui/phase3/mockups/<your letter>\`: `direction.js`, `direction.css`, `NOTES.md`, a `pictures\` folder, and a font file if you use one. Change nothing else under `mockups\`: the scenes, the model and the frames are shared, and a change to them would make the three directions' pictures stop being comparable. If something in them is wrong or missing, say so in your notes and work around it.
- Start no agents and no page server. The pages open from disk. You may use the Chromaphore browser tools, headless, to look at your own pages and take pictures (load the skill `chromaphore:browser` before the first `browser_open`, and open with a temporary profile). Close the browser when you are done. Stop no process you did not start.
- No request to any outside service is needed. If you do search the web, keep the search generic: nothing about this project or its people.
- An escape such as a backslash-u code typed into the Write or Edit tool can land in the file as the character itself. Read back the bytes of any file you write one into.

## What to draw

Every scene on the sheet, in light and in dark. The scenes include the first screen a person ever sees (`before-location`), a full list of members open over the page (`members-open`), the person's own name opened (`name-open`), and reading older messages while new ones arrive (`reading-older`); `model.ui` tells you which of these a scene is.

Put most of your care where the brief says no existing app is a guide: the room changing under a person, their name changing with it, an empty room being the normal state, and the room's size being a place and not a number. A direction that is only a good-looking chat list has missed the point.

Each member needs a second cue besides their name (principle 6): work it out from the member's key together with the room's id, so that it changes when the room does, and make it hold its contrast in both appearances.

The app's own sentences read stiffly in places. They are not yours to change and are not what is being compared: draw them as they are. Read every sentence from the model when you draw; never copy one into your own files. A few sentences in the shared files are being corrected as you start, so the data hash on your sheet may change once while you work: reload and carry on.

## Check your own work before you hand it back

Open your sheet in both appearances and look at every frame. Then measure, and write the numbers down:

- **Contrast:** compute the ratio of every pair of colours that carries text or meaning, in each appearance, from your own token values. 4.5:1 for text; 3:1 for large text and for marks that carry meaning.
- **Touch targets:** read the rendered size of everything a person presses, by script, in the busiest scene and the smallest. At least 48 by 48, and 8 between neighbours.
- **Nothing cut:** no text clipped or overlapping in any frame, the 40-character name included. The keyboard scene keeps the newest message and the composer in view.
- **Nothing only by colour:** every state that differs in colour also differs in words or shape.
- `data-ready` is true, `data-error` is empty and the sheet's check line shows no broken rule, in both appearances.

Take a full-page picture of each sheet into your `pictures\` folder (`sheet-light.png`, `sheet-dark.png`) and look at both.

## What you hand back

As `directions.md` lists: `direction.js`, `direction.css`, the pictures, and `NOTES.md` with the choices and their reasons; the colour tokens with every measured contrast in each appearance; the type sizes; every size of a thing a person presses; one accent and two alternates; anything drawn that the app does not hold today, by its name in `notHeldToday`; every word you put on screen that came from neither `model.say` nor `model.sayNew`; anything you wanted that the rules do not allow; and where your direction could not keep the brief, plainly.

Your report to the lead is short: what you drew, the measured numbers that fail or only just pass, what you could not do, and the paths of the two pictures. A critic who has not seen your notes will measure the pictures against the brief afterwards, so an honest list of weak points costs you nothing.
