# Feature: Wave

Author: the lead, for Vrishin. Date: 2026-12-19. Format version: 2.

*Asked for by Vrishin (2026-12-19), from the lead's list of ideas. The design was shown to them and approved the same day ("Yes, build it"); every choice here is the lead's and open to them.*

## In one sentence

A person who has just come into a room can say hello to all of it with one press and no words.

## Rules

1. The key to wave is on the card that says a person has come into a room, and in the empty conversation while nobody has written.
2. A wave goes to everyone in the room, the sender included, as a line in the chat with who waved. It is to the room, never to one person.
3. A person waves once in 5 minutes, whatever room they are in. Until then there is no key.
4. Waves that come one after another share one line: "Ana and Ben waved.", and past two people the line says how many waved. A message between them begins another line.
5. The newest such line has a key to wave back, while the reader may wave.
6. Somebody the reader silenced is left out of the line, and the line goes when only they waved.

## Cases

1. Given Ana, Ben and Cy share a room, when Ana waves, then all three are told who waved, and nobody in another room is.
2. Given Ana has waved, when she waves again within 5 minutes, then it is refused as too soon, and Ben may still wave.
3. Given Dee comes into the room, then she is told that she may wave; a wave in a room one is not in is refused.

## Settings

| Setting | Value |
|---|---|
| Between two waves of one person | 5 minutes |

## Reveals

Who waved, to the room. The server keeps only when each person last waved.

## Not in this spec

Waving at one person; a wave anywhere but on those two places and the line itself; a sound.
