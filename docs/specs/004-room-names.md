## What is built

Recorded by the builder, 2026-11-14, from the lead's brief of that day. The teammate's spec follows this section unchanged. Its word "label" is **nickname** on the wire and in the code.

**Built** (the owner approved generated names, 2026-11-14):

- Rule 1: the server gives each member of a room a nickname of two words, an adjective and an animal ("Mellow Otter"), never given before in that room. When no free pair is found, a number is added ("Mellow Otter 2"). The app no longer makes, keeps or sends a nickname of its own.
- Rule 2's reservation: no nickname is ever given twice in one room, so one a member has dropped, or had when they left, never passes to another member of the same conversation.
- The half of rule 3 that asks for another generated nickname: a member presses one control and the server gives them another, up to `NICKNAME_CHANGES_PER_ROOM` times in one room.
- Rule 5: a member gets a new nickname in every room they enter except through a merge, a room they return to included, and, at a direct move from one room to another, never the one they held in the room they left (the lead's call, 2026-11-14: "new" means different). A member who moves and then asks for another, or who leaves to no room and enters another room at a later calculation, can draw their old nickname again, about once in the number of pairs. On a return to the same room it cannot: no nickname is given twice in one room.
- Rule 8: a nickname is sent only to the members of its room.
- **Through a merge** (the owner, 2026-11-14, `docs/specs/002-core-loop.md` rules 6e and 10): a member who crosses into an older room by a merge keeps their nickname unless that room has ever given it; only then are they given a new one, which spends none of their changes and is none another crosser into the room brings. Their count of changes is the larger of the one they bring and any they had there. The names released in the room they left by the time of a merged crossing out of it are reserved in the room they joined, so they are never given there; that is checked before any crosser is named, so a crosser can be renamed on a name released in another room absorbed at the same calculation, though nobody in the older room ever held it. Crossers are named before anyone who enters at the same calculation. Who is renamed on a clash (the crosser) and how the count carries are the lead's and the designer's defaults of 2026-11-14, open to the author.

**Not built:** a nickname the member types (the rest of rule 3, and rule 4), and flagging and automatic moderation (rules 6 and 7). They are with the author to define.

**A nickname is server text shown as an identifier,** as a nickname has always been in this app: it is not wording of the app's own and does not go through the wording module. Every sentence around it does.

**Defaults, each the lead's (2026-11-14), open to the owner and to the author:**

| Name | Starting value | What it controls |
|---|---|---|
| `NICKNAME_CHANGES_PER_ROOM` | 3 | How many times a member may ask for another nickname in one room, from 0 to 100. The count lasts as long as the room, so leaving and returning gives no more; it starts again in another room. |
| `NICKNAME_TRIES` | 20 | How many pairs are drawn before a number is added to the last, from 1 to 1,000. |

- The words are about 100 adjectives of mood or energy and about 100 well-known animals, written out by hand in the server, with their rules at the top of `apps/server/src/rooms/nicknameWords.ts`. Every pair must be acceptable to a person of 14 to 22, not only every word.
- A message on screen shows its sender's nickname as it is now while the sender is still a member of the room; once they have left, the last nickname the app saw for them in this room (the lead's call, 2026-11-14). So one member is one name on a screen, however often they change it. A sender the app never saw in a room state shows the nickname the message arrived with.
- The reader is told their own nickname in the room's header, besides their marked chip.
- The control is shown only in a room. It is off with no usable connection, while a request is on its way, and in a room the server has said is at its limit, while the chat screen stays mounted. It never asks again by itself: a request that was not answered in time may still have been handled. What an answer says stays on screen only for that stay in the room; that the limit is reached stays for the room.
- When a member's nickname changes, every connected member of the room is sent the room as it is now, at once.

