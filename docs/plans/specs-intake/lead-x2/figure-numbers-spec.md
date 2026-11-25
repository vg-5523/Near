# Feature: Figure numbers from the server

Author: the lead, for the owner; written for the lead by its design sub-agent (Claude Opus 5.5). Date: 2026-11-15. Format version: 2. Number: given when it lands (009 is the next free today).

**Whose each line is.** "(plan)" is the phase-4 build plan's own words, `docs/plans/ui/phase4/plan.md`, section 3, "The numbers the figures need" (the phase-4 designer, 2026-11-14, as revised). "(lead)" is the lead's brief for this spec, 2026-11-15. "(owner)" is the owner's decision, with its date. "(writer)" is a default the writer chose, 2026-11-15, open to the lead. A line with no mark follows from the marked lines.

**It is the plan's task X2.** It is built after the switch (T6), third in the lane after it, and it changes the room state the gallery's scenes are checked against, so they are made again when it lands (plan).

## In one sentence

The server gives each member of a room a number that no other member of that room holds, and every phone draws that member's figure from it, so no two people in a room are drawn alike.

## Why it belongs in this app

A room is the people around you, named afresh in every room, and a person's figure (their mark) is how a reader tells them apart at a glance. Telling who is who was the owner's one complaint about the look (owner, 2026-11-14: "it's hard to quickly tell who's who in the transcript"). Only the server knows who is in a room together, so only the server can deal figures that never collide.

## Rules

**Giving a number (the server)**

1. Each member of a room holds one number in it, a whole number from 0, and their figure is drawn from it (plan). A figure has 930 looks (`FIGURE_FORMS` in `apps/mobile/src/lib/figure.ts`: 155 shapes, on a bar or not, three colours). Numbers 0 to 929 are all drawn differently, and a number n and n + 930 are drawn alike.
2. A member who enters a room, other than by a merge, is given the lowest number that no present member of that room holds (plan). A **present member** is one in the room's member list once the calculation is applied, live or not. A member whose app is closed keeps their number until they leave the room. One who leaves at the same calculation holds nothing there (writer, as the nickname store releases a leaver's name at that calculation).
3. Members who enter one room at one calculation are given the lowest free numbers in an order that differs from room to room and that no user can work out (writer; the reason is under "Privacy").
4. A member keeps their number unchanged for as long as they stay in the room: through a change of name (plan), a change of liveness, others arriving and leaving, and a reconnection. When they leave, the number is free at once (plan: "the lowest number no present member holds").
5. **Through a merge,** a crosser keeps their number unless a present member of the room they join already holds it, or a crosser settled before them does (plan, lead). A present member of the room joined is one who was in it before this calculation and is still in it after. Crossers are settled room by room, by the ids of the rooms they leave, lowest first (the order `joined` lists them in), and within a room in the order of the numbers they bring. Those who cannot keep theirs are given the lowest free numbers afterwards, in the same order. Only then is anyone who enters at the same calculation given a number (writer: settling the keepers first means one crosser's new number never takes another's kept one; the order is the writer's; crossers before newcomers is the order names already follow).
6. Entering a room deals a number afresh. Nothing is carried from an earlier room or from an earlier stay in the same room. The number can be the one held before, by chance (writer; open question 2).
7. **Past 930,** the rule does not change: no two present members ever hold one number. Numbers from 930 up are drawn with the looks of 0 up. So a room of N present members, for N from 931 to 1,860, has N − 930 pairs drawn alike, the fewest there can be. A number never changes to even this out. After a room of more than 930 shrinks, a pair can stay alike until one of them leaves (writer).
8. A member's number is sent only in the room state, on their entry in its member list beside their name, and only to the members of that room. A delivered message carries none (plan).

**Drawing it (the phone)**

9. A line's figure is drawn from its sender's number as it is now while the sender is a member. Once they have left, it is the last number the phone saw for them in this conversation: the same room, or a room the conversation was carried on from by a merge. A change of room other than by a merge, or no room, forgets them all (plan: "as `rememberNicknames` remembers names"). The reader's own figure is drawn from their own number now.
10. A sender the phone never saw in a room state of this conversation is drawn with the lowest number that no member the phone remembers holds (writer). The phone's own stand-in, the hash in `apps/mobile/src/lib/memberCue.ts`, is deleted (plan's task table: "The hash deleted").

