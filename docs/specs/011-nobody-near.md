# Feature: A page with nobody near that says something

Author: the lead, for Vrishin. Date: 2026-12-19. Format version: 2.

*Built on Vrishin's word of 2026-12-19 to build what was agreed and not built. Every choice here is the lead's and open to Vrishin.*

## In one sentence

Somebody with no room is told roughly how many other people have the app open in their part of town.

## Rules

1. The page with no room says one of three things: "Fewer than 5", "5 to 19" or "20 or more", "other people with the app in this part of town".
2. A part of town is a square of 3 km on a side, fixed to the earth and the same for everyone. So moving within it changes nothing, and nobody can close in on a person by moving a little and watching the number.
3. The reader is not counted. Who is counted is everyone the server holds a position for, in a room or not.
4. Somebody in a room is told none of it.
5. It is brought up to date with each position the app reports, every 30 seconds. Nothing is sent because somebody else moved.
6. With no position, refused or not found, the page says what it said before, and no number.

## Cases

1. Given Ana is alone, when others are about in her square, then she is told a band with herself left out, the same wherever in the square she stands.
2. Given Ana is in a room, then she is told no band; when she leaves it, she is told one again.

## Reveals

That some people with the app are within 3 km. "Fewer than 5" is also what nobody at all reads as, so the page never says that exactly one person is about.

## Settings

| Setting | Value |
|---|---|
| A square's side | 3 km |
| The bands start at | 0, 5 and 20 |

## Not in this spec

A direction, a distance, a map, or being told when somebody comes near.
