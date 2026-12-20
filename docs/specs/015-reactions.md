# Feature: Reactions

Author: the lead, for Vrishin. Date: 2026-12-19. Format version: 2.

*Asked for by Vrishin (2026-12-19: "Emoji Reactions to each message"). Theirs, in their words: "the only place where there are emojis are the reactions and let it be so any emoji can be selected, however only the top 3 most reacted emojis show up", and "you can hold down on the emoji to see which user reacted to the message like that so incase its a weird reaction you can mute the user so their reaction doesn't pop up for the user". Every other choice is the lead's and open to Vrishin.*

## In one sentence

A member presses and holds a message and gives it an emoji, which everyone who has the message sees under it.

## Rules

1. A member has one reaction on a message, their own messages included. Another emoji replaces it, and the same one takes it back. A press on a reaction under a message adds the reader's to it or takes it back.
2. Any emoji may be given, and nothing but one emoji: the server refuses anything else, so a reaction is never a word. What counts is Unicode's list of emoji meant to be shown everywhere, flags, skin tones and joined ones included.
3. Pressing and holding a message or a voice note for about a third of a second opens the page to pick from: the message, six emoji in one row, and every emoji below by kind, with a search by name. A mouse holds as a finger does, a keyboard opens it with Enter, and a screen reader is offered it as an action.
4. Under a message stand the three emoji most used, each with its count; of two used as often, the one given first. The others are on the page of who reacted.
5. An emoji is drawn by the phone, so one may look different on another phone. The reader's own has their colour behind it. No other part of the app has an emoji in its own words or signs.
6. Holding a reaction opens the page of who reacted: every emoji with the names under it. A press on a name leads to silencing that person (spec 010), and their reactions go from everything the reader sees, the counts included. The page also takes the reader's own back.
7. A reaction reaches the members who were in the room when the message was sent, and only they can react to it: nobody is told of a message from before they came.
8. Through a merge, the messages of both rooms keep their reactions and go on taking them from those who were there for them. In a browser they last over a reload, as the conversation does.

## Is told

- Everyone who has the message: each emoji on it and which members gave it.
- The person whose message it is: nothing more than that. No sound, no notice, no line in the chat.

## Cases

1. Given a text that is one emoji, then it is taken; given a letter, a number, two emoji or a sentence, then it is not.
2. Given Ada's message, when Ben and Cy react, then everyone there is told the whole of it, one for each of them.
3. Given Dee came after the message, then she is told of no reaction on it and cannot react to it.
4. Given a voice note, then it takes reactions as a message does.
5. Given something that is not one emoji, a message there is none of, another room, or too many changes, then each is refused and nothing changes.
6. Given two rooms merge, then the messages of the one that ended take reactions in the other, from those who were there for them.
7. Given the reader silenced Ben, then his reactions are in no count and no list, and an emoji only he used is gone.
8. Given a room with more messages than are kept, then the oldest take no more reactions.
9. Given a member at the limit, then a change waits for the window, and a press that changes nothing is not counted.

## Settings

| Setting | Value |
|---|---|
| Messages in a room that take reactions | the newest 300 |
| Changes one member may make | 20 in any 30 seconds |
| Emoji shown under a message | 3 |

## Reveals

Who reacted, to those who have the message. In the server's log there is nothing of it.

## Not in this spec

Reactions to a poll, a shout or a wave; more than one by a person; a notice when somebody reacts; emoji of the app's own.

## To know

- The app's list is Unicode 15.0's, 1,870 emoji without the skin tones, made by `scripts/emoji-list.ts`. A tone, or an emoji newer than the list, can be typed into the search. A phone too old to draw one shows a box.
- Holding a message is for reacting, so its text is no longer selected by a long press in the chat. It can be selected on the page that opens.
