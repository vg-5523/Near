# Feature: Ready-made polls

Author: the lead, for Vrishin. Date: 2026-12-19. Format version: 2.

*Asked for by Vrishin (2026-12-19), from the lead's list of ideas. The five questions were shown to them and approved the same day ("Yes, build it"); the answers to them are the lead's and open to Vrishin.*

## In one sentence

A member can ask the room one of five polls that are already written.

## Rules

1. The page for asking a poll starts with five questions. A press fills in the question and its answers, and Ask sends it, so nothing is sent by one press.
2. What was filled in can be changed like anything typed. Another press replaces it.
3. From there it is a poll like any other (spec 005). The server does not know that it was ready-made.
4. One that does not fit the server's limits on a poll is not offered.

| Question | Answers |
|---|---|
| Too loud in here? | Yes, too loud; It's fine; Louder, please |
| Anyone hungry? | Starving; A little; No |
| Staying or going? | Staying; Leaving soon; Not sure |
| First time here? | First time; Been before; I'm always here |
| Where's everyone from? | Nearby; Another town; Another country |

## Cases

1. Given a ready-made poll, then its question and answers fit the limits the server starts with; given a server that allows fewer answers, then one with too many is not offered. (`apps/mobile/src/lib/roomLife.test.ts`)

## Not in this spec

A person's own list; polls that the app asks by itself; other polls by place or time of day.
