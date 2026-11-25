# Round 2: brief for a critic

Written by the lead, 2026-11-14. One critic per direction gets this page and is told which direction is theirs.

You are a critic. A designer has drawn one visual direction of a phone chat app's one page, in a second round. The first round's three directions were competent and conventional, and the app's owner asked for something else. Before the owner sees a round-2 direction, you measure it and judge it, so that what they are shown has no fault a measurement could have caught, and so that they are told plainly whether it does what they asked for.

**Your method, your limits, what to read and what to measure are in the first round's brief: `docs/plans/ui/phase3/critic-brief.md`. Read it first and do all of it.** This page adds what round 2 changes. You judge one direction, on its own: do not open the other directions' folders, nor round 1's pictures.

## What the owner asked for

Their words, 2026-11-14. Before round 2: "This design should be refreshingly new but still usable." "Absolutely no emojis in the UI (users can still send them though). Avoid using designs that are considered common with vibecoded apps." "There's a lot of fun little quirks [in the owner's other app] like abstract icons for conversations and full credit card displays in profiles. Don't copy that but be creative in a similar way. Don't be afraid to mess up." And: "Old rooms will be something of value."

After seeing round 1: "I prefer stream but just for the transcript. We also would like to see some renders with no color (or very little). I prefer the top bar design in the Bubbles render but it could definitely be a little more compact. You can keep a similar layout." "Render c is best in principle [the notice for a change of room]. Very compact and to-the-point. Nice that you can close it too. I still feel like this app looks like AI slop unfortunately. It's probably related to the color scheme and button styles. I'd like to see some seriously different renders from now on. We haven't honed in on a design langauge yet."

## Read as well

- `docs/plans/ui/round2/designer-brief.md`: what the designer was told, including the layout the owner settled and what round 1 taught.
- `docs/plans/ui/round2/research-generic-look.md`: what people point at when an app looks AI-made, the trap of leaving one cliché for its listed opposite, and a ten-question self-test.
- `docs/plans/ui/round2/research-nodriver-quirks.md`: the kind of creativity the owner means, in one line: every quirk is a fact, drawn, with one home at full size, and everything around it made plainer to pay for it.

Your folder, the only place you may write, is `docs/plans/ui/round2/critique/<letter>/`. The pages take the direction's letter: `sheet.html?d=<letter>&appearance=light`, `one.html?d=<letter>&scene=<name>&appearance=dark`.

## Measure, in addition to the first brief's list

1. **The settled layout.** Is the transcript one column with every message starting at the same edge? Is the top bar the room's facts, the person's own name, and one control for the members, and how many pixels does it take with and without the status inset (round 1's was 169 with it, and the owner asked for less)? Is a change of room told by one compact card above the composer that lies over the conversation without resizing it, and can it be closed?
2. **The colour the task allowed.** The three directions were told to use no hue at all, one colour for one thing, or colour only on members' marks and what is the person's own. Read every colour value in the CSS and the script, convert each to hue and saturation, and say whether the direction kept to its allowance: list every colour that carries a hue and what it is used for.
3. **Whether each invented thing is a fact.** List everything on the page that is not a message, a name or a plain sentence: every mark, gauge, glyph, texture or object. For each: what real value from the model it draws, whether it changes across the scenes as that value changes (check at least three scenes where the value differs), and whether a person could read the value back from it. Anything that never changes, or that draws nothing from the model, is decoration: name it.
4. **Members' marks:** how many distinct ones there are, whether any two members of the room of 12 share one, and whether each still differs from its neighbours with all colour removed.
5. **Buttons, fields and chips:** describe what each is in this direction, in a sentence, and say whether a person would know it can be pressed without being told. Measure the pressed-able look against what is beside it (3 to 1).
6. **The type:** which faces are used and for what; whether the messages are in a face and size made for reading; the smallest text on the page.

## Judge, in addition

1. **The self-test,** all ten questions of the first research report, put to the busiest frame and to the emptiest, answered by you and not copied from the designer. Question 5 matters most: did the direction leave one cliché by taking its listed opposite?
2. **Would the owner call it "seriously different"?** Cover the words in your mind: could this page be any chat app? Say what a stranger would remember about it after ten seconds, in one sentence. If the answer is "nothing", that is the finding.
3. **Is it still usable?** A first-time user, 16 years old, with no instructions: can they send a message, see who is here, find their own name, and close what opened? Name anything they would have to be told.
4. **Does an old room look like it is worth something?** Compare the youngest room and the oldest in the scenes.
5. **Could a logo be made from it?** The owner will base the app's mark on the styles in the app. Say what in this direction such a mark could grow from, or that there is nothing.
6. **Where it tips over:** anything that is novelty for its own sake, hard to read, tiring in a busy room, or that would wear thin on the hundredth viewing.

## Report

As the first brief says, in `critique.md` and as your answer, with these two sections first:

- **The verdict in three lines:** does it do what the owner asked for (seriously different, not generic, usable), what is its one idea in your words, and would you show it.
- **Must fix before the owner sees it,** then the rest as the first brief lists.
