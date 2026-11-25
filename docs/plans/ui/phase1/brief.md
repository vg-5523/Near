# Design brief

Phase 1 of the app's redesign. Written by the lead, 2026-11-14, from two research reports beside this file (`research-platform.md`, `research-apps.md`) and the owner's words, and corrected the same day after a separate checker compared every number and source line with the research (34 numbers: 2 were not what the research gives and 14 rested on a softer source than the brief said; all are fixed or marked below). Every later phase is checked against it: the principles by a critic reading pictures, the budgets by numbers measured on the app.

**What the design is for.** One page: a person opens the app and is in a chat room with the people physically around them, or is waiting for someone to come near. It is for people of 14 to 22, people in school, and nothing in it should put them off (the owner, 2026-11-14). The standard is the one the owner set for an earlier project and asked to be used again here: the smoothness and usability of a product from a large software company, fast to answer, calm, consistent, with no dead ends and no guesswork.

**Today's screen is not a design reference** (the owner's rule for that project, carried over). Designers work from `inventory.md`, a text list of what the app does, and never see the current screen.

**Words.** "Waiting" means one state only: the person has no room because nobody is near. Other waits are called by their own names.

**How firm each line is.** "The lead's" marks a choice of the lead's where the sources disagree or give no number. "Researcher's reading" marks a conclusion the researcher drew that no source states. Everything about what other apps do comes from their makers' writing or from observers; nobody used the apps for this.

## Principles

