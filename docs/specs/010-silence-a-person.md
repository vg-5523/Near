# Feature: Silence a person

Author: the lead, for Vrishin. Date: 2026-12-19. Format version: 2.

*Built on Vrishin's word of 2026-12-19 to build what was agreed and not built, with no questions asked. That one control silences a person, for oneself, in writing and in voice alike, is the first owner's (2026-11-14, `docs/DECISIONS.md`). Every other choice here is the lead's and open to Vrishin.*

## In one sentence

A person can stop seeing what one member of their room writes and says, and nobody is told.

## Rules

1. Pressing a member's tile beside a message, or their brick on the members page, opens a band about them with one key: Silence, or Hear them again.
2. While a member is silenced, the person who silenced them sees none of their messages, voice notes, polls or shouts, those already in the conversation included.
3. When they are heard again, what they sent meanwhile is shown in its place, as far as the conversation is still kept.
4. A silenced member stays in the room's count and on the members page, in grey, with "(silenced)" after their name. They can be heard again from there.
5. It holds for the person, not the nickname: it lasts through another nickname, a pause, another room and a lost connection. It ends when the person is heard again or the server restarts.
6. Everything is still delivered to the asker's app, which leaves it out. The one exception is a shout from another room, which names nobody: the server does not send it.
7. Nobody can silence themselves, or somebody who is not in their room.

## Is told

- The asker: "They aren't told.", before and after.
- The silenced member and everyone else: nothing, by any message, count or delay.

## Cases

1. Given Ana, Ben and Cy share a room, when Ana silences Ben, then Ana alone is told, at once, and Ben's messages still go to everyone.
2. Given Ana has silenced Ben, when Ben takes another nickname, pauses, or meets Ana in another room, then he is still silenced, until she hears him again.
3. Given Dev is in another room or in none, when Ana tries to silence Dev, or herself, then it is refused and nothing changes.

## Settings

| Setting | Value |
|---|---|
| Members one person may have silenced | 200 |

## Reveals

Nothing to anyone but the asker. In the server's log there is nothing of it.

## Not in this spec

Reporting somebody; a list of everyone silenced, outside the room they are in; keeping it over a restart.