## What a person can do, and what they are told

- Can do: nothing new.
- Is told, by what they see:
  - Every member is drawn with the figure of their number wherever the page draws one: the top bar, the members sheet, the name sheet and a message's head. Every phone in the room draws the same figure for the same member.
  - No two members of a room are drawn alike, as long as the room has never held more than 930 members at once. Today about one room of 12 in fourteen has two alike, and a room of 200 has about 21 such pairs (plan).
  - A person's figure stays the same through a change of name and for as long as they stay in the room. It is dealt afresh in every room they enter, and it can change at a merge (rule 5).
  - A line from someone who has left keeps the last figure the phone saw for them, as its name does.
  - Past 930 members at once, figures repeat as rule 7 says.
  - Nothing is said when a figure changes. The merge's marker line speaks of the name only (writer: saying it belongs to C1 and X1, the tasks that tell a person about changes and draw the merge).

## Cases

The server's cases run on the real server with scripted clients, as spec 002's do, and the test fixes the order of rule 3. "Holds 2" means the member's entry shows `cue: 2` in every room state that any member of the room is sent.

1. **A room of 2, then 3.** Ana and Ben, with no room, report 20 m apart. At the next calculation both enter a new room: one holds 0 and the other holds 1. Cara reports 20 m from Ana and joins at the next calculation: she holds 2. Every state each of the three is sent shows the same number for the same member key.
2. **A change of name.** In case 1's room, Cara asks for another name. Every member is sent `members` with Cara's new name and her number still 2. Ana's and Ben's numbers are unchanged.
3. **A closed app is still present.** Room: Ana 0, Ben 1, Cara 2, Dev 3. Ben closes the app, and after `LIVE_WINDOW` he is not live but is still a member. Eli joins: Eli holds 4.
4. **One leaves, and the next to come takes the lowest free number.** Then Ben stops being eligible and leaves. At a later calculation Fay joins: she holds 1. Then Gus joins: he holds 5.
5. **A leaver and a newcomer at one calculation.** In case 4's room, Dev leaves at the same calculation at which Hal enters: Hal holds 3.
6. **A merge where one keeps and one gives way.** Room P began first: Pia 0, Quin 2, Rae 3 (the member who held 1 has left). Room X: Ana 0, Ben 1. X merges into P, as in spec 002 case 15. Ben keeps 1, since nobody in P holds it. Ana gives way and holds 4, the lowest free once Ben has kept 1. Both keep their names. P's members are sent `members` with Ana 4 and Ben 1. Had Ana been given her new number before Ben was settled, she would have taken 1 and pushed Ben off his.
7. **Two rooms bring the same number.** Three rooms merge into the oldest, as in spec 002 case 18. O: Ola 0, Pia 2. X, the lower id of the two younger rooms: Ana 0, Ben 1. Y: Cy 0, Dot 1, Eve 2. Afterwards: Ola 0, Ben 1, Pia 2, Ana 3, Cy 4, Dot 5, Eve 6. Ben kept his number. Dot gave way to Ben, who was settled first. Ana, Cy and Eve gave way to Ola and Pia.
8. **A newcomer at a merge.** As case 6, with Fay entering P at the same calculation: Fay holds 5.
9. **Moved to another room.** Room X: Ana 0, Ben 1, Cara 2. Ana walks alone into an older room P (Pia 0, Quin 1) for `ROOM_HOLD`. She is sent `entered` and holds 2 in P. Ben and Cara keep 1 and 2 in X. Dev then joins X: he holds 0.
10. **The order differs from room to room.** Ana and Ben, apart in between, enter a new room together at 20 calculations, each time a room with a different id. Each of them holds 0 in at least one of those rooms and 1 in at least one.
11. **A very large room.** 200 users enter one room over several calculations, and nobody leaves. They hold exactly 0 to 199, and a phone in the room draws 200 different figures.
12. **Past 930.** A room's members hold 0 to 929. Zed joins: he holds 930, and a phone draws him with the same figure as the holder of 0. The holder of 7 leaves and Yan joins: Yan holds 7. This is the store's own test, not a scene of 931 clients.
13. **No room, then a new room.** Cara is alone and is answered "no room": she holds no number. Ana and Ben's room ended when both left it. They meet again later, and the new room deals afresh: they hold 0 and 1, one each, whatever they held before.

