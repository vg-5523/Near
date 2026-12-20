# Feature: Is this room alive?

Author: the lead, for Vrishin. Date: 2026-12-19. Format version: 2.

*Asked for by Vrishin (2026-12-19), from the lead's list of ideas. The design was shown to them and approved the same day ("Yes, build it"); every choice here is the lead's and open to them.*

## In one sentence

Whoever comes into a room is told how much was said in it lately, and none of what was said.

## Rules

1. The card that says a person has come into a room says how many messages were sent in the last 10 minutes, written and spoken together: "14 messages in the last 10 minutes."
2. With none, it says so by the room's age: "Nobody has written yet." in a room younger than 10 minutes, "Nobody has written in the last 10 minutes." in an older one.
3. Never a word of a message, nor who wrote: what was said before a person came is not theirs to read.
4. Messages of somebody the reader silenced are not counted for them.
5. From 999 on it says "More than 998 messages", and counts no further.
6. The line goes once the reader has seen a message of their own time here.

## Cases

1. Given a message 10 minutes old, then it is not counted, and a room counts no more than it may say.
2. Given two rooms merge, then their counts are added; given a room ends with nobody, then its count is forgotten.
3. Given three messages and a voice note were sent, when Dee comes in, then she is told 4, and neither texts nor names.
4. Given Dee silenced Ben, then Ben's are not in the number she is told.

## Settings

| Setting | Value |
|---|---|
| How far back it counts | 10 minutes |
| The most it counts | 999 |

## Reveals

How many messages a room had lately, to those in it. To nobody outside.

## Not in this spec

A count for a room one is not in; what the messages were about; a chart.
