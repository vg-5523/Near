# Feature: Light up

Author: the lead, for Vrishin. Date: 2026-12-19. Format version: 2.

*Asked for by Vrishin (2026-12-19), from the lead's list of ideas. Theirs, in their words: "make it so the color and the rooms name but option to display username also". The rest of the design was shown to them and approved the same day ("Yes, build it"); what differs from what they were shown is under "Changed since it was shown".*

## In one sentence

A room finds each other: everyone who says yes has one colour on their whole screen for a minute, and can be seen across the place they are in.

## Rules

1. The key is at the foot of the page that lists who is here, with what will happen said before it asks. Asking is the asker's own yes, and the asker is named to the room.
2. The question is a line in everybody's chat, with Light up and Not me. Nobody's screen changes unless they say yes, and they are asked each time.
3. When a second person says yes, the screens of those who did turn one colour, the same for all, for a minute. The colour is steady and never flashes. Others may still say yes, and end with the rest. Nobody is ever lit alone: with fewer than two left it goes out.
4. A lit screen shows the room's call sign, how many are lit and how long is left. The reader's own name is added by a key on it, each time anew, and only on their own screen. Go dark, or the phone's back key, ends it at once on that phone, with a connection or without.
5. Once it is out, the line in the chat says how many lit up, or that nobody else did. A question nobody else says yes to lapses after a minute.
6. A room is asked once in 10 minutes, whoever asks.
7. Those who have not said yes are told how many are lit, never who and never the colour, so nobody is picked out by somebody who stays hidden.
8. A question by somebody the reader silenced is not shown to them, unless they said yes to it.
9. It is off on a published server until `LIGHT_UP=on`, as Shout is: it makes a person findable, and nobody can be reported yet.

## Cases

1. Given Ana asks, then the room is told it was her and that nobody is lit, and her own yes is counted.
2. Given Ben says yes, then both are lit for a minute, Cy may still join, and at the minute it is out for all, with how many there were.
3. Given nobody else says yes, then it lapses after a minute and nobody was lit.
4. Given two are lit, when one goes dark or leaves the room, then the other is not lit alone.
5. Given a room was asked, then nobody asks it again for 10 minutes, nor while it is being asked.
6. Given Dee comes in while it is lit, then she is told and may say yes; she is not told who did, nor the colour before she has.
7. Given a server it is off on, then asking is refused, the app has no key for it, and nobody is told anything.

## Settings

| Setting | Value |
|---|---|
| A question waits for a second yes | 1 minute |
| The screens stay lit | 1 minute |
| Between two questions in one room | 10 minutes |
| `LIGHT_UP` | off; on for a checkout's own server |

## Reveals

To the room: who asked, and how many said yes. To whoever stands near: that this person has the app and which room they are in. That is what the feature is for, and why each person says yes each time. No position, distance or direction is in it.

## Changed since it was shown

- Vrishin was shown an asker who "can't stay hidden". The asker's screen lights when the first other person says yes, not before: alone, they would stand out to a room in which everybody else is hidden (the lead).
- Those who stay dark are not told the colour (the lead).

## Not in this spec

Flashing, sound or the phone's torch; a choice of colour; asking one person; any help in finding the others beyond the colour.