The phone's cases are tests of the rules in `apps/mobile/src/lib`:

14. **A line from someone who has left.** On Ana's phone (Ana 0, Ben 1, Cara 2), Ben sends "hi" and then leaves. The line is drawn with 1. Eli enters and holds 1. Eli's lines and Ben's "hi" are both drawn with 1, and Ben's line shows Ben's last name. This is the lookalike accepted below.
15. **Carried through a merge.** On Ben's phone in case 6, from the `merged` state on, every line Ana sent in X is drawn with 4, and Ben's own lines with 1.
16. **A move forgets.** On Ana's phone in case 9, after the move the phone holds numbers only for P's members. No number seen in X is used.
17. **A sender never seen.** A line comes from member key m9, never seen in a room state of this conversation, while the phone remembers 0, 1, 2 and 4. It is drawn with 3.
18. **The schema.** A member with `cue` 0 or 5,000 is accepted. A member whose `cue` is −1, 1.5 or "1", or who has none, is refused.
19. **An old phone.** The app as it was before this change runs in the web build against a server that has the change. It enters a room, shows its members, and draws each of them with its own stand-in. Checked once by hand.

## Must not happen

- Two present members of one room holding the same number, at any size.
- A member's number changing while they stay in the room, except when they give way at a merge.
- Two phones that have this change, in one room, drawing a present member with different figures.
- The same people, formed into new rooms again and again, being dealt their numbers in the same order each time.

## Settings

None. The rule has no number of its own: 930 is the count of the figure's looks, which `figure.ts` holds, and the server never uses it (writer).

| Name | Starting value | What it controls |
|---|---|---|

## What it uses, keeps and reveals

- Uses: room membership.
- Keeps: on the server, each member's number for as long as they are a member of the room, forgotten when they leave it, and nothing per room once the room ends. On the phone, the last number seen for each member key of the conversation, until the conversation ends.
- Reveals: to the members of a room, each member's number in that room. A number roughly tells the order in which present members came, since a low number came when few were present. The conversation already shows that.

**Privacy: a number tells nothing across rooms.**

- A number comes from the numbers the room's present members hold when a person arrives, not from who that person is. Every room deals from 0, so in every room of three the numbers are 0, 1 and 2. Holding the same number in two rooms says nothing.
- Rule 3 deals the people who enter a room together in a new order in each room. The calculation lists its changes by user id (`RoomStepResult.changes` in `packages/shared/src/room-step.ts`, ordered by `compareUserIds` in `packages/shared/src/user-order.ts`), and the nickname store follows that order. Dealt in that order, four friends split off into new rooms again and again would get the same figures back each time. Anyone could then match them from one room to the next by figure, which goes against the owner's decision of 2026-11-14 that "a person stays new in every room, name and mark alike".
- The server forgets a number when its holder leaves the room, and a number is sent only to that room's members.
- A modified app can already link one person's rooms by member key, which lasts as long as the server runs (spec 004). The number adds nothing to that.

## Limits check

No. It needs nothing outside the server and the app, and nothing is kept past a restart.

## Cut line

The least worth having is rules 1, 2, 3, 4, 8 and 9: numbers for present members, the phone drawing them, and its memory of those who have left. Left out are keeping a number through a merge (rule 5) and the drawing of a sender never seen (rule 10). Without rule 5, crossers are given numbers as newcomers are. That changes little, since most crossers give way anyway. Without rule 10, the stand-in stays for that one case. Rules 6 and 7 are not work of their own: they say what rules 2 and 4 already do.

