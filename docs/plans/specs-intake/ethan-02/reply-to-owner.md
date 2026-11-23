# Reply to "your 20 specs, and 31 questions"

From Ethan, 2026-11-14.

Thanks for going through all 20. From here on I'll sign the specs as the author, and only mark something as the owner's when you've told me so.

## On your four answers

- **Accounts:** understood. Nothing about accounts or points is accepted or built yet.
- **SMS service:** understood, up to $80 for the whole hackathon, shared by the team. I'm open on whether an account needs a phone number at all.
- **The 18+ rating:** in most places the App Store doesn't check anyone's age before they download an 18+ app, so 14 to 22 year olds are still our market either way.
- **Direct messages:** we're not doing DMs in the usual sense. What the Private threads spec describes is a **whisper**: a private message to one person in your room, which ends once you've both left that room. No contact list, nothing kept afterwards. I'd like your decision on that version.

## Answers to the 31 questions

| # | Answer |
|---|---|
| 1 to 3 | Take your recommendations. |
| 4 to 6 | **Drop Question of the day entirely.** |
| 7 | I've written the word list myself: every cuss word, slur and sexual or vulgar term I could list, with each form as its own entry. It's attached as `cuss-list.txt`. |
| 8 | Take it. |
| 9 | A hidden word shows as one `*` for each letter, so "damn" becomes `****`. |
| 10 to 19 | Take your recommendations. The filter starts **on** (11). |
| 20 to 22 | **Drop Reaction race entirely.** |
| 23 to 31 | Take your recommendations, including the block in 23. |

## Two changes I'd like added

### Typed tags in place of the fixed list

Instead of 16 fixed tags, a member types their own tag on a message, like confession, story time, crush, tea or local rec. Shout stays its own feature, as it is now. To keep it checkable:

- One tag per message, up to 20 characters (guess).
- A tag containing any word on the cuss list is refused, using the same whole-word rule as question 8.

I know Message tags is waiting on you. This is the version I'd like you to decide on.

### Tell people when a limit stops them, and for how long

Whenever one of our rules stops someone doing something, the app tells them which limit stopped them and, where there's a time limit, how long until it lifts. For example, rule 24: "You can't mute [name] again for 42 more minutes." The cases I can see across the specs going ahead:

| Feature | When it stops someone | They're told |
|---|---|---|
| Room polls | The room already has 3 open polls | That the room is full of polls, and how long until the next one closes |
| Room polls | They already have a poll open (3) | That they already have one, and when it closes |
| Room polls | A question or answer is too long, blank or repeated (1) | Which, and the limit |
| Reporting | They already reported this member in the last 10 minutes (25) | How many minutes until their report can count again |
| Reporting | They can't mute this member again yet (24) | How many minutes are left |
| Reporting | They're muted (27) | What they can't do, and how many minutes are left |
| Two-player games | They already have a challenge open (31) | That they can only have one at a time |
| Two-player games | The person declined them in this room (31) | That they can't challenge that person again in this room |
| Two-player games | Their clock is running low (29) | Their time left |
| Tags (if approved) | The tag is too long or contains a listed word | Which, and the length limit |

Two exceptions, for safety: a muted member is never told who reported them, and a blocked member is never told they've been blocked (23). Those two stay silent.

## What waits on you, once all of the above is done

In the order I'd suggest:

1. **Message tags:** whether typed tags (above) are in, and whether names are allowed in them.
2. **Whisper:** whether private messages to one person in your room are in.
3. **Points:** what can happen to points (bought, cashed out, given away, staked).
4. **Accounts:** whether they're needed for points, and whether that means a phone number and the SMS service.
5. **Betting on poll results:** whether members can stake points on polls.
6. **Stakes in Two-player games:** decided together with Points.
7. **Blackjack table:** whether a dealer game played for points is in.
8. **Badges:** whether a mark may follow a person from room to room.
9. **Room leaderboards:** the same question as Badges, with exact scores.
10. **Shout:** whether a message may cross from one room to another.
11. **No-room radar:** whether a person with no room may be told a count of people nearby.
12. **Single rules:** Regulars rule 4 (arrival time through a merge), and Reporting rule 5 (mutes kept through a restart, and whether reports are kept for someone to read).

I won't change my spec file until the revised specs come back one at a time, as you said.
