# New words for phase 3's pictures

Written by the lead, 2026-11-14. These are the lead's, for the pictures only: none is in the app, and phase 4 rewrites all the wording once a direction is chosen.

**Why they exist.** The three directions are compared on design, not on wording, so all three must use the same words. The app's own sentences come from `model.say`. But the redesign has states and actions the app has no sentence for, and two of the app's sentences send a person to a developer's screen, which the redesign ends. If each designer wrote their own, the owner would be comparing three wordings without meaning to.

**The rule.** The scaffold hands these to a direction as `model.sayNew`, each already filled in for the scene, and `null` where it does not apply. A direction chooses which of them to draw; it does not change their words. Any other word a designer wants on the screen is still a request, listed in their notes.

The tone is the brief's principle 8: one peer to another, short, plain, nothing cheering. New sentences say "name"; the app's own still say "nickname", and phase 4 settles it.

## Before the location question

| Key | Words | When |
|---|---|---|
| `introWhat` | This app puts you in a chat with the people around you. | Scene `before-location` |
| `introLocation` | It uses your location to find who is near. People in your room see a made-up name for you and roughly how big the room is. Nobody is shown where you are. | The same |
| `introContinue` | Continue | The same; the button that leads to the system's question |

In this scene the app's own "Finding your position…" and "Finding out which room you are in…" are not true yet, so `model.say.report` and `model.say.noRoomState` are `null` there.

## Location

These two replace the app's sentences in `model.say.report`, which name the debug screen.

| Key | Words | When |
|---|---|---|
| `say.report`, replaced | The app can't put you in a room without your location. You can allow it in your phone's settings. | The report's kind is `permissionRefused` |
| `say.report`, replaced | Your phone couldn't find where it is. The app keeps trying. | The report's kind is `unavailable` |
| `openSettings` | Open settings | `permissionRefused` |

Where `model.say.report` speaks, a direction may leave `model.say.noRoomState` out: "Which room you are in is not known…" says nearly the same thing a second time. (The lead's call, 2026-11-14, after a critic found the two competing.)

## The room

| Key | Words | When |
|---|---|---|
| `roomHere` | "11 here": the members who are not away, the reader among them | In a room |
| `roomAway` | "1 away" | In a room with someone away |
| `roomReach` | "Reaches about 150 m from you", or at the cap "Reaches 1 km or more from you" | The room has a size |
| `roomAlone` | Nobody else is in this room right now. A message would reach nobody. | The reader is the only member |
| `youAre` | "You are Curious Otter here." | In a room |
| `membersTitle` | "12 people in this room", or "1 person in this room" | In a room; for the full list |
| `nameNote` | The app gives everyone a name for each room. It changes when your room does. | In a room; for where the person's own name is shown in full |
| `close` | Close | Always; for anything that opens over the page |

## Changes

| Key | Words | When |
|---|---|---|
| `joined` | "You're in a room with one other person." or "You're in a room with 5 other people." | The reason is `entered` and the person had no room before |
| `moved` | You're in a different room now. Messages from the room before aren't shown here. | The reason is `entered` and the person had another room before |
| `newName` | "Your name here is Brisk Panda." | With `moved` |
| `arrived` | "Calm Heron arrived.", "Calm Heron and Lucky Wren arrived.", or from three up "5 people arrived." | The reason is `members` and someone arrived, with no room merged in |
| `left` | The same with "left" | The reason is `members` and someone left |
| `merged` | "Another room merged into this one. 5 more people are in it now." For more than one room: "2 rooms merged into this one. 9 more people are in it now." With one arrival: "1 more person is in it now." It counts everyone who arrived at that moment, away or not, because the phone cannot tell who came with the other room | The reason is `members` and a room ended into this one |
| `roomEnded` | You're no longer in a room. | The reason is `left`. The key keeps its name, but the words do not say the room ended: the phone cannot tell a room that ended from one the person walked away from. The second sentence it had, "The people you were with aren't near you now.", is dropped (the lead's, 2026-11-15, from C1's review): it was untrue or unknown for a person put out by the 1 km limit while beside their room-mates, one whose own reports stopped, one whose room-mates timed out with their apps closed, and after a server restart |
| `nameChanged` | "You are now Jovial Marten." | Just after the reader took another name |
| `nameAsking` | Getting another name… | A request for another name is on its way |

## With no room (round 2)

The owner, 2026-11-14: "I think it'd be cool if it told the user where the nearest group was." Not built and not yet specified; what it may give away is an open question with the owner. Drawn in round 2 so that the page has a place for it.

| Key | Words | When |
|---|---|---|
| `nearestGroup` | "The nearest room is in the next area over, a few kilometres from you." It replaces the earlier "about 1.8 km north-east": the owner decided on 2026-11-14 that a person with no room is told about people further away only by squares of about 3 km, never a distance or a direction. | The person has no room and the scene holds a nearest room |

## A merge that joins (the owner's decision of 2026-11-14)

When rooms merge, everyone keeps the conversation on their screen and it carries on, with one line marking the moment. The owner's own examples are the words.

| Key | Words | When |
|---|---|---|
| `joinedOlder` | "Your room joined an older room." With a new name forced by a clash: "Your room joined an older room. Someone there was already Curious Otter, so you are now Brisk Panda." | The reader's room was absorbed in a merge |
| `merged` | "A room of 5 joined yours." It replaces the earlier "Another room merged into this one…" | A room joined the reader's room |

## A room's name (round 3)

The owner asked on 2026-11-14 for rooms to be named, by a scheme different from people's, and chose the scheme the same day: a call sign, a word from the radio alphabet and a number ("Kilo 7", "Echo 42", "Tango 3"). The words the lead would use (its default, put to the owner): Alfa, Bravo, Delta, Echo, Foxtrot, Golf, Kilo, Tango, Uniform, X-ray, each with a number from 1 to 99 except 69 and 88. Left out of the radio alphabet: the words that read as a person, a people, a place or a drink, and "November", which with a number reads as a date. The longest name is 10 characters ("Foxtrot 42"). Rounds 2 and 3 were drawn with a stand-in scheme, a mood word and a time word ("Slow Tuesday").

| Key | Words | When |
|---|---|---|
| `room.name` in the model | "Kilo 7", "Echo 24", "Foxtrot 42" | In a room |

## Messages and the composer

| Key | Words | When |
|---|---|---|
| `retry` | Try again | One per failed line of the reader's own: not delivered, or refused for a reason a second try could cure. A message refused as too long gets none, and none is offered while the connection has stopped for good, since nothing can be sent then |
| `newBelow` | "1 new message" or "14 new messages" | The person is reading older messages and others arrived below |
| `composerNoRoom` | You can write when you're in a room. | No room, and the connection has not stopped |
| `composerStopped` | Nothing can be sent from here. | The connection is `replaced` or `stopped` |
| `useHere` | Use it here | The connection is `replaced` |