## Demo

Three browser tabs in the web build (`/?user=<id>&lat=<lat>&lng=<lng>`), or three phones, in one room: three different figures, the same on every screen. One of them asks for another name, and their figure stays. One tab's made-up position moves far away, and about a minute later the room lets them go. A fourth tab then joins and is drawn with the figure that left. About a minute and a half, with three or four phones or tabs.

## Not in this spec

- **The reader's changes of name left** (the name sheet's three squares). The plan says this spec "can carry" them, and its task table gives X2 "the squares in `NameSheet.tsx`". A person could want either without the other, so by the format it is a spec of its own (writer). Folded in, it would be one field for the reader beside `you`, read from `changesOf` in the nickname store.
- Telling a person that their own figure changed at a merge (C1, X1).
- Drawing a departed member's lines apart from present members' lines. That is a look, for the plan's section 9 pictures.
- Any choice of figure by the person.

## Open questions

1. **The lookalike of case 14.** The plan's rule reuses a number the moment its holder leaves. Here are two other ways. Each changes what a person sees, so the choice is the owner's, best made from section 9's pictures:
   - (a) A freed number rests: a member is given the lowest number that no present member holds and that nobody has left holding in the last `CUE_REST` (a guess: 10 minutes). It is about 20 lines and one setting, and numbers stay low. The lookalike remains for lines older than the rest.
   - (b) A number is not reused while numbers below 930 remain: a member is given the lowest number nobody has held in the room, then the plan's rule. There is no lookalike until 930 people have passed through. But in a long-lived room present members drift onto later figures. Only numbers 0 to 21 are 22 different shapes; the masks after them are the same shapes turned, mirrored or moved.

   The writer leans to building the plan's rule, putting case 14 and a merge with someone left behind into section 9's pictures, and taking (a) if the owner finds them confusing.

   **Answered by the owner (2026-11-15, on the review queue): (b), "Never reused in the room, like names".** A number freed by someone leaving is not given again in that room until all 930 have been used; after that the oldest freed is reused first. Rules 1 to 3 and case 14 are to be rewritten to it before the spec is built. The drift onto later figures in a long-lived room is the cost the owner took.
2. **A direct mover's old number.** A name is never the one held in the room just left (spec 004; the lead's call of 2026-11-14 that "new" means different). The writer leans not to do the same for numbers. A number says nothing about its holder ("Privacy"), rule 3 already makes a repeat a matter of chance, and the change would break "lowest free".
3. **Rule 10, or keeping the stand-in for a sender never seen.** The writer leans to deleting the stand-in, as the plan says. No live path is known to reach rule 10.

## Depends on

Specs 002 and 004, both landed. The switch (T6), which feeds the page from the live room state. Until it lands, only the gallery hands the page its numbers (`apps/mobile/src/gallery/galleryScenes.ts`), so the app's half can be seen only there (plan: X2 is built after the switch).

## The protocol change

- Each member of a room gains one field: `cue`, on `memberSchema` in `packages/shared/src/protocol/rooms.ts`, as `z.number().int().min(0)`, required. The name and the range are the plan's. Making it required is the writer's: a member always has one, and the room view throws for a room with a member who has none, as it does for names. `RoomMember` gains the field. Nothing else in the room state changes, and nothing in `message:delivered`.
- **An old phone** (a bundle built before this change) against the new server: the room's schemas are `z.object`, which in the installed zod (4.6.7) strips keys it does not know. Such a phone parses every room state, ignores `cue`, and draws its own stand-in, as today. Its figures then differ from a new phone's for the same member until it is reloaded.
- **A new phone against an old server** fails every room state, because `cue` is required. The server is restarted with the change, as after every protocol change (`docs/zones/rooms.md`).
- The test scene's privacy scan passes it: the number is whole, and its key is not named like a position or a user id.

## Accepted

Each of these follows from the plan's rule. It is written here so that nobody has to find it later.

