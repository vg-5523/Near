# Feature: Shout

Author: Ethan's idea, written by the lead. Date: 2026-12-19. Format version: 2.

*The first owner approved the idea and its two guards (2026-11-14, `docs/DECISIONS.md`): no name is shown outside the sender's room, and the reach is measured through the privacy squares. Built on Vrishin's word of 2026-12-19. The numbers and the other rules are the lead's and open to Vrishin.*

## In one sentence

A member can say one short thing that their own room and every room near it hears.

## Rules

1. The megaphone key at the top of a room opens a page with one field and one key. A shout is one line of 1 to 140 characters.
2. Every room with a member within about 1 km of the sender hears it, and the sender's own room always. The distance is from the middle of one privacy square to the middle of the other.
3. In the sender's own room it stands with their nickname. In every other it says "Shouted from another room", with no name and no distance.
4. A person may shout once in 10 minutes, whatever room they are in and whatever they are called by then. The page says how long is left.
5. Somebody who joins a room that heard it, within 3 minutes, is told it once.
6. A room is told at most 6 shouts from other rooms in any minute. The rest are dropped for that room. Its own members' are always told.
7. The sender is never told how far it went or how many heard it, or that it was dropped anywhere.
8. Somebody who has silenced the sender hears none of their shouts, whichever room they come from.
9. The words on the cuss filter's list are hidden in it, as in a message.
10. A shout that is refused, for its text or its room, costs no wait.

## Cases

1. Given two rooms 600 m apart and one far off, when Ana shouts, then her room hears it with her name, the near one with none, the far one nothing, and Ana is told nothing of whom it reached.
2. Given Ana shouted, when she shouts again within 10 minutes, in another room too, then it is refused; at 10 minutes it is allowed.
3. Given a room heard it, when Dev joins within 3 minutes, then Dev is told it once; later, nobody is.
4. Given six shouts from other rooms reached a room within a minute, when a seventh comes, then that room is not told it; its own members' are told.
5. Given Cy silenced Ana, when Ana shouts from another room, then Cy hears nothing.
6. Given an empty text, one too long, or one with a character that cannot be shown, then it is refused and costs no wait.
7. Given a server with shouts off, then the app shows no megaphone, and one sent anyway is refused.

## Settings

| Setting | Value |
|---|---|
| Reach | 1 km |
| Wait between two | 10 minutes |
| Longest | 140 characters |
| Told to those who join | for 3 minutes |
| From other rooms, at most | 6 a minute |
| `SHOUTS` on the server | `on` switches it on; `npm run dev:start` sets it, a published server does not |

## Reveals

That somebody within about 1 km said it. A room with one near neighbour can guess which room it came from; it cannot learn who.

## Not in this spec

Answering a shout, shouting a voice note or a poll, and a shout from somebody in no room.