**What is accepted (the lead's, 2026-11-14):**

- **A kept line can show a name that now belongs to someone else in the merged room** (the lead, 2026-11-14). A sender who left, or stayed behind at a merge, keeps on the reader's screen the last name seen for them, and a member of the older room may hold that name; and a name still held in the room left at the merge (by a member who stays behind), or released there after the last crossing, is not reserved in the merged room, so a newcomer can later be given it. Both are rare; the design accepted the first.
- A member who has not moved is renamed whenever their room becomes a different room other than by a merge: the half of an even split that gets the new room, being left behind by the majority, a return after timing out.
- A member key stays the same in every room for as long as the server runs, so a modified app can tell that two nicknames in two rooms are one person. *[The builder, 2026-11-15, from the lead's brief on limits: a member key is now kept while its user has a report or a hold, or any room they were in still exists, and forgotten after; one who reports again later is given a new key. So within one room a key never changes, and across rooms it is the same for as long as the person keeps a room going. `docs/zones/rooms.md`.]*
- One change of nickname sends the whole room to every member of it.
- A sentence from an earlier request can stay on screen beside a new nickname, when the app was offline past `ACTIVE_WINDOW` and the reply that would have told it "no room" was lost: the app never saw the stay end.

# Feature: Room-only member labels

Author: Vrishin. Date: 2026-11-14. Format version: 1.

## In one sentence

Each member receives a unique generated label in each room, can change it to an available label, and can report other labels for automatic moderation.

## Why it belongs in this app

Room-only labels let people follow who is speaking among the people physically around them without adding accounts or permanent profiles.

## Rules

1. When a user joins a room, the app assigns them a unique generated label made from two short, neutral words. If that combination is already in use, the app adds a number to make it unique, such as “RedLion23”.
2. The assigned label is the member default while they remain in the room. It stays reserved for them if they change their active label, so it can be restored later.
3. A member can enter a custom label or ask the app to generate another available label.
4. When a member tries to use a label already active or reserved by another member in the same room, the app says it is taken and restores the original assigned label.
5. When a member changes rooms, the app assigns them a new unique label for the new room.
6. Any member can flag any other member label. Automod checks each label when chosen and checks it again after it is flagged. If automod allows a flagged label, it stays in use.
7. If automod rejects a label, the app tells the label owner and restores their originally assigned label.
8. Labels are visible to members of the same room only.

## What a person can do, and what they are told

- Can do: Keep their assigned label, enter a custom label, request another generated label, and flag any other member label.
- Is told: Their current label; when a requested label is taken; and when automod rejects their label and restores their assigned label.

## Cases

1. Given a room has 2 members, when a new member joins, then the app assigns a label different from the other member's label.
2. Given a room has 200 members, when a new member joins and the generated two-word combination is already in use, then the app adds a number, such as in “RedLion23,” to assign a unique label.
3. Given a member's assigned label is “Blue Finch,” when they enter another member's label, then the app says it is taken and restores “Blue Finch.”
4. Given a member has changed their active label, when they ask for a generated label, then the app assigns an available two-word label and adds a number if needed.
5. Given a member changes rooms, when they enter the new room, then they receive a new unique label for that room.
6. Given any member flags a label, when automod checks it, then it either leaves an allowed label in use or rejects a disallowed label and restores the assigned label of that member.
7. Given a user has no room, when they open the app, then no room label is assigned or shown.
8. Given two members request the same available label at the same time, when both requests are handled, then only one receives it and the other is told it is taken and returned to their assigned label.

## Must not happen

- Two members in the same room must not have the same active label.
- A member must not be able to change another member's label.
- A room label must not be presented as a permanent identity or profile.
- Labels and reports must not reveal a member's position.

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| Small-room example size | 2 members | Example size used to check label uniqueness |
| Large-room example size | 200 members | Example size used to check label uniqueness |
| Label visibility | Current room only | Which members can see a label |
| Original-label reservation | While the member remains in the room | Whether another member can claim the assigned default after the assigned label owner changes labels |
| Automod standard | Slurs or hateful terms, sexual content, threats or harassment, personal contact or location details | Which labels automod rejects |
| Generated label style | Two short neutral words; add a number when needed | How generated labels are formed |
| Numeric suffix example | 23 | Example suffix in a generated label |

## What it uses, keeps and reveals

- Uses: Room membership and labels.
- Keeps: Assigned and active labels while the member remains in the room; no permanent label or profile data. A report is processed when submitted and is discarded after the automated decision.
- Reveals: A member's current label to other members of the same room.

## Limits check

No logins, profiles, push notifications, background activity, hardware add-ons, human review of each report, or permanent storage are needed. Automod applies the label standard when a label is selected and when any member flags it.

## Cut line

Rules 1, 2, 3, 4, 5, 6, and 7 are the smallest useful version.

## Demo

Use three phones in one room. Show assigned labels, attempt to use a taken label, change to an available label, flag a label, and show automod's allow or reject outcome.

## Not in this spec

- Accounts, permanent names, profiles, or contact lists.
- A human moderator reviewing each report.
- Automated penalties beyond rejecting the label and restoring its owner's assigned label.

## Open questions

None; all behavior in scope is specified above.

## Depends on

Room membership.

## Hand-in checklist

1. The one sentence covers the whole feature. Yes.
2. Every rule can be checked, and every number is in Settings. Yes.
3. Nothing about screens, layout, colours, wording or technology. Yes.
4. The cases cover a room of 2, a large room, the room changing in the middle, and a person with no room. Yes.
5. It does not change who ends up in which room. Yes.
6. It needs nothing from the "cannot do today" list. Yes.
7. The cut line names the least that is worth having. Yes.
8. Every guess is marked. Yes.
