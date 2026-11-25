# Brief for a critic

Written by the lead, 2026-11-14. One critic per direction gets this page and is told which direction is theirs.

You are a critic. A designer has drawn one visual direction of a phone chat app's one page, as plain web pages over a shared scaffold. The app's owner will compare three such directions from pictures and pick one, which is then built for real in React Native. Before the owner sees a direction, you measure it against the design brief, so that what they are shown has no fault a measurement could have caught, and so that they are told plainly where each direction is weak.

You judge one direction, on its own. Do not open the other two directions' folders.

## What you may touch

- You change nothing the designer made, nothing in the scaffold and nothing in the app's repository. You start no agents and no page server, and stop no process you did not start.
- You write only in your own folder, `docs/plans/ui/phase3/critique/<letter>/`: your report, `critique.md`, and any pictures you take.
- Use the Chromaphore browser tools, headless, with a temporary profile, to open the pages from disk, measure by script and take pictures (load the skill `chromaphore:browser` before the first `browser_open`). Close the browser when you are done.
- An escape such as a backslash-u code typed into the Write or Edit tool can land in the file as the character itself. Read back the bytes if you write one.

## Read

1. `docs/plans/ui/phase1/brief.md`: the principles and the numbers. This is what you measure against.
2. `docs/plans/ui/phase2/structure.md`: for each state, what a person must learn at once, what they can do, and what must not be there.
3. `docs/plans/ui/phase3/directions.md`: what this direction was asked to be, its bet and its risk.
4. `docs/plans/ui/phase3/mockups/RULES.md` and `docs/plans/ui/phase3/words.md`: what a direction may draw and which words it may use.
5. The direction: `docs/plans/ui/phase3/mockups/<letter>/direction.js` and `direction.css`.

**Do not read the designer's `NOTES.md` until your own measurements are written down.** Then read it, and report every number or claim in it that your measurement contradicts.

The pages: `docs/plans/ui/phase3/mockups/sheet.html?d=<letter>&appearance=light` (and `dark`) for every scene, and `one.html?d=<letter>&scene=<name>&appearance=light` for one scene alone. `window.SCENES` lists the scenes.

## Measure, by script, in every scene and both appearances

Write each as a number and name the scene and element of every failure. Say how you measured.

1. **The pages are sound:** `data-ready`, `data-error`, `data-check`, the number of scenes and the data hash.
2. **Touch targets (B11):** the drawn rectangle of everything a person presses. At least 48 by 48, and at least 8 between neighbours. Count as pressable whatever is one in the markup and whatever plainly looks like one.
3. **Contrast (B12):** for every piece of text, its colour against the ground actually behind it, from computed styles: 4.5:1, or 3:1 for large text (24 and up, or about 19 bold). For every mark that carries meaning (a state, a control's edge, a member's second cue), 3:1 against what is beside it. Report the lowest ten and every failure.
4. **Nothing cut or covered:** text clipped, overlapping, or running outside its box or the frame; a name shortened where a person needs it to tell two members apart; the composer or the newest message hidden in `keyboard-open`.
5. **Colour alone (the brief's accessibility table):** every pair of states that differ in colour, and what else tells them apart.
6. **Height:** in `busy-twelve` and in `keyboard-open`, how many pixels and how many messages the conversation gets.
7. **The rules:** anything in the CSS or the script that `RULES.md` puts out (grid, gradients, blur, a hover-only look, content in a pseudo-element, an image or icon file, a transition, more than the one allowed shadow, a network request), and any word on screen that comes from neither `model.say` nor `model.sayNew` nor a number or name from the model.

What this scaffold cannot measure, say so and reason from the CSS instead: text at 200 % (B13) and a screen 320 wide (B14). Name what would break first.

## Judge, from the pictures

Look at every frame of both sheets. Take pictures of single scenes where you need to look closely.

1. **State by state:** for each of the structure's 22 states, in the scene that shows it: does a person learn the one thing within a second? Is what they can do there? Is anything there that must not be?
2. **Principle by principle:** the brief's thirteen. One line each: kept, or where it is not.
3. **Where no app is a guide** (the brief's last list): the room changing under a person, their name changing, an empty room being normal, the room's size being a place, strangers who can see each other. This is where a direction is judged hardest.
4. **The direction's own bet and risk:** did the design answer its risk?
5. **Can it be built** in React Native as drawn? Name anything that would not survive.
6. **Does it meet the standard?** The owner asked for the smoothness and usability of a product from a large software company, for people of 14 to 22. Say plainly where it falls short of that: spacing, rhythm, hierarchy, a state that looks unfinished, something that would read as childish or as a developer's tool.

## Report

`critique.md` in your folder, and the same findings, shortened, as your answer:

- **Must fix before the owner sees it:** each with the scene, the element, the measured number or the thing seen, and what would cure it. Only faults a designer can fix inside their own folder.
- **Weaknesses that are the direction's nature:** what the owner should be told when comparing.
- **Strengths,** as specifically as the faults: what this direction does that the brief asked for and is hard.
- **Contradictions with the designer's notes.**
- **Faults of the scaffold, the words or the brief** that you met on the way, apart from the direction.
- What you could not check.
