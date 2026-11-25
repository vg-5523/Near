# The three directions

Phase 3 of the app's redesign. Written by the lead, 2026-11-14. Three designers each draw one of these, as the whole page in every scene, light and dark, from the same made-up data. The owner compares the pictures and picks one, mixes them, or stops. A mix is a legitimate answer.

The three are meant to disagree. Each takes a different side of the choices the research found to be real ones, and each has a different answer to the moments where no existing app is a guide (the brief's last section): the room changing under a person, their name changing, and an empty room being the normal state.

Every direction keeps the whole brief: the thirteen principles, the budgets that can be judged from a picture (targets of 48 with 8 between, the contrast ratios, text that survives 200 %, 320 wide), and the structure's 22 states. A direction is an answer to "how", never to "whether".

## A. Stream

**The idea.** One column, like a room where many people talk at once. Every message starts at the same edge with its sender's mark and name; nothing sits on two sides. It is the densest of the three and treats a room of twelve and a room of two hundred the same way.

- **The conversation:** flat lines on a quiet ground, consecutive messages from one person under one name, time shown at gaps and not on every line. The person's own lines are told apart by a tint and their name, not by side.
- **The room:** a slim bar that never leaves: the count, the size in words, and a row of the members' marks that opens the full list.
- **Who is who:** a small coloured mark and the name on every group of lines.
- **Changes:** a thin rule across the stream with one plain sentence: the room changed, another room merged in, you were moved and are now this name.
- **Waiting:** the same bar, saying nobody is near; the column below is plainly empty, with one sentence on what ends the wait.
- **Its bet:** rooms will be busy, and a person wants to read as much as possible.
- **Its risk:** it can feel like a feed, and a person's own messages are the least distinct of the three.

## B. Bubbles

**The idea.** A conversation among a few people standing near each other. The person's own messages sit on one side and everyone else's on the other, in rounded blocks, grouped by sender. It is the roomiest and the most familiar of the three.

- **The conversation:** blocks on two sides; a name and a colour above each group from someone else; the person's own blocks carry how each is going.
- **The room:** the members as named chips that wrap over one or two lines, the person's own first and marked; in a large room the chips give way to a count that opens the list.
- **Who is who:** each member's colour fills their chip and edges their blocks.
- **Changes:** a centred quiet line for people coming and going, collapsed when there are many; a fuller block, once, for a merge or for being moved, which also says the new name.
- **Waiting:** a calm, mostly empty page with a short honest paragraph in the middle, and the composer visibly off.
- **Its bet:** most rooms are small, and it should feel like talking to people, not reading a channel.
- **Its risk:** fewer messages per screen, and two sides mean less when two hundred people are talking.

## C. Signal

**The idea.** The page is first an answer to "where do I stand?". A panel that is always in view carries the person's standing, the room and who they are here, and a small dock just above the composer holds whatever concerns the person right now. The stream between them is only messages. The accent colour appears only on what concerns the person: their own name and messages, and what the dock is telling them.

- **The conversation:** plain and unadorned, because the panel and the dock carry everything else. One column or two sides is the designer's to settle, with the reason.
- **The room:** the panel: the count drawn large, the size as a phrase, and the person's own name stated as a sentence ("You are Mellow Otter here").
- **The dock:** one thing at a time, in order of how much it concerns the person: you were moved to another room; another room merged in; a message of yours failed, with retry; new messages below; your name changed. It is empty most of the time and takes no space then.
- **Who is who:** a mark and a name, as quiet as the direction can make them.
- **Waiting:** the panel is the whole page: nobody is near, what ends that, and nothing else.
- **Its bet:** in this app the state changes without the person doing anything, so the state deserves the best place on the page.
- **Its risk:** the panel and the dock cost height, and on a small phone with the keyboard open the conversation may get little of it.

## What every designer hands back

- The direction as `direction.js` and `direction.css` in its own folder of the scaffold, drawing every scene in both appearances, within the scaffold's rules.
- `NOTES.md`: the choices made and why; the colours as named tokens with the contrast of every pair that carries text or meaning, measured, in each appearance; the type sizes; every size of a thing a person presses; one accent and two alternates; anything drawn that the app does not hold today, by its name in the scenes; anything asked for that the scaffold's rules do not allow; and where the direction could not keep the brief, plainly.
- The designer's own pictures of the sheet in both appearances, looked at before handing back.
