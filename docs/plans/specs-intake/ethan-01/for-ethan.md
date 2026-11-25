# Ethan: your answers are in, and 14 questions are left

From the owner, 2026-11-14. This replaces every earlier copy of this page, including the one with 31 questions that you answered. "The owner" here means the person who started the project and is sending you this.

Your answers to all 31 are taken as you gave them. Two revised specs come with this page, Cuss filter and Room polls, which are built first. Below: what is settled, what the owner decided while you were writing, replies to your three proposals, and the **14 questions** you have not seen. All but one come with a recommendation, so "take it" is an answer.

## 1. Settled by your reply

In the order they will be built:

- **Cuss filter:** your list of 305 entries is the list. A word is hidden only when it stands whole and is itself an entry. It shows as one asterisk for each letter. The filter covers everything another member wrote, and it starts on.
- **Room polls:** a question of up to 120 characters and answers of up to 40, none blank or repeated. One open poll per member at a time. Votes stay with a poll that moves with its room's people.
- **Room collision:** a merge is a room ending with at least two of its people moved into yours. Each member is told how many their side had and how many the other brought, everyone counted, app open or closed.
- **Regulars:** a tie goes to the member the app has known longest. A member with the app closed can be the regular, shown as away. The regular is shown with a rough length of stay, not a clock time.
- **Crowd pulse:** it changes at most once in 10 seconds.
- **Reporting a member:** the vote, plus a block that one person applies alone, which the owner has now decided too. It takes 3 reports to mute, or one in twenty of the members with the app open when that is more. The same reporters cannot mute the same person again for an hour. A report counts for ten minutes and follows the person. A mute hides their last ten minutes of messages and stops them challenging anyone.
- **Two-player games, without stakes:** chess first, then checkers (the owner, 2026-11-14: "Do chess first though, not checkers", built on an open-source chess implementation so that it goes quickly). Checkers stays on an 8 by 8 board with forced capture; 5 minutes each in both. One open challenge at a time, and none again to a person who declined in that room.

In the two revised specs, each changed line says whose the change is, and small gaps are filled with defaults listed near the end. The defaults are yours to overturn. Read both and say what is wrong.

One thing to look at in your list: a few dozen entries are also everyday words, such as parts of the body a health class names and words a person needs to say that someone hurt them. With the filter on from the start, those sentences show asterisks too. Your call.

**Dropped, as you asked:** Question of the day and Reaction race. Nothing more is owed on either.

## 2. What the owner decided while you were writing

- **A merge joins conversations.** Everyone keeps the conversation on their screen, and their name unless someone in the other room already has it. One line marks the moment, and the merged room carries the older room's age. Nobody in a merge is treated as a newcomer any more. This is being built.
- **An activity lives in one room.** A poll, a game, a table or a whisper is never shared between two rooms. If a merge puts everyone in it into the same room, it carries on there. It ends when they are no longer in one room.
- **Points.** "There is no cashout and they cannot be bought." And: "Yes points may pass from user to user through the games ethan designed." That is read as covering the stakes in your games and your betting on polls, and not a plain gift from one person to another. How points are earned, what things cost and the amounts are yours.
- **Accounts.** For now an account is the identity each phone already keeps: no phone number, no code by text, no password. Accepted with it: an account cannot be recovered on a new phone, and one person can make several. Accounts no longer waits on the owner. It needs your spec redrawn for this, and points kept where a restart cannot lose them. Change nothing yet: it comes back to you as a revised spec, with a few questions on Points.
- **Shout** is in. **No-room radar** is agreed in one form only: counts in large fixed squares.

Four of your answers meet these decisions:

- **2, votes travel with a poll:** stands. After a merge a room's polls carry on, votes included, when all of its members are in the merged room. If they are not, its polls end.
- **13, told which side you were on:** both sides now keep the same things, so what is left to tell is each side's count and that the room now carries the older age. Whether your notice is the one line that marks a merge is being put to the owner.
- **19, the pulse ignores the room that ended:** the reason was that only the surviving room's chat is still read. With conversations joined, both are. So the default flips to your original case 4: messages from both sides in the last minute count. Say if you want it otherwise.
- **30, a game's result when the players are in different rooms:** that cannot happen now, because a game ends when its two players are no longer in one room. Question 1 asks what happens then.

## 3. Your three proposals

