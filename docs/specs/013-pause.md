# Feature: Pause

Author: the lead, for Vrishin. Date: 2026-12-19. Format version: 2.

*The first owner decided that a person who pauses leaves at once, that a pause is never refused, and that a wait of 2 minutes sits on coming back (2026-11-14, `docs/DECISIONS.md`). Built on Vrishin's word of 2026-12-19. The rest is the lead's and open to Vrishin.*

## In one sentence

A person can leave every room, without closing the app, until they say to go on.

## Rules

1. The key is on the page for one's own name. It asks once, and says what is lost: the conversation and the nickname.
2. The person leaves at the server's next calculation, within about 5 seconds, with none of the 2 minutes that a lost connection is given.
3. While paused the app reports no position and the server keeps none, so they are in no room, are not counted as near anybody (spec 011), and are told nothing of any room.
4. A pause is never refused. One pressed with no connection holds on the phone at once, and the server is told when the connection is back.
5. It lasts until the person presses Go on, through a reload, a closed app and a lost connection. Go on can be pressed 2 minutes after the pause.
6. Coming back is as arriving: a new nickname, and nothing of the conversation before.
7. Whom they silenced stays silenced (spec 010), and the wait before another shout goes on running (spec 012).

## Is told

- The person: that they are paused, and how long until they can go on.
- Their room: that they left, as for anybody who leaves. Never that it was a pause.

## Cases

1. Given Ana, Ben and Cy share a room, when Ana pauses, then she leaves at the next calculation and the others are told only that a member left.
2. Given Ana is paused, when she pauses again or has no position, then she is answered the same; when she reports a position again she comes back with another nickname.
3. Given Ana is paused, when the others write, then nothing reaches her, and what she sends is refused.

## Settings

| Setting | Value |
|---|---|
| Wait before going on | 2 minutes, held by the app alone |

## Not in this spec

A pause that ends by itself, and one set by the time of day or by a place.