- **A newcomer can be drawn like someone who has left** while that person's lines are still on screen (case 14). The departed member's number is free at once, and it is the lowest free. This is most likely in a small room where people come and go. Their names differ. See open question 1.
- **At a merge most crossers still get a new figure,** though they keep their names. Every room deals from 0, so a crosser keeps their number only where the room joined has no holder for it. When the absorbed room is no larger than the one joined, nearly everyone who crosses gives way (case 7). The plan counted "everyone on the absorbed side of a merge" getting a new figure as a cost of the stand-in. This rule only lessens it.
- **After a merge,** the lines of members of the absorbed room who stayed behind, or who had left, are drawn with their last number, and a member of the room joined usually holds that number. Names avoid most of this by reserving released names (spec 004). Numbers reserve nothing.
- **A room that shrinks from over 930** keeps its pairs drawn alike until one of each pair leaves (rule 7).
- **An old phone draws its stand-in** until it is reloaded.
- **A member can hold the same number in the next room,** by chance (rule 6).

## What it touches and how big it is

**Normal**, in the pipeline's terms. It changes the room state that other features read (`start.rooms` hands features the room), it is in `packages/shared`, and it spans the server and the app. The plan sizes X2 as M. It is about 150 lines of code and 400 of tests, besides the scenes made again. It changes no hub file.

| Where | What |
|---|---|
| `packages/shared/src/protocol/rooms.ts` | `cue` on `memberSchema`, with its test in `rooms.test.ts`. The members built in `reach.test.ts` and other tests gain it |
| `apps/server/src/rooms/nicknameStore.ts` | The number, given in `applyChanges` after the names and together with them, applied whole or not at all; `cueOf`. `giveAnother` leaves it alone. About 60 lines, plus its tests |
| `apps/server/src/rooms/roomStore.ts`, `roomView.ts` | `cueOf` passed through; each member built with it, and a throw for a member without one |
| `apps/server/src/testing/roomScene.ts` | The end-of-case check gains "two members of one number", beside "two members of one nickname" |
| `apps/server/src/handlers/` | The spec's cases, in a file of their own |
| `apps/mobile/src/lib/memberList.ts`, `apps/mobile/src/hooks/useSeenNicknames.ts` | The numbers remembered beside the names, by `rememberNicknames`' rule for one conversation |
| `apps/mobile/src/lib/transcriptRows.ts`, `roomPage.ts`, and T6's `useRoomPage.ts` | `memberFigure` takes the remembered number, or else rule 10; the page's `cues` are fed from the remembered numbers |
| `apps/mobile/src/lib/memberCue.ts` and its test | Deleted |
| `roomPage.test.ts`, `transcriptRows.test.ts`, `apps/mobile/src/gallery/scenes.test.ts`, `galleryScenes.ts`, and the boards that hand `cues: null` | Numbers in place of the stand-in |
| `scripts/lineage-scenes.ts`, `apps/mobile/src/gallery/scenes.ts` | The fixtures' figure numbers carried into the room state, and the scenes made again (plan) |
| `docs/zones/rooms.md` | What a fresh agent would get wrong: numbers are reused and names never are; keepers are settled before those who give way; "present" means after the calculation |

## For the builder

These are not part of the template. They are the writer's notes, open to the lead.

- **The order of rule 3** is a hash of the room id and the user id, like the even-split keeper's (`packages/shared/src/even-split.ts`). It can use the server's seed if the lead wants the order unguessable even to someone who picks their own user id. It is not a draw from the shared `Random`, which would shift the nickname cases' laid-out draws (`docs/zones/rooms.md`). The test server fixes it.
- **Nothing is reserved for numbers,** unlike names. The numbers held in a room are those of its present members, and the store's map of who is named where already holds them.
- **Do not make the room's schemas strict.** Old phones work only because `z.object` strips a key they do not know.
- **The gallery's fixture numbers are the mockup's,** not the server's rule, and they need not be the lowest free.
- `figureOf` already takes any whole number from 0 and repeats every 930, so the phone needs no change for rule 7.