- **Typed tags: accepted.** The owner: "It's decorative, which still counts for something imo. The old tags list was a little too much though for the value they provided." So a member types one tag on a message, up to 20 characters, and it is refused when it contains a word on your list. The fixed list of 16 is out. On names: the owner's rule is that the app may not invite a person's name without their consent. With no fixed Crush tag the app no longer invites one, and a typed tag is free text like the message itself, so nothing checks it for names. That is how the rule is read for now. Message tags comes back to you as a revised spec in your own shape.
- **The whisper: not for the hackathon** (the owner, 2026-11-14). It was put to them as private contact between two members of a room, with your version and its conditions beside it. Nothing is built; the room stays the only place to talk.
- **Telling people which limit stopped them, and for how long: taken,** as your rule for your features, with your two exceptions. To keep a block silent, a challenge sent to someone who has blocked you will look sent and go unanswered, unless you say otherwise.

## 4. The questions you have not seen

### Two-player games

**1.** A game lives in the room its two players share. When one of them leaves that room in the middle of a game, who wins, and what happens to a stake? No recommendation was made. Your rule 5 already makes a player lose who has had the app closed for 2 minutes.

**2.** A challenge with a stake is accepted, and one player's balance does not cover it. What happens? Recommended: the game does not start and nothing is charged.

### Shout

It will be built with two guards, which the owner confirmed (2026-11-14). Other rooms see a shout with no sender's name. And its reach is measured through the same rough squares the room's size uses, not from where people exactly are, so right at the 1 km edge the result is rough on purpose.

**3.** After 3 minutes, does a shout disappear for people who already have it? Recommended: no. It stays on their screens like any message, and the 3 minutes decide only who is still given it on arriving.

**4.** Is the reach decided once, when the shout is sent? Recommended: yes. Rooms that form or come near afterwards get nothing, and only a person joining a room it reached is told.

**5.** Should a room have a limit on the shouts it is told? 300 people in range could each shout every 10 minutes, which is one every two seconds. Recommended: yes, a new setting of at most 6 a minute for one room, as a guess.

### No-room radar

"Within 5 km of me" goes, because a count that moves with the asker can be used to find a person who is alone. A person with no room is told one of your three words for the fixed square of the map they stand in, the same word as everyone else in that square. The square is about 3 km on a side (the owner, 2026-11-14).

**6.** Who is counted? Recommended: everyone who had the app open in the last 30 minutes, the person themself left out.

**7.** Your cut line drops the middle word and leaves counts of 5 to 19 with none. Recommended: the cut is two words, split at 5.

**8.** A count sitting on a line makes the word flicker. Recommended: it changes at most once in 30 seconds, as you chose for Crowd pulse.

### Betting on poll results

Built after Room polls and Points. One thing to weigh: your largest stake, 1,000, is the whole starting balance, so a person can lose everything on their first poll.

**9.** May a member stake on a poll they created? Recommended: no, your lean. And a poll with a stake on it cannot be closed early by its creator.

**10.** Your rule 5 returns the stake of a member who leaves the room, so walking out is a way out of a losing bet. Is that meant? Recommended: yes, keep it and say so. The other way round would hold people in place for points.

**11.** What happens to stakes when the server restarts, or when a poll ends because its room's people are no longer together? Recommended: every stake is returned.

**12.** May a member stake more than once on one poll? Recommended: once, on one answer.

### Blackjack table

In, played for points (the owner, 2026-11-14, asked whether their answer on points covers a game played against the app). A table lives in one room like any activity. If it ends because its room's people are no longer together, stakes in play are returned, unless you say otherwise.

**13.** Your spec leaves out some rules of the game. Recommended: an ace counts 1 or 11. Going over 21 loses at once. One dealer card stays hidden until the players have acted. A double doubles the stake for exactly one more card, and is refused when the balance cannot cover it. Winnings round down.

**14.** A seated player who never stakes sits out for ever, and six of them can hold every seat. When do they lose the seat? Recommended: after three hands sat out.

## 5. What still waits on the owner

You do nothing on these until you hear.

- **Badges and Room leaderboards:** answered (the owner, 2026-11-14): a person is recognisable from one room to the next only if they switch it on. By default a person stays new in every room. Badges stay hidden until a person turns them on, and a board lists only those who chose to be listed, by order and a rough tier, not an exact score. Both come back to you as revised specs.
- **Regulars, rule 4:** answered (the owner, 2026-11-14): after a merge the room that survived keeps its own regular. Nobody from the room that ended outranks its people.
- **Reporting a member, rule 5:** whether a mute is kept through a restart. Nobody reads reports during the hackathon.
- **Welcome card:** as before. Your cut line is already in the app, and the new part waits on the redesign of the app's look.

## 6. How to answer

Reply with the numbers: "3: yes", "7: take it", or "all recommendations, and for 1 the player who leaves loses". Say what is wrong in the two revised specs. Change nothing in your own file: the other specs come back to you revised, one at a time, as each is built.