1. **Open on the room.** The first thing a person sees is their room, or the waiting state: no tour, no menu, nothing to read first. Before the system asks for location, one short sentence says what it is used for and what other people will and will not see. *From:* the apps this audience uses open on the one thing they do; both platforms allow an explanation before a permission prompt, and Android asks for one when it judges a reason is due; apps that showed more of a person's place than they expected drew a public backlash (press accounts of four cases). *Here:* a refused location is an ordinary state with its own words and a way to the phone's settings, because iOS asks once and Android stops after a second refusal (the Android half from a summary, not the page itself). A person who grants only an approximate location is a state the app does not have today; the design names it and phase 4 decides whether it is built.
2. **A person always knows where they stand, and is never at a dead end.** Looking for a position, location refused, nobody near, in a room, sending, sent, "may or may not have been delivered", failed, reconnecting, offline and opened somewhere else each look different and read different, are never told apart by colour alone, and are announced to a screen reader. Every one of them says what happens next or what the person can do. *From:* visibility of system status and error recovery among the established usability heuristics (that this is the one the app lives by is the researcher's reading); WCAG 4.1.3 and 1.4.1. *Here:* a blank area is never shown, because it cannot be told from loading, from failure or from "nobody here".
3. **A person's own action is answered at once, in place.** A sent message is in the conversation before the server answers; how it is going is a small still mark on the message itself; a failure is put right on the message itself. *From:* the 100 ms limit for feedback to feel instant, from three independent sources; WhatsApp, iMessage and Telegram each describe showing a sent message at once (read as excerpts). *Here:* retrying a failed message does not exist in the app today and needs building.
4. **What a person is reading does not move.** When they have scrolled up, new messages do not pull them down: a count says what arrived and one press returns. When they are at the newest message, new ones arrive there. *From:* Twitch and Telegram (read as excerpts). *Here:* two things do move it and are meant to: the keyboard opening, which keeps the newest message in view, and the room being replaced, which empties the conversation and is told as such (principle 5). The app does not hold "how many arrived below" today.
5. **The conversation is for messages.** Who is here is always one glance away, outside the stream. People arriving and leaving are quiet. A room merging, or a person being moved to another room, is different in kind, because it changes who reads what they write next, and gets a plain line of its own. *From:* Slack drops arrival lines as rooms grow; Twitch stops sending join events to clients above 1,000 people. *Here:* no app studied merges or splits a live conversation, so this moment has no precedent.
6. **A person always knows who they are, and who is who.** Their own name is always in view, because it changes with the room. Every member has two cues, a name to say and a colour or shape to spot, the same everywhere on the screen and corrected for contrast in each appearance. One person is one name on a screen. *From:* Kahoot's vetted names, and the coloured names of Telegram and Twitch; that two cues together are the lesson is the researcher's reading, and none of the three does both. *Here:* the server gives each member a cue number with their name, never the same one twice in a room while a free one is left, and a new one in each room, as with the name. So two people in a room share a colour and shape only when the room has more people than the design has pairs, and the cue changes when the room does. (The lead's second call, 2026-11-14. The first was to work it out on the phone from the member's key and the room's id; drawn, that made members collide at random, three of six speakers in one picture. It needs the server to say something new.) A cue that followed a person from room to room would quietly answer a question that is the owner's (see "Open").
7. **Honest about people and place.** No invented presence, no seeded messages, no estimate of how long a wait will last, no streaks or guilt. A count says what it counts: members who are away are not counted as here. Nearness is said about the room, coarsely, and never about a person. *From:* a regulator fined one anonymous app for fake messages; another showed vague distances while sending exact positions. *Here:* the room's size already measures only to a 100 m square, and the design shows it as the room's size, not as anyone's distance (the owner, 2026-11-14).
8. **Written as one peer to another.** Short, plain, no slang, no cheering, no emoji in the app's own words, and not pitched at an age. *From:* a study of teenagers found that being talked down to is resented, and a study of young adults that trying to seem cool is noticed; both studied websites, and carrying them over to an app is the researcher's judgement. Claims about this age group's taste in type or colour are opinion; no evidence was found. *Here:* phase 3's pictures all use the app's present sentences, so this principle is judged in phase 4, when the wording is rewritten.
9. **Calm.** One accent for the app's own marks, over neutrals; members' colours are a separate, quieter set. Motion only answers the person's own action or shows where something came from. Nothing loops except a waiting mark, and that only after a second (B5). Nothing moves where a person is reading unless they are at the newest message. The phone's reduced-motion setting is obeyed. Silent by default. *From:* part evidence and part taste, by the researcher's own account; silence is the lead's, since these phones are in classrooms.
10. **Thumb first.** Writing and sending sit low. *From:* the sources agree that the bottom and the centre are easiest to reach and disagree on whether the top is out of reach. *The lead's:* what a person does most sits low; things used rarely may sit along the top; nothing essential is only in a top corner.
11. **Fast is part of the design.** The budgets below are requirements like any other. *From:* Discord and Messenger both describe their rebuilds mostly in launch-time numbers.
12. **Everyone can read and use it.** The numbers under "Accessibility" below, in a light and a dark appearance that follow the phone.
13. **Most things are left out.** No profiles, likes, read receipts, typing indicator, record of who was online, or map. *From:* the researcher's judgement for the typing indicator; the rest is what the apps studied share.

Left to phase 3 on purpose: whether messages sit on two sides or in one column. The research found it a real choice, driven by how many people talk and how fast, and this app's rooms run from 2 to 200.

## Budgets

Numbers that can be measured on this app. "Marks" are `performance.mark` and `performance.measure`. That they work inside Expo Go rests on release notes read in summary; nothing has run on a phone, and a development build runs slower than a real one, so a phone figure is an indication until measured there.

| | What is measured | Budget | Clock starts | Clock stops | How, and how firm |
|---|---|---|---|---|---|
| B1 | A press is answered | 100 ms | Web: finger down. Phone: the press handler | Web: the pressed look painted. Phone: React's commit | Web: Event Timing. Phone: marks, a lower bound, since it stops before light leaves the screen |
| B2 | A sent message appears | 100 ms (derived from the same limit; no maker gives a number) | Press on send | Its line committed to the list | Marks. The network is never inside this |
| B3 | The slowest interaction in a session, web build | 200 ms | Interaction | Next paint | Chrome's tools, one session, processor slowed four times |
| B4 | The app's own work during an interaction | No task over 50 ms | Task start | Task end | Long-task observer: React Native and Chrome. Safari not confirmed |
| B5 | A waiting mark for the page's state | Appears between 0.8 and 1.2 s into a wait, never sooner (the lead's) | The wait begins | The mark shown | Tests against a delayed server |
| B6 | A sent message is confirmed | 1 s (the lead's, from Nielsen's limit for unbroken thought; no source gives a number) | Press on send | "Sent" or delivered shown | Marks, against the test server on this machine |
| B7 | Opening to the first answer about a room | 2 s with a position already known (the lead's hardening of Apple's "a couple of seconds") | First line of app code | "No room" or the room drawn | Marks, with a made-up position, so the permission question and the phone's fix are outside the clock |
| B8a | First load, web build | Largest content painted in 2.5 s | Navigation | | Chrome's tools on the exported build, throttled to a mid phone |
| B8b | Layout stability, web build | Shift score 0.1 or less, over the page's life | | | The same |
| B9 | Frames while scrolling, web build | Over 5 s of scrolling 300 messages: 95 % of frames within 16.7 ms, none over 700 ms | | | Chrome's tools. Phones are judged by eye until `adb` is installed; 120 Hz cannot be measured here |
| B10 | Motion | Small feedback about 100 ms, never over 150 (the lead's ceiling); a larger change 200 to 300 ms; nothing ordinary near 500 ms | | | The duration tokens, in a test. The design uses durations, not springs |
| B11 | Touch targets | At least 48 by 48 layout units | | | A test over the size tokens (today's token is 44). 8 apart is checked by measured rectangles on the web |
| B12 | Contrast | 4.5:1 text; 3:1 large text and marks that carry meaning; in each appearance | | | A test over a declared list of every text-and-ground and mark-and-ground pair |
| B13 | Larger text | 200 % with nothing lost or cut | | | Web zoom; the phone's setting, by eye |
| B14 | Narrow screens | 320 wide with no two-way scrolling | | | The web build at 320 |

Which governs a sending message: principle 3. Its mark is a still one and shows at once; B5 holds back only a moving mark for the page's own state.

B5's choice: Material starts an indicator at 200 ms (read in summary) and Nielsen Norman Group at about 1 s (its own pages give both "about 1 s" and "2 to 10 s" for a looped animation). The later one matches what the owner settled on for the earlier project.

**Checked by a person on a phone, because nothing here can measure it:** the composer is never covered by the keyboard and never padded twice, on an Android phone, an iPhone and in a phone's browser; the newest message stays in view when the keyboard opens; scrolling on a phone; the cold start (inside Expo Go it is Expo Go's own).

## Accessibility

| Rule | Number |
|---|---|
| Text contrast | 4.5:1; 3:1 for large text, which is 24 layout units, or about 19 bold |
| Controls, states, marks that carry meaning | 3:1 against what is beside them |
| Touch target | At least 48 by 48, 8 apart. It satisfies Android (48), iOS (44) and WCAG 2.2 (24), given that React Native's unit is each platform's own (from memory, not a source read) |
| Text scaling | 200 % with nothing lost; larger iOS sizes still readable, by wrapping and stacking |
| Width | 320 without two-way scrolling |
| Orientation | Upright only (the owner, 2026-11-14: "Sideways is extra work for almost no benefit"). WCAG 1.3.4 asks for both unless one is essential; the owner has taken that on |
| Colour | Never the only signal |
| Names and roles | Every control has a name a screen reader says; the composer has one even when it shows only a hint |
| New messages, for a screen reader | Announced without moving focus: a live region on Android, an announcement call on iOS, `role="log"` on the web. In a busy room not every message is announced: at most one summary every few seconds (the lead's) |
| Status changes | Announced the same three ways |
| Motion | The phone's reduced-motion setting is obeyed |
| Zoom on the web | Never disabled |

## Where the two platforms disagree, and what the design does

- **A title along the top:** leading and short on both.
- **Going back:** everything that opens also closes on Android's back and has a visible way to close.
- **Swipes from an edge:** none of the app's own; the systems own the edges.
- **Explaining location first:** one screen with one button; Android's back is the cancel.
- **An empty state's action:** offered only where a real one exists.
- **Light and dark:** follow the phone on both.
- **Small bold text:** WCAG's threshold is used, not Apple's looser one.

## Calls the lead made, for the owner to overturn

- **Themes, chosen by the person** (the owner, 2026-11-14: "Yes the user will be able to choose a theme. Themes have not been created yet. They will be one of the last steps in the UI design"). It replaces the lead's call that the app only follows the phone's light or dark setting with no switch. Until themes exist, a direction is drawn in one light and one dark appearance.
- **The system's typeface** unless a direction earns another: a custom one is a new dependency.
- **A waiting mark only around a second in** (B5).
- **Silent, and no emoji in the app's own words.**
- **The second cue changes with the room** (principle 6).

## What the apps taught, and what was not taken

Taken: opening on the thing itself, because nothing here works until a person is in a room or told they are waiting; showing a sent message at once and fixing a failure on the message, because a room's talk is live; holding the scroll with a count, because a room of 200 moves faster than anyone reads; a count and a strip for who is here, because who is here is the app's first answer; a name plus a second cue, because the names are made up and change; place said in words about the room, because a person's position is private.

Not taken: a map with people on it; votes and karma; an emoji on a coloured disc as an avatar, a swipe that reveals times, text that morphs into its bubble, a wave to greet an arrival (each one app's signature); a mascot (a risk of reading as childish); a wait estimate (nobody can say when a person will walk near); widening the search past the 1 km the rooms already use (how rooms form is the owner's); preset phrases.

## Where no app is a guide

Phase 3's directions should be judged hardest on these:

1. Nobody chose the room: there is no host, no topic and no first message to hang a welcome on.
2. The room changes under a person, mid-sentence.
3. A person's own name changes with the room.
4. Empty is the normal state, and only people walking near ends it.
5. The room's size is a place, not a number.
6. The strangers can see each other: in a room of four in one classroom a person can look up and guess.
7. A phone's browser is an equal place to use it, and no app studied treats it as one.

## Open, for the owner

- Which apps the owner loves using on a phone. The research studied the lead's list.
- Whether anything is fixed: a colour, a name, a logo. Nothing is assumed fixed.
- Whether a waiting person should have something small and real to do.
- Whether "Mellow Otter" in one room and "Quiet Heron" in the next should be knowably the same person. As built they are not, on the screen; the brief keeps it so.
- Whether a very fast room should slow its senders, and whether a person can stop being placed in rooms for a while. Neither is designed; each would be a feature.
