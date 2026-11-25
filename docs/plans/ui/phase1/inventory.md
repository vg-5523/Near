# Inventory: what the app does

**Cross-checked and corrected, 2026-11-14.** A review agent checked every entry against the code at `a5b93f4` and corrected the inventory in place: 29 entries and 12 rows changed, 11 entries and 6 rows added, 11 doubts settled and 2 settled in part, and 6 suspected things listed in section U as not confirmed. Nothing was run: every correction is a reading.

For the designers of the app's first real design. Written 2026-11-14 by a research agent for the lead, from the specs, the protocol, the server and the app as they stand on `main` at commit `a5b93f4`.

**How to read it.** Every entry says what a person can do, what they are told and when, or what the app decides for them. Nothing here says how today's app looks or where anything sits: today's app is not a design reference (the owner, 2026-11-14). Numbers are written as a person feels them, with the setting's name in square brackets; appendix T lists every setting. Sentences in quotation marks are the app's exact words today; appendix S lists all of them. Where each entry comes from is in `inventory-sources.md`, which is for builders and checkers.

**Three things that hold for the whole list.**

- Nothing has run on a phone or an emulator yet. Everything about the location question, the keyboard, and the app going to the background and coming back is read from the code, not seen.
- The server and the protocol are the truth; the app shows a part of it. Sections F and N list what exists and is not shown.
- Where the specs, the server and the app disagree, or something could not be told, it is in section D with both readings. Eleven of those doubts have since been settled by reading the code, and two in part; each says so in its first line. The rest are not resolved.

**The numbering.** Entries 1 to 118 are the inventory. An entry added by the cross-check has its neighbour's number and a letter, such as 29a, so that no earlier number moved. S1 to S101 are sentences, T1 to T25 settings, N1 to N23 things shown nowhere, D1 to D19 doubts, and U1 to U6 things suspected and not confirmed.

---

## A. Opening the app

**1. Getting ready.** When the app opens it first gets itself ready: it finds out who this device is (entry 28), whether a made-up position is set (entry 113), and opens its connection to the server. The person is told "Starting…" and can do nothing yet.
- States: getting ready; ready; failed (entry 2).

**2. The app fails.** If getting ready fails, or any part of the app later fails outright, everything else is replaced by "Something in the app failed. The details are below.", the failure's own technical text, and a way to "Try again".
- States: failed; trying again.
- The technical text is a developer's, not the app's wording.
- What "Try again" does is entry 2a.

**2a. What "Try again" does.** "Try again" starts the app afresh: its connection is closed and opened again, the conversation and anything being written are gone, and the app asks for the location again as at opening (entry 5). What the app remembered about a room's name limit (entry 75) is gone too.

**2b. An address the app has no page for.** In the web version, an address the app has no page for shows a page that is not the app's own: the routing library's, in the library's words, "Unmatched Route", "Page could not be found.", the address itself, "Go back" and "Sitemap" (S101). "Go back" leads back, or to the room when there is nowhere to go back to. "Sitemap" leads to another page of the library's, which was not read. Whether a link can bring a phone to this page is not confirmed (U2).

**3. Nothing is asked or offered at opening.** There is no sign-in, no name to give, no introduction, no choice of room and no explanation of the app. Once ready, the person is at once with their room, or is told they have none.

**4. Three things are told from the first moment, each on its own.** How the connection stands (section C), how the last report of their position went (entry 17), and which room they are in (section D). At the first moment these read "Connecting to the server…", "Finding your position…" and "Finding out which room you are in…".

**5. The location question.** At once on opening, the app asks for the phone's location, for use while the app is open only. The question is the phone system's own; the app says nothing of its own before it, around it or about why.
- It is asked once per opening of the app, and never again by itself during that opening: not on a later report, not on returning to the app.
- It is not asked at all while a made-up position is set (entry 13), while the app does not know where its server is (entry 11), or when the connection has already stopped for good (entries 22 and 23).
- The answer and the first position together are given ten seconds [DEVICE_WAIT]; see entry 9.
- What the question says, and whether the system asks again after a refusal, are doubts D8 and D12.
- States: not yet asked; asked and waiting; given; refused; not answered, which is told first as no position found and then as refused (entry 9).

**6. Location given.** The app reads one position, sends it to the server, and the server's answer says which room the person is in (entry 16).
- At this first read only, an Android phone may show its own question about turning on better location accuracy. No later read shows any question.
- The app asks the phone for a position good to about 100 m [LOCATION_ACCURACY]. That is coarser than the 50 m at which people count as together [LINK_DISTANCE]; what follows from it is not confirmed (U1).

**7. The first answer is "no room".** Someone the server does not already hold in a room is always first told "You are not in a room. A room forms when someone else with the app is near you.", even when people are near. If there is a room to be had, it follows within about 5 seconds [RECALC_INTERVAL].
- States: told no room; then either a room arrives, or "no room" stays.

**8. Location refused.** The person is told "Location permission was refused, so there is no position to report. Set a made-up position on the debug screen." and "Which room you are in is not known: the app has not been able to report your position." Nothing is sent to the server. If they have not reported in the last 30 minutes [ACTIVE_WINDOW], the server does not know they exist: they are in no room and nobody sees them. If they have, they are still a member, shown to the others as away (entries 14a and 29a).
- The app looks again, without asking, every 30 seconds [REPORT_INTERVAL], on each return to the app and each time the connection comes back. If the permission has been given meanwhile, in the phone's settings for instance, it carries on by itself as in entry 6.
- States: refused; later given. A question never answered is also told as refused, from the second try on (entry 9).

**9. No position found.** The person is told "The device could not find its position. The app tries again by itself; a made-up position can be set on the debug screen." and "Which room you are in is not known: the app has not been able to report your position."
- One sentence covers four cases the app cannot tell apart: no position yet, no position at all, the location question left unanswered for more than ten seconds [DEVICE_WAIT], and any failure while reading the position.
- A location question left unanswered is told two ways in turn. After ten seconds it is told with this sentence. At the next try, 30 seconds after opening or on a return to the app, the app looks without asking, finds no permission and says "Location permission was refused, so there is no position to report. Set a made-up position on the debug screen.", though nothing was refused. If the person then allows it, the app uses the permission at the try after that. Read from the code; whether a phone behaves so while its question is up is not confirmed (U4).
- The app tries again every 30 seconds [REPORT_INTERVAL], on each return to the app and each time the connection comes back, never raising a question. Each try is given the same ten seconds [DEVICE_WAIT].
- States: not found; found on a later try.

**10. The server cannot be reached.** The person is told "Connecting to the server…" for the first 10 seconds [OFFLINE_AFTER], then "No connection to the server. The app keeps trying." The location question is still asked. The position report waits 10 seconds for an answer [REPLY_WAIT], then the person is told "The server did not answer the last position report in time. The app keeps trying." About the room they are told "Finding out which room you are in…" for as long as this lasts.
- The app keeps trying without end, and carries on by itself when the server answers.

**11. The app does not know where its server is.** The person is told "The app does not know where its server is.", "There is no server to report to: the app does not know where its server is." and "Which room you are in is not known: the app has not been able to report your position." Nothing is tried, nothing is asked, and nothing changes until the app is set up again. This is a fault in how the app was put together, a developer's situation.

**12. The server refuses the report.** The person is told "The server refused the position report. The app and the server may be different versions." Before any room is known they are also told "Which room you are in is not known: the app has not been able to report your position."; once a room has been known, what was last told about it stays. The app tries again at each later report.

**13. A made-up position is set.** The phone is never asked for its location, so the location question never appears. The made-up position is reported in place of the real one, and a notice says so the whole time, everywhere in the app (entry 115). It is a developer's tool (section J).

**14. Reopening while still a member.** A person who reopens the app within 30 minutes of their last report [ACTIVE_WINDOW] and is still in a room is told that room in the first answer, with no "no room" first, and has the same name as before. None of the messages they saw before are there (entry 94).

**14a. Reopening while still a member, with no position to report.** A person who reopens the app within 30 minutes of their last report [ACTIVE_WINDOW], is still a member, and has no position to report in this opening is told "Which room you are in is not known: the app has not been able to report your position." Messages the server delivers to their phone meanwhile are dropped without a word. At the room's next change, when a member arrives, leaves, turns away or live, or changes name, the phone is told the room: from then on the person sees it and its messages and can send, while the report's own sentence still says there is no position. The others see them as away (entry 29a).

---

## B. Reporting the position

**15. When the app reports.** While it is open and has a position: once on opening, every 30 seconds after that [REPORT_INTERVAL], each time the person returns to the app, and each time the connection comes back. A closed app sends nothing.
- Only one report is under way at a time; an occasion that falls during one is skipped.
- While the connection has stopped for good (entries 22 and 23) nothing is reported.

**16. What a report is answered with.** The person's room as the server last worked it out, which can be up to about 5 seconds old [RECALC_INTERVAL], with every member's name as it is at that moment. Rooms are worked out on a fixed beat, not when a report arrives.

**17. What a person is told about the last report.** Nothing when it went well. Otherwise one of: "Finding your position…" (the first is under way); the refusal of entry 12; "The server did not answer the last position report in time. The app keeps trying." (no answer within 10 seconds [REPLY_WAIT], at once if the connection drops while the answer is awaited, or an answer the app cannot read, entry 24a); the sentences of entries 8, 9 and 11.
- While the connection has stopped for good, nothing is said about reports: the connection's own sentence stands for it.
- States: finding; went well; refused; not answered; permission refused; no position; no server; silent because stopped.

**18. Where a position goes.** To the server and nowhere else. No other person is ever sent it, or anything worked out from it more finely than entry 57 says. The person is not shown their own position either, except by the developer's tools.

**18a. Nothing of a person is written to a log.** Nothing a person writes, no name, no position and no identity is written to a log, the server's or the app's. It is a rule of the code with a guard behind it; no log was read in a run.

---

## C. Where a person stands with the server

**19. Connecting.** No connection yet, or it has dropped, for less than 10 seconds [OFFLINE_AFTER]; the app is trying. Told: "Connecting to the server…".

**20. No connection.** No connection for more than 10 seconds [OFFLINE_AFTER]; the app is still trying, every 1 to 5 seconds [RECONNECT_DELAY], and never gives up. Told: "No connection to the server. The app keeps trying."

**21. Connected.** Told: "Connected to the server." Everything works.

**22. Open somewhere else.** The same device identity (entry 28) has connected from somewhere else, and the server keeps only the newest. Told: "This user is open somewhere else, in another tab or on another device. Reload the app to use it here." The app stops for good: it does not try again until it is reloaded.
- Reloading takes the connection back, and the other place is then told the same sentence.

**23. Closed by the server.** The server closed the connection or refused it. Told: "The server closed the connection. Reload the app to connect again." The app stops for good, as in entry 22.
- It is reached only when the server refuses the device's identity, which needs an app and a server of different versions, or when a connection arrives while the server is closing itself in order, which the server as it runs today never does.
- A stopped, restarted or unreachable server never leads here: the app keeps trying (D6, now settled).

**24. What a person can and cannot do in each state.**

| State | Write a message | Send it | Ask for another name | Position reports | Messages arrive | What is shown of the room |
|---|---|---|---|---|---|---|
| Connected | yes | yes, in a room | yes, in a room | go | yes | current |
| Connecting, or no connection | yes | yes, in a room: it waits up to 10 seconds [REPLY_WAIT] for the connection, then ends as "may or may not have been delivered" (entry 86) | yes, in a room: the same wait, then "may or may not have changed" (entry 76) | tried; "did not answer" after 10 seconds | no | as last known |
| Open somewhere else, or closed by the server | yes | no | no | none | no | as last known, for good |
| The app does not know its server | yes | no | no | none | no | nothing was ever known |

**24a. An answer the app cannot read.** When the server answers something this app does not understand, the person is told it did not answer in time, with the sentences of entries 86, 76 (e) and 17. News from the server that the app cannot read is dropped without a word. Both can happen when the app and the server are different versions.

**24b. How grave each sentence is.** The app sorts what it tells a person into four kinds: plain, quiet, warning and failure. Connected is plain. Connecting is quiet. No connection is a warning. Open somewhere else, closed by the server and no server known are failures. The "may or may not" sentences, for a message and for a name, are warnings; the "Not sent" and "No new nickname" sentences are failures. "Sending…", "Sent." and every sentence about a position report are quiet, a refused permission included. The notice of a made-up position is a warning. This sorting lives only in the app: the server sends no such thing, and a new design decides for itself how each kind is told.

**25. The connection comes back.** The app reports its position at once, without asking anything, and the answer brings the room as it is now. If it is the same room, the messages already there stay; whatever was said in between is not there and nothing marks the gap. If it is another room, or none, the messages go (entry 97).
- A message or a request for a name made in the ten seconds before the connection returns is sent first, to the room the phone last knew (D10, case 3).

**26. Who can meet "open somewhere else".** The identity is kept on the device, so two phones never share one. In the web version, two tabs of one browser share it, so the second tab takes the connection from the first.

**27. Coming back to the app.** Each time the app returns to the front, from the background or from the phone's app switcher, it reports its position at once, without asking anything. What the person finds is entry 29 or 30. Whether the app keeps its connection and keeps reporting while in the background is doubt D7.

**28. Who a person is to the server.** A random secret the app makes the first time it opens and keeps on the device. It is never sent to another person and the person never sees it, outside the developer's tools. There is no account. If the device's storage is cleared the person is a new person; if the device cannot store it, they are a new person at every opening.

**29. Away for a short while.** A person whose app is closed, or has no connection, for less than 30 minutes [ACTIVE_WINDOW] stays a member of their room the whole time. The others see them as away after about a minute [LIVE_WINDOW]. Nothing is delivered to them while they are gone and nothing is kept for them. An app that is open and connected but has no position to report is another case: entry 29a.
- Their room can change, or be lost, while they are away (entry 46).
- On return: the same room if it is still theirs, the same name, and none of what was said meanwhile.

**29a. Open, connected, and no position to report.** A person whose app is open and connected but has no position to report is shown to the others as away after about a minute [LIVE_WINDOW], yet still reads and sends messages. After 30 minutes without a report [ACTIVE_WINDOW] they are taken out of the room while talking, and told they have no room.

**30. Away for a long while.** More than 30 minutes after their last report [ACTIVE_WINDOW] a person is taken out of their room. On return they are first told "no room", then, within about 5 seconds [RECALC_INTERVAL], may be placed in a room, which can be the very room they were in. They enter it as a newcomer: a new name, no earlier messages. Only their count of name changes in that room carries on (entry 74).

**31. The server restarts.** Every room, every name and every membership is gone. Each app connects again by itself, with no reload (D6), and is told "no room"; then rooms form again as new rooms: new names for everyone, a new start time, and the old conversation gone from every phone. Nothing tells a person that this is what happened.

**32. What is shown while cut off is old.** While there is no connection, and for good once the connection has stopped, the room, its members, who is away, its size and its messages stay as they were last known. Only the connection's sentence says anything is wrong.
- That the last room stays in view after "open somewhere else" is today's plain screen, accepted for now and left for the design round. It is not a requirement.

---

## D. Having no room, getting one, losing one, being moved

**33. Before the room is known.** Until the first answer of this opening has come, the person is told one of two things: "Finding out which room you are in…" while an answer may still come, or "Which room you are in is not known: the app has not been able to report your position." when none can (location refused, no position, report refused, no server known, connection stopped for good).

**34. Having no room.** Told: "You are not in a room. A room forms when someone else with the app is near you." With no room a person cannot send a message, has no name and cannot ask for one. They are told nothing else: not whether anyone is nearly in reach, not how many people have the app, not how long it may take. They can still write a message; it cannot go anywhere.

**35. Who ends up in a room together.** People within about 50 m of each other chain together [LINK_DISTANCE], and any chain of 2 or more is a room [MIN_ROOM_SIZE]; a crowd of 200 is one room and there is no largest size. Someone with nobody that close looks further out in steps, 100, 200, 400, 800 and at most 1,000 m [WIDEN_FACTOR, REACH_LIMIT], and joins the nearest room in reach, or pairs up with another lone person in reach. With nobody within about 1 km they have no room.
- Nobody chooses a room, is invited to one, or can decline one.
- Only people who reported in the last 30 minutes count [ACTIVE_WINDOW] (D4, now settled: it is counted from the last report).
- These rules may change: how rooms are formed is the owner's to decide (doubt D16).

**36. Getting a room.** A person with no room joins an existing room at the server's next working-out, at most about 5 seconds after their report arrives [RECALC_INTERVAL]; two people with no room begin a new one in the same time. What the person meets is "no room" and then the room: nothing says in words that they have joined.

**37. A newcomer can wait.** If the only people near them are still being held in another room (entry 39), the newcomer stays without a room until those people are free, up to about a minute more [ROOM_HOLD].

**38. What entering a room brings.** Everything of section E appears, the person is given a name (entry 71), and the conversation starts empty (entry 95). The phones of the people already there are told someone arrived (entry 61).

**39. A change of room takes about a minute.** Someone already in a room changes room, or loses it, only after the change has lasted 60 seconds at every working-out [ROOM_HOLD], so that a wobbling position does not flip rooms. It can take up to twice that if they pass through a stretch with nowhere to go, and it starts again whenever where they would go changes.
- The server itself learns of a person's movement up to about 35 seconds late (a report every 30 seconds [REPORT_INTERVAL], a working-out every 5 [RECALC_INTERVAL]). That sum is this inventory's, not a spec's.
- During the wait the person is told nothing, the phone is told nothing, and their messages still go to and come from the old room.
- How this sits with "within seconds" is settled in D3; that the rules for movement are not final is doubt D16.
- States: staying; being held (not told); moved.

**40. Being moved.** The person is suddenly in another room: other members, another count, size and start time, and a new name. The old conversation is gone from their phone and cannot be got back. A message they were writing is kept. Nothing says in words that they were moved, or why.

**41. Losing the room.** Told: "You are not in a room. A room forms when someone else with the app is near you." The conversation and the name are gone. It happens when the person has been out of everyone's reach for about a minute [ROOM_HOLD], when they have been the last one left for about a minute (entry 42), or after their own 30 minutes without a report (seen only on return, entry 30).

**42. Alone in a room.** When everyone else has gone, the last person stays in the room alone for about a minute [ROOM_HOLD] before it ends. They are told they are in a room of 1, with no size (entry 56). They can send messages, which reach nobody else. If someone comes back in that minute, the room carries on.

**43. A room follows its people.** When a room's people part for about a minute [ROOM_HOLD], the group holding more than half of the room's counted members keeps the room, its conversation and its names, wherever it walks to. The others get a new room, with new names and an empty conversation, even if they never moved.
- Counted members are those who are live, or everyone if nobody is.
- The owner chose this for now; see doubt D1.

**44. An even split.** When exactly half walks away, neither half keeps the room: it ends, and everyone gets a new room, a new name and an empty conversation.

**45. A merge.** When two or more rooms come together for about a minute [ROOM_HOLD], one room survives: the one sharing the most live members with the combined group, then the one that began earlier. Its members keep their conversation and names, and their member count grows. Everyone from the other rooms is moved in as in entry 40, and those rooms end. Which room should survive is an open question with the owner (doubt D17).

**46. Closed apps do not count.** People whose apps are closed do not hold a room and do not win a merge: the room goes with the live members, and several away people left behind get a new room among themselves, without knowing it until they return. If only one member is live, the room goes wherever that one person goes.

**47. Bouncing back once.** When a group leaves a room in stages, the first to leave can be moved back into the old room a minute later, if by then it holds as many of them as their new one. Accepted for now.

**48. Luck of timing.** Two people arriving a few seconds apart can leave a room with different halves; which side keeps a room can turn on which 5-second beat [RECALC_INTERVAL] a report landed on. Accepted for now.

**49. Other people leaving.** A member who closes the app stays among the members, marked away, for up to 30 minutes after their last report [ACTIVE_WINDOW], then is gone from the room without a word. A member who walks away is gone after about a minute [ROOM_HOLD].

---

## E. The room: what a person is told

**50. Three facts about the room as a whole.** A person in a room is told three facts about the room as a whole: how many (entry 51), how big (entry 56) and since when (entry 55). Today's wording joins them in one sentence, "In a room of 12 that reaches about 150 m from you, since 3:04:05 PM."; the joining is today's wording, not a requirement.

**51. How many.** The number of members, the person themself included and away members included. It changes when someone arrives or leaves.

**52. Who.** Every member, by their current name (section G). Nothing else is told about a member: not where they are, how far or which way, when they arrived, how long they have been there, or whether they were met before in another room.

**52a. The order of members.** Members are told in a fixed order: the order in which the server first heard from each person since it started. It is not alphabetical and not the order of arrival in this room, and the person themself falls wherever their turn is. The same two people stand in the same order in every room, until the server restarts.

**53. Live or away.** Each other member is told as live or as "(away)". Away means the server had no report from them in the last 60 seconds [LIVE_WINDOW] when it last worked the rooms out: their app is closed, or open and unable to report.
- A member turns away about a minute after their last report, and live again within about 5 seconds of their next one [RECALC_INTERVAL].
- An away member is still a member, for up to 30 minutes [ACTIVE_WINDOW].
- Away does not say whether a message reaches them: that depends on their connection, which is a separate thing (entry 89).
- States per member: live; away.

**54. Which one is them.** A person can always tell which member they are, and which messages are their own, by something a name's text cannot imitate: the server says which member is the reader, and no name can say it for another. They are always told their own name. A person is never told that they themself are away.
- Today's words for it are "Your nickname in this room: Mellow Otter" and "(you)" after the person's name, with a mark that is not text beside it. How and where it is told is today's screen, not a requirement.

**55. When it began.** The time of day the room began, to the second, in the phone's own time format, with no date. It is the room's age, not how long the person has been in it: a room can have begun before they arrived, and a person who is given a new room without moving sees a new start time.

**56. How big.** "…that reaches about 150 m from you…": a rough number in steps of 50 m [REACH_STEP_M], from 50 m up to 950 m. At the top it reads "1 km or more" [REACH_CAP_M]. A person alone in their room, and a person with no room, are told no number.
- States: no number; a number from 50 m to 950 m; "1 km or more".

**57. What that number does and does not mean.** It is the room's rough size from where this person stands: how far it is to the farthest member, measured not to that member but to the middle of the 100 m square they are in [PRIVACY_CELL_M], and rounded up. The owner asked for it to be framed as the size of the room, so that nobody reads it as one person's distance.
- It is each person's own number: two members of one room are told different numbers.
- It gives no direction and names nobody.
- It is rough: it can be under the true distance by up to about 70 m, and over it by about 120 m.
- It counts every member, live or away. An away member's position can be 30 minutes old. A member who has walked off still counts until their minute is up.
- A room can be wider than 1 km; the number then reads "1 km or more".

**58. How fresh the size is.** It is as old as the server's last working-out, and trails the person's own walking. When other members only move about inside the room, nobody is told anything at that moment: the number changes at the person's first report after the server's next working-out, up to about 35 seconds later [REPORT_INTERVAL, RECALC_INTERVAL]. How far it can trail is settled in D2: up to about 65 seconds.

**59. When what is told changes.** The count, the members, live and away, and the size are sent to the phone the moment the server works out a change in who is in the room or who is live, every 5 seconds at most [RECALC_INTERVAL]; a change of name is sent at once. Otherwise they are refreshed with each report, every 30 seconds [REPORT_INTERVAL].

---

## F. The room: what the phone is told that nothing shows a person today

**60. Why each update came.** Every update about the room says which of four things it is: the answer to the person's own report; they have entered a room, their first or a different one; the same room has changed; they now have no room. The app treats all four alike, so there is no moment of "you joined", "you were moved" or "you left".

**61. Who arrived.** When the room changes, the phone is told exactly which members arrived at that change. A person can see only that the members and the count are different.

**62. Who left.** Likewise, exactly which members left at that change.

**63. That another room merged in.** When the room changes, the phone is told how many other rooms ended at that moment with at least one of their people moving into this one.

**64. What even the phone is not told.** A person moved into another room by a merge, and everyone after a split, is told only "you are in this room now": not that it was a merge or a split, and not which members of the new room came along with them. A change of name arrives as "the same room has changed" with nobody arrived and nobody left: nothing says that a name changed, or whose. See D13, now settled.

**65. The same person across rooms.** Each member has a lasting key that stays the same in every room for as long as the server runs, so a phone could tell that two names in two rooms are one person. Nothing shows it. It is on the list of things to settle before the app has real users.

**66. The room's own identity.** Every room has an id that is never used twice. The phone uses it to know a new conversation from the old one; a person is shown nothing of it.

**67. Full dates.** The phone has the full date and time a room began and each message was sent; a person is shown the time of day only.

**68. The server's clock.** At each connection the phone is told the server's time. Only the developer's debug screen shows it.

**69. The person's own liveness.** The phone is told whether the server counts the person themself as live. It is never shown (entry 54).

**70. The name a message was sent under.** Each message arrives with the name its sender had at that moment. The app shows the sender's current name instead (entry 79) and uses the arrived one only when it knows no other.

---

## G. Names

**71. Getting a name.** On entering a room each member is given a name by the server: two words, a mood or energy and a well-known animal, such as "Mellow Otter". There are 93 first words and 103 second words, 9,579 pairs. When no free pair turns up in 20 draws [NICKNAME_TRIES], a number is added: "Mellow Otter 2". A name is never longer than 40 characters [MAX_NICKNAME_LENGTH].
- Every pair is meant to be acceptable to a person of 14 to 22.

**72. Nobody types a name.** A person cannot type, choose or keep a name, and has none outside a room. A name belongs to one stay in one room and is not a lasting identity.

**73. One name, once, per room.** No name is ever given twice in the same room, for as long as the room lasts: not one that a member dropped, and not one a member had when they left. Two members of a room never share a name.

**74. Asking for another.** A member can ask the server for another name, 3 times in one room [NICKNAME_CHANGES_PER_ROOM]; the fourth time they are told there are no more. The count lasts as long as the room, so leaving and coming back gives no more, and it starts again in another room.
- They cannot choose the new name, see it first, or go back to an earlier one (D14, now settled).
- Neither the person nor the phone is told how many changes are left: the limit is learnt by reaching it.

**75. When asking is possible.** Only in a room. Not while an earlier request is still under way (up to 10 seconds [REPLY_WAIT]), not once the connection has stopped for good or when the app does not know its server, and not in a room where the limit has been reached.
- The app remembers that the limit was reached only until it is reloaded. After a reload, asking is possible once more and is refused once more.
- While connecting or with no connection, asking is possible and ends as outcome (e) of entry 76, unless the connection returns within the 10 seconds; see D5, now settled.

**76. Every outcome of asking.**
- (a) A new name is given: no sentence. The new name is simply there, for every connected member at once (entry 77).
- (b) The limit is reached: "No new nickname: you have changed it as many times as one room allows." It stays for as long as the person is in that room.
- (c) They have no room: "No new nickname: you are not in a room." Seen only by someone who was cut off when they lost their room, and only until the news of it arrives (D10).
- (d) Their room changed on the way: "No new nickname: your room changed before the request arrived." Seen only by someone who was cut off when they were moved, and only until the new room arrives (D10).
- (e) No answer within 10 seconds [REPLY_WAIT], or at once if the connection drops while the answer is awaited: "The server did not answer in time. Your nickname may or may not have changed." This is a warning, not a refusal. It is also told when the request never left the phone (D5) and when the server's answer could not be read (entry 24a). The app never asks again by itself, because the first request may have worked and a second would spend another change.
- (f) Three technical refusals: "No new nickname: the server refused the request as malformed.", "No new nickname: the server failed while handling the request.", "No new nickname: the app and the server are different versions."
- Every sentence except (b) stays only for that stay in the room; leaving the room and coming back clears it.
- One accepted exception: a sentence from an earlier request can stay beside a new name, when the app was cut off for more than 30 minutes [ACTIVE_WINDOW] and the answer that would have told it "no room" was lost.
- States: can ask; asking; given; refused for now; refused for the room; may or may not have worked.

**77. What the others see.** When a member's name changes, the old name is replaced by the new one everywhere at once for every connected member: among the members and on every earlier message of theirs. Nothing announces it and no trace of the old name stays.

**78. Names when rooms change.** A member gets a new name in every room they enter, a room they return to included, and at a direct move never the one they have just held. So a person who has not moved is renamed whenever their room becomes a different room: after an even split, when the majority walks off, on return after their 30 minutes ran out.
- By chance, about once in 9,579, a person can later draw a name they had before, in another room.

**79. Whose name a message shows.** The sender's name as it is now, for as long as the sender is still in the room. Once they have left, the last name this phone saw for them in this room. If this phone never saw them as a member, the name the message arrived with. So one member is one name in a conversation, however often they change it.

**80. Who sees a name.** Only the members of that room.

**81. Not built, and open.** A name the person types, reporting someone's name, and any automatic check of names are not built; their author has yet to define them. The two word lists have not yet been read by a person of the app's own age range and may change; the owner has not yet said yes or no to them.

---

## H. Messages

**82. Writing.** A message is text, of one line or several: pressing return starts a new line and does not send. The phone's own capitalising of sentences and autocorrection are on. A person can write with no room and with no connection; they just cannot send. What they have written is kept when their room changes, and goes to whichever room they are in when they send.

**83. Length.** A message is 1 to 500 code points [MAX_MESSAGE_LENGTH], the units a text is counted in: a letter is one. A plain emoji is one; a flag, a skin-toned or a joined emoji is two or more, so such a message is refused sooner than a person would count. The app's own cap of 2,500 [MAX_TEXT_TRANSPORT_LENGTH] counts another way, in which a plain emoji is two. The phone is not told what the server's limit is (N14).
- Today a person can write more than the server accepts, sees no count while writing, and learns of the limit only when a sent message is refused with "Not sent: the message is too long." This is today's plain screen, accepted for now and left for the design round. It is not a requirement.
- A message of only spaces or line breaks counts as a message and is delivered (D11, now settled).

**84. When sending is possible.** When the person is in a room, has written something, and the connection has not stopped for good. It is possible while connecting and with no connection (entry 24).

**85. Sending.** On sending, what was written is cleared at once and the message appears at once among the room's messages as the person's own, marked "Sending…".

**86. The states of a person's own message.**
- Sending: "Sending…".
- Delivered: the message becomes an ordinary delivered message, with the person's name, "(you)" and the time. This is the usual path, with no "sent" step in between.
- "Sent.": only when the server accepted the message and this phone's own copy of it never arrived.
- Not answered: after 10 seconds without an answer [REPLY_WAIT], or at once if the connection drops while the answer is awaited, "The server did not answer in time. The message may or may not have been delivered." This is a warning. It is also told when the message never left the phone (D5) and when the server's answer could not be read (entry 24a). If the delivered message turns up later, it takes this one's place.
- Refused: one of the sentences of entry 87.

**87. Every way a message can be refused, with its sentence.**
- The person has no room: "Not sent: you are not in a room." Seen only by someone who was cut off when they lost their room, and only until the news of it arrives (D10).
- Their room changed before it arrived: "Not sent: your room changed before the message arrived." Seen only by someone who was cut off when they were moved, and only until the new room arrives (D10).
- It is empty: "Not sent: the message is empty." It cannot appear from the app as it is, because sending is off for an empty message (D11).
- It is over 500 characters [MAX_MESSAGE_LENGTH]: "Not sent: the message is too long."
- Three technical refusals: "Not sent: the server refused the message as malformed.", "Not sent: the server failed while handling the message.", "Not sent: the app and the server are different versions."

**88. After a failure.** The person keeps what they wrote, with the sentence that says what went wrong, and can select and copy its text. The app never sends it again by itself.
- Today the failed message stays where it was sent, is not put back for the person to edit, and no way to try again is offered. This is today's plain screen, accepted for now and left for the design round. It is not a requirement.

**89. What "delivered" means.** The server sent the message to every member who was connected at that moment, the sender included. It does not mean anyone received or read it. The sender is not told how many people it reached, and a message sent when every other member is away looks exactly like any other.
- A phone that dropped off without saying so is still treated as connected for up to about 45 seconds [PING]; what is sent to it in that time is lost.

**90. Receiving.** Messages arrive live, while the person is a member and connected. Each shows its sender's name (entry 79), the time of day to the second, and the text; the person's own are marked "(you)". The text of any message can be selected and copied.

**90a. A message is shown whole.** A message is shown whole however long: 500 characters can be 500 lines. Nothing shortens, folds or trims it, and it may hold any character, invisible and direction-changing ones included. A name may hold neither of those; a message may.

**91. Never twice, never across rooms.** A message is shown once, and never to anyone outside its room. One that arrives for a room other than the person's current room is dropped without a word.

**92. Order.** Messages stand in the order they reached this phone. A person's own message takes its place when they send it, and moves to the newest place when its delivered copy arrives. Each carries the server's time; nothing is sorted by it.

**93. The newest comes into view.** Whenever a message is added, the app brings the newest into view, also for someone reading older ones. Accepted for now, and left for the design round.

**94. What is kept, and for how long.** The server keeps no message at all. The phone keeps the current room's messages in its memory only, the newest 300 of them [MAX_LOG_ENTRIES]; older ones drop away silently.
- Everything goes when the room changes to another or to none, and when the app is closed or reloaded.
- It stays when the connection drops and comes back into the same room, and while the developer's debug screen is open (read for the web version; not seen on a phone).

**95. What a newcomer sees.** Nothing that was said before they arrived. Until the first message they are told "No messages yet. Only messages sent while you are in this room appear here." See D15, now settled: the sentence is not true for a member who reopens the app.

**96. What someone away misses.** A member whose app is closed or disconnected receives nothing, and cannot catch up afterwards. Nothing marks what they missed.

**97. Messages when the room changes.** The whole conversation goes from the phone, the person's own messages that were still sending or had failed included. During the minute before a split or a merge takes effect [ROOM_HOLD], messages still go to the old room's members. A conversation never carries on in another room.
- A message sent in the seconds around a change of room either reached the old room or reached nobody, and nothing on the phone says which (D10).

**98. With no room.** Nothing is said about messages, and none can be sent.

---

## I. What the app never does

A designer must not design these in. Each is ruled out by a spec's "Not in this spec", by the team brief's limits, or by not existing at all.

**99. No history.** Nothing said before a person arrived is shown to them, nothing is kept by the server, and nothing survives a restart.

**100. No accounts.** No sign-in, no profile, no lasting name, no friends list, no contacts.

**101. Nothing while the app is closed.** No notifications, no alerts, no location in the background. Nothing can reach a person whose app is closed.

**102. No positions shown.** No map, and no distance or direction to any one person, not even a rounded one: a rounded distance to one person can be used to find them. A feature may say something rough about the room as a whole and nothing about where a member is.

**103. No choosing.** Nobody picks a room, names one, lists rooms, invites anyone or is invited. There are no channels.

**104. Only this one chat, in text.** No direct messages, no reactions, no GIFs, no themes, no read receipts, no typing indicators. The team brief lists these as not this app's idea. Messages are text.

**105. No typed names, no reporting, no moderation.** Not built (entry 81).

**106. No summaries and no outside service.** The summary of unread messages was dropped by the owner. Nothing may need an AI or another outside service to decide or write something.

**107. No welcome message.** Joining a room brings no message from the app; the count and the size simply appear (D19, now settled).

**108. No leaderboard.** A leaderboard of the longest-lasting rooms is the owner's idea, not a decision to build.

**109. No limit on a room's size.** Nothing is decided for a room that grows too large to follow.

**110. Nothing else a phone can ask for.** The whole of what a phone can ask the server is three things: report a position, send a message, ask for another name. So there is no editing or deleting a message, no replying to one, no leaving a room by choice, no muting or blocking. No spec mentions these; this entry is this inventory's reading of the protocol.

**110a. No pacing, and no check of what is said.** There is no limit on how often a person may send, and no check of what a message says. The only limits are a message's length (entry 83) and the three changes of name in a room (entry 74).

---

## J. The developer's tools

These exist so that the team can try the app without standing in different places. They are for developers and for the team's own trials, not for the app's users. A designer treats them apart from everything above.

**111. The debug screen.** A place that proves which copy of the app and which server a result came from, and that holds the controls for the made-up position. Anyone can open it from the room today, in every build. Taking it out of a release build is on the list of things to do before the app has real users.

**112. What it tells.** Which working copy the app was built from; the server's address and where the app got it; how the connection stands and when it last opened; what the server says it is; the device's secret identity, in full, and where it came from; which position is in use; and what a web address handed in. Every word there is a developer's.

**113. The made-up position.** A latitude and a longitude typed in and saved on the device, reported in place of the real position until cleared. It outlasts closing the app.
- Told when the numbers are not a position: "Latitude must be from -90 to 90 and longitude from -180 to 180."
- Told when it is in use but could not be stored: "The position is in use but could not be stored on this device." When it was cleared but could not be removed: "The saved position is no longer used but could not be removed from this device."
- A change takes effect at the next report, up to 30 seconds later [REPORT_INTERVAL].
- States: none saved; saved and in use; saved but overridden by one from a web address.

**113a. Clearing a made-up position.** After a made-up position is cleared, the real position is used from the next report on. A person who was never asked for their location in this opening, because the made-up position was set when the app opened, is then told "Location permission was refused, so there is no position to report. Set a made-up position on the debug screen.", though nothing was asked or refused, until the app is opened again. Someone whose phone had already given the permission carries on with the real position.

**114. From a web address.** In the web version, the address can carry an identity and a position, so that two browser tabs are two people in two places. They hold for that tab until it is closed, and win over a saved made-up position.

**115. The notice.** While any made-up position is in use, a notice says so everywhere in the app: "Made-up position in use (saved on this device): 51.500000, -0.120000", or "(from the page address)".

**116. Where a person's path runs into these tools today.** Two sentences meant for a person send them to the debug screen: location refused (entry 8) and no position found (entry 9). On an iPhone using the web version over a plain local address, the made-up position may be the only position there is (doubt D9).

**117. Why they are to come out.** With a made-up position a person can step around a room's edge and work out where another member is, to within metres. The lead's list "Before the app has real users" has taking them out of a release build, with settling how rooms are formed from positions that do not give a person away.

**118. The sandbox page.** A separate browser page of dots that can be dragged, for watching how groups form and tuning the distances. It talks to no server and is no part of the app.

---

## Appendix S. Every sentence the app can show a person

"Module" says whether the sentence comes from the app's one wording module. "Whose" is **P** for a person's words, **D** for a developer's words, and **P\*** for a sentence that speaks to a person but names something only a developer knows (a reload, a tab, the debug screen).

Many sentences marked P speak of "the server", "the connection" and "the position report". That is noted here once and not marked on each.

### Opening and failure

| No. | Sentence | When it shows | Module | Whose |
|---|---|---|---|---|
| S1 | Starting… | While the app gets ready (1) | yes | P |
| S2 | Something in the app failed. The details are below. | The app failed outright (2). "Are below" speaks of today's arrangement: it is today's wording, not a requirement | yes | P* (the details are a developer's) |
| S3 | Try again | With S2 | yes | P |
| S4 | Proximity chat | The app's working name, told with the room today. Where it is told, and whether, is not a requirement | yes | P |

### The connection

| No. | Sentence | When it shows | Module | Whose |
|---|---|---|---|---|
| S5 | Connected to the server. | Connected (21) | yes | P |
| S6 | Connecting to the server… | No connection for under 10 seconds (19) | yes | P |
| S7 | No connection to the server. The app keeps trying. | No connection for over 10 seconds (20) | yes | P |
| S8 | This user is open somewhere else, in another tab or on another device. Reload the app to use it here. | Opened somewhere else (22) | yes | P* ("this user", "tab", "reload") |
| S9 | The server closed the connection. Reload the app to connect again. | Closed by the server (23) | yes | P* ("reload") |
| S10 | The app does not know where its server is. | The app was put together without a server address (11) | yes | D |
| S11 | No server port was given to the app. | Debug screen, as the reason for S10 | yes | D |
| S12 | The server port given to the app is not valid. | Debug screen, as the reason for S10 | yes | D |
| S13 | The app could not tell which machine it was loaded from. | Debug screen, as the reason for S10 | yes | D |
| S14 | The server address given to the app is not a web address. | Debug screen, as the reason for S10 | yes | D |

### The position report

| No. | Sentence | When it shows | Module | Whose |
|---|---|---|---|---|
| S15 | Finding your position… | The first report is under way (4, 17) | yes | P |
| S16 | The server refused the position report. The app and the server may be different versions. | The server refused a report (12) | yes | D |
| S17 | The server did not answer the last position report in time. The app keeps trying. | No answer to a report within 10 seconds, the connection dropped while waiting, or an answer the app could not read (10, 17, 24a) | yes | P |
| S18 | Location permission was refused, so there is no position to report. Set a made-up position on the debug screen. | Location refused (8); the location question still unanswered at the second try (9); a made-up position cleared in an opening that never asked (113a) | yes | P* (sends a person to the debug screen) |
| S19 | The device could not find its position. The app tries again by itself; a made-up position can be set on the debug screen. | No position found, or the location question unanswered for 10 seconds (9) | yes | P* (sends a person to the debug screen) |
| S20 | There is no server to report to: the app does not know where its server is. | With S10 (11) | yes | D |
| S21 | Made-up position in use (from the page address): 51.500000, -0.120000 | A made-up position from a web address is in use (115) | yes | D |
| S22 | Made-up position in use (saved on this device): 51.500000, -0.120000 | A saved made-up position is in use (115) | yes | D |

### The room

| No. | Sentence | When it shows | Module | Whose |
|---|---|---|---|---|
| S23 | Finding out which room you are in… | Before the first answer, while one may still come (33) | yes | P |
| S24 | Which room you are in is not known: the app has not been able to report your position. | Before the first answer, when none can come (33) | yes | P |
| S25 | You are not in a room. A room forms when someone else with the app is near you. | The person has no room (34) | yes | P |
| S26 | In a room of 1 since 3:04:05 PM. | Alone in a room, so with no size told (42, 50) | yes | P |
| S27 | In a room of 12 that reaches about 150 m from you, since 3:04:05 PM. | In a room of two or more, size under 1 km (50, 56) | yes | P |
| S28 | In a room of 12 that reaches 1 km or more from you, since 3:04:05 PM. | In a room whose size is at the top (56) | yes | P |
| S29 | Mellow Otter | A member who is live (52) | yes, around the server's name | P |
| S30 | Mellow Otter (away) | A member who is away (53) | yes, around the server's name | P |
| S31 | Mellow Otter (you) | The person themself among the members (54) | yes, around the server's name | P |
| S32 | Your nickname in this room: Mellow Otter | In a room (54) | yes, around the server's name | P |

### Names

| No. | Sentence | When it shows | Module | Whose |
|---|---|---|---|---|
| S33 | Another nickname | What a person presses to ask for another name (74) | yes | P |
| S34 | No new nickname: you are not in a room. | Outcome (c) of 76 | yes | P |
| S35 | No new nickname: your room changed before the request arrived. | Outcome (d) of 76 | yes | P |
| S36 | No new nickname: you have changed it as many times as one room allows. | Outcome (b) of 76 | yes | P |
| S37 | No new nickname: the server refused the request as malformed. | Outcome (f) of 76 | yes | D |
| S38 | No new nickname: the server failed while handling the request. | Outcome (f) of 76 | yes | D |
| S39 | No new nickname: the app and the server are different versions. | Outcome (f) of 76 | yes | D |
| S40 | The server did not answer in time. Your nickname may or may not have changed. | Outcome (e) of 76: no answer within 10 seconds, the connection dropped while waiting, the request never left the phone (D5), or an answer the app could not read (24a) | yes | P |

### Messages

| No. | Sentence | When it shows | Module | Whose |
|---|---|---|---|---|
| S41 | No messages yet. Only messages sent while you are in this room appear here. | In a room with no messages on this phone (95) | yes | P |
| S42 | Mellow Otter · 3:04:05 PM | On a delivered message from someone else (90). Joining the name and the time is today's wording, not a requirement | yes, around the server's name | P |
| S43 | Mellow Otter (you) · 3:04:05 PM | On the person's own delivered message (86). Joining the name, "(you)" and the time is today's wording, not a requirement | yes, around the server's name | P |
| S44 | Sending… | The person's own message, sent and not yet answered (86) | yes | P |
| S45 | Sent. | Accepted by the server, own copy never arrived (86) | yes | P |
| S46 | The server did not answer in time. The message may or may not have been delivered. | No answer within 10 seconds, the connection dropped while waiting, the message never left the phone (D5), or an answer the app could not read (86, 24a) | yes | P |
| S47 | Not sent: you are not in a room. | Refused (87) | yes | P |
| S48 | Not sent: your room changed before the message arrived. | Refused (87) | yes | P |
| S49 | Not sent: the message is empty. | Refused (87) | yes | P |
| S50 | Not sent: the message is too long. | Refused (87) | yes | P |
| S51 | Not sent: the server refused the message as malformed. | Refused (87) | yes | D |
| S52 | Not sent: the server failed while handling the message. | Refused (87) | yes | D |
| S53 | Not sent: the app and the server are different versions. | Refused (87) | yes | D |
| S54 | Message | The name of the place a message is written (82) | yes | P |
| S55 | Send | What a person presses to send (85) | yes | P |
| S56 | Debug | What opens the debug screen from the room (111) | yes | D |

### The debug screen (all a developer's words)

| No. | Sentence | When it shows | Module | Whose |
|---|---|---|---|---|
| S57 | Debug | Its title | yes | D |
| S58 | Back | Leaves the debug screen | yes | D |
| S59 | This bundle / The server / This user / Position | The names of its four parts | yes | D |
| S60 | Worktree / Slot / Branch | Labels for which working copy the app came from | yes | D |
| S61 | Server address / Address from / Host read from / Host value | Labels for where the server is and how the app knows | yes | D |
| S62 | Connection | Label for the connection's sentence (S5 to S10) | yes | D |
| S63 | Last welcome | Label for when the connection last opened | yes | D |
| S64 | 3:04:05 PM (server time 3:04:04 PM) | When the connection last opened, by the phone's clock and the server's | yes | D |
| S65 | Server says | Label for what the server says it is | yes | D |
| S66 | Asking the server… | While the server is being asked | yes | D |
| S67 | The server did not answer. | The server gave no answer within 10 seconds | yes | D |
| S68 | worktree …, slot …, branch …, commit …, process …, started 3:04:05 PM | The server's answer, with " with uncommitted changes" when so | yes | D |
| S69 | User id / User id from | Labels for the device's secret identity and its origin | yes | D |
| S70 | the page address / stored on this device / made on this launch | Where the identity came from | yes | D |
| S71 | EXPO_PUBLIC_SERVER_URL / the machine the app was loaded from | Where the server's address came from | yes | D |
| S72 | Position in use | Label | yes | D |
| S73 | the device's own position | No made-up position is in use | yes | D |
| S74 | made up, from the page address: 51.500000, -0.120000 | A made-up position from a web address is in use | yes | D |
| S75 | made up, saved on this device: 51.500000, -0.120000 | A saved made-up position is in use | yes | D |
| S76 | Page address gave | Label | yes | D |
| S77 | nothing | The web address handed in nothing | yes | D |
| S78 | user abc, position 51.500000, -0.120000 | What the web address handed in | yes | D |
| S79 | Ignored | Label | yes | D |
| S80 | lat=95 (not valid) | A value from the web address that was ignored for being wrong | yes | D |
| S81 | lat=51.5 (given without the other coordinate) | A value ignored for coming alone | yes | D |
| S82 | Saved made-up position | Label | yes | D |
| S83 | 51.500000, -0.120000 | The saved made-up position | yes | D |
| S84 | Latitude / Longitude | Labels for the two numbers typed in | yes | D |
| S85 | Save made-up position | Saves the two numbers (113) | yes | D |
| S86 | Clear saved position | Clears them (113) | yes | D |
| S87 | Latitude must be from -90 to 90 and longitude from -180 to 180. | The two numbers are not a position (113) | yes | D |
| S88 | The position is in use but could not be stored on this device. | Saving failed (113) | yes | D |
| S89 | The saved position is no longer used but could not be removed from this device. | Clearing failed (113) | yes | D |
| S90 | none | Any debug value that is missing | yes | D |

### What a person can be shown that does not come from the wording module

| No. | What | When it shows | Module | Whose |
|---|---|---|---|---|
| S91 | A member's name, such as "Mellow Otter" or "Mellow Otter 2" | Wherever a member is named | no: the server's text, shown as an identifier | the server's word lists |
| S92 | The text of a message | In the room's messages | no: another person's own words | a person's |
| S93 | The failure's own technical text | Under S2 | no | D |
| S94 | The phone system's location question | At opening (5) | no: the system's own words; inside the trial app the team uses, that app's | the system's |
| S95 | An Android phone's question about better location accuracy | Possibly at the first read of the position (6) | no: the system's own words | the system's |
| S96 | proximity-chat | The app's name as the phone or browser names it; a working name | no: the app's own settings | D (doubt D18) |
| S97 | A time of day, to the second, in the phone's own format | With a room's start and with each message | written by the wording module's number formats | P |
| S98 | A distance: "150 m", "1 km" | In the room's size | written by the wording module's number formats | P |
| S99 | A position, as two numbers with six decimals | In the made-up position's notice and on the debug screen | written by the wording module's number formats | D |
| S100 | Raw values: a folder path, a branch name, a web address, the device's secret identity | On the debug screen | no | D |
| S101 | Unmatched Route / Page could not be found. / Go back / Sitemap | In the web version, at an address the app has no page for (2b) | no: the routing library's own words | the library's |

---

## Appendix T. Every setting a person can feel

"Kind" says who can change it: **server** is a setting the server reads when it starts, changeable without a new app; **shared** is fixed in what the app and the server both build from, so changing it means a new app and a new server; **app** is fixed in the app. Two rows are the socket library's own: fixed in a library the project uses, and set nowhere in the project.

| No. | Name | Starting value | Kind | What it does to the experience |
|---|---|---|---|---|
| T1 | REPORT_INTERVAL | 30 seconds | shared | How often an open app tells the server where it is. The server learns of walking this late; the room's size refreshes this often. |
| T2 | RECALC_INTERVAL | 5 seconds | server | The beat on which rooms are worked out. How long "no room" lasts for someone with people near; how fast arrivals, departures and live or away reach a phone. |
| T3 | ROOM_HOLD | 60 seconds | server | How long a change of room must last before it happens. The "about a minute" of every move, split, merge, and of being left alone. |
| T4 | LIVE_WINDOW | 60 seconds | server | How long after their last report a member is still told as live. May not be shorter than T1 plus T2. |
| T5 | ACTIVE_WINDOW | 30 minutes | server | How long after their last report a person still counts and stays a member. |
| T6 | MIN_ROOM_SIZE | 2 | server | The fewest people that make a room. |
| T7 | LINK_DISTANCE | 50 m | server | How close two people must be to count as together. |
| T8 | REACH_LIMIT | 1,000 m | server | The farthest a person without a room looks for one. |
| T9 | WIDEN_FACTOR | 2 | server | How fast that look widens: 100, 200, 400, 800, 1,000 m. |
| T10 | MAX_MESSAGE_LENGTH | 500 code points | server | The longest message the server accepts. A plain emoji counts as one; a flag, a skin-toned or a joined emoji as two or more. The phone is not told it. |
| T11 | MAX_TEXT_TRANSPORT_LENGTH | 2,500 | shared | The most the app lets a person write. The app counts it another way than the server counts a message: here a plain emoji is two. |
| T12 | NICKNAME_CHANGES_PER_ROOM | 3 | server | How many times a member may ask for another name in one room. From 0 to 100. |
| T13 | NICKNAME_TRIES | 20 | server | How many pairs are drawn before a number is added to a name. |
| T14 | MAX_NICKNAME_LENGTH | 40 characters | shared | The longest a name can be. |
| T15 | REACH_STEP_M | 50 m | server | The steps the room's size is told in, and its smallest value. |
| T16 | PRIVACY_CELL_M | 100 m | server | The side of the square a member's position is blurred to before the size is measured. Larger makes the size rougher. |
| T17 | REACH_CAP_M | 1,000 m | shared | The largest size told, as "1 km or more". |
| T18 | REPLY_WAIT | 10 seconds | app | How long the app waits for the server's answer before saying it did not come: for a message, a request for a name, a position report. |
| T19 | OFFLINE_AFTER | 10 seconds | app | How long "Connecting…" lasts before it becomes "No connection". |
| T20 | DEVICE_WAIT | 10 seconds | app | How long any one read of the position may take before the app says no position was found. At the first read the location question is counted in. |
| T21 | MAX_LOG_ENTRIES | 300 | app | How many messages the phone keeps for the current room. |
| T22 | The word lists | 93 first words, 103 second words | fixed in the server, not a setting | Which names exist: 9,579 pairs. |
| T23 | LOCATION_ACCURACY | about 100 m | app | How exact a position the phone is asked for. It is coarser than LINK_DISTANCE (T7). The name is this inventory's: the code gives the setting none. |
| T24 | RECONNECT_DELAY | 1 to 5 seconds, for ever | the socket library's own | How long the app waits between tries after a drop. It never stops trying. The name is this inventory's. |
| T25 | PING | 25 seconds and 20 seconds | the socket library's own | How long a phone that dropped off without saying so is still treated as connected, and how long a phone can go on saying "Connected to the server." after a drop it has not noticed. The two together are the 45 seconds of entry 89. The name is this inventory's. |

---

## N. Shown nowhere

Capabilities and facts that exist in the server or the protocol and that the app does not show a person, or does not use at all.

**Told to the phone, shown to nobody**

- **N1.** Why each update about the room came: an answer, an entry, a change, a leaving (entry 60).
- **N2.** Which members arrived at a change (entry 61).
- **N3.** Which members left at a change (entry 62).
- **N4.** How many rooms merged into this one at a change (entry 63).
- **N5.** Each member's lasting key, the same in every room while the server runs (entry 65).
- **N6.** The room's own id (entry 66).
- **N7.** The full date of a room's start and of each message (entry 67).
- **N8.** The server's clock at each connection: on the debug screen only (entry 68).
- **N9.** Whether the server counts the person themself as live (entry 69).
- **N10.** The name a message was sent under at the time (entry 70).
- **N11.** Which of three technical reasons a position report was refused for: one sentence covers all three (entry 12).
- **N12.** That the server refused this device's identity when it connected: it is told as "The server closed the connection." (entry 23).
- **N22.** Each message's own id: the phone uses it to show a message once (entry 91).
- **N23.** The token a sender's phone made up for a message: every member's phone is sent it.

**Known to the server, never told to a phone**

- **N13.** That a person is being held and about to be moved, where to, and since when (entry 39).
- **N14.** The longest message the server accepts (T10): the app holds no copy of it and cannot warn before sending.
- **N15.** How many name changes a member has used, and how many are left (entry 74).
- **N16.** How many members a message was really sent to, and whether anyone at all was connected (entry 89).
- **N17.** When each member last reported: the phone is told live or away, and nothing else. When a member arrived in a room is recorded nowhere, by the server either.
- **N18.** How a room came to be: which members it started with, at what search distance it formed, at what distance each later member joined. The sandbox page shows these; the app and the protocol do not carry them.
- **N19.** People near a person who are in no room, or in another room, and how many people the server knows of at all (entry 34).
- **N20.** Every setting that appendix T marks "server": the phone is not told the hold, the windows, the distances or the limits.
- **N21.** What the server is and when it started: on the debug screen only. A room's start time is recorded so that a leaderboard of long-lasting rooms could be built; nothing is built (entry 108).

---

## D. Doubts

Each has both readings and where each comes from. Eleven were settled on 2026-11-14 by reading the code (D2, D3, D4, D5, D6, D10, D11, D13, D14, D15, D19) and two in part (D7, D12): each of those begins with what was settled and ends with what is still a decision and whose. The other six are as they were written.

**D1. Is a room a place, or its people?**
- Reading one: a room is a place, not a fixed set of people. The owner's decision of 2026-11-13, in the decisions record.
- Reading two: a room follows its people, not its spot: people who walk off together keep their room and can take over the room of people standing where they arrive. Spec 002, "Accepted for now", and the owner's "for now" of the same evening; the team brief was changed to say this too.
- Both lines stand in the decisions record. The second is marked "for now, to be revisited".

**D2. How far the room's size trails.**
- **Settled** by reading the code (2026-11-14): reading one holds. The number is refreshed with each report, every 30 seconds, but it is measured from where people stood at the server's last working-out before that report. So it can describe a person's own position up to about 60 seconds old, and another member's up to about 65. Reading two is true only of how often the number is refreshed.
- Reading one: it trails a person's own movement by up to two report intervals and a tick, about 65 seconds. Spec 003, "How fresh the number is".
- Reading two: it is at most one report interval old, 30 seconds. The decisions record, among the lead's defaults for the teammate's specs.
- Still a decision: none about what happens. Whether the number should be fresher is the owner's and Vrishin's to ask for; it would need news that the server does not send today.

**D3. "Within seconds" or "about a minute".**
- **Settled** by reading the code (2026-11-14): both hold, each for a different thing. A person with no room is placed at the server's next working-out, within about 5 seconds, unless the only people near them are being held (entry 37). A person already in a room is moved, or loses it, only after the one-minute hold. A person timed out after 30 minutes is taken out at the next working-out, with no hold. In every case the phone is told the moment the server decides. So "within seconds" is true of being placed from no room and of the telling; counted from a person's walking, a move takes about a minute.
- Reading one: what a person is told changes within seconds when they are placed in a room, moved, or left without one. The team brief, "Already built".
- Reading two: rooms change about a minute late, and up to two. Spec 002, "Accepted for now", and the team brief's own "A change of room takes about a minute".
- They may both hold, one counting from the server's decision and the other from the person's walking; no document says so.
- Still a decision: the hold and the rules for movement, which are the owner's (D16).

**D4. "Had the app open" or "last reported".**
- **Settled** by reading the code (2026-11-14): reading two holds. A person counts for 30 minutes after their last position report, and an app that is open with no position, or with no connection, sends none. What that means for such a person is entry 29a.
- Reading one: a person counts for 30 minutes after they last had the app open. The decisions record and the team brief.
- Reading two: a person counts for 30 minutes after their last position report, and an open app with no position sends none. Spec 001's "eligible" and spec 002's rule 2; the server does this.
- They differ for a person whose app is open and cannot report: no location, no position found, no connection. By the server they turn away after a minute and are out after 30.
- Still a decision: whether "had the app open" should be made true, so that an open app with no position still counts. The owner's.

**D5. What "no usable connection" means for sending and for asking for a name.**
- **Settled** by reading the code (2026-11-14): reading two holds. Sending and asking for a name are off only when the app does not know its server or the connection has stopped for good. What a person meets:

| How the connection stands | At the press | Ten seconds later |
|---|---|---|
| Connected | It goes at once. | It was answered long before. If the connection had died without the phone noticing, the person is told the "may or may not" sentence (entries 86 and 76), which is then true. |
| Connecting, or no connection | It is accepted and held on the phone. A message reads "Sending…"; asking for a name is off while the request waits. | If the connection came back in time, it was sent then, to the room the phone last knew (D10, case 3). If not, it is dropped unsent and the person is told the "may or may not" sentence, though it certainly did not go. For a name, no change was spent. |
| Open somewhere else, closed by the server, or no server known | Both are off. | Nothing. |

- A message or a request held on the phone is never tried again by itself.
- Reading one: a control that cannot work is off; asking for a name is off with no usable connection. The rooms notes, "What has gone wrong", and spec 004's "What is built".
- Reading two: only a connection that has stopped for good, or a missing server address, counts as unusable. While connecting, and with no connection for any length of time, a person can still send and still ask; each ends 10 seconds later as "may or may not". The app's own rules for sending and for asking.
- Still a decision: whether both should be off while there is no connection, or the sentence should say "not sent" when nothing left the phone. The default is the lead's and the word is the owner's; for the name control it is also Vrishin's, as the spec's author.

**D6. What ends as "closed by the server".**
- **Settled** by reading the code and the socket library the app uses (2026-11-14); not seen in a run. A server that stops, restarts or cannot be reached, and a network that drops, all end with the app trying again by itself. Reading one holds for restarts; reading two holds only for the last two rows.

| What happens | What the person is told | How it ends |
|---|---|---|
| The server is stopped, killed or crashes | "Connecting to the server…", then after 10 seconds "No connection to the server. The app keeps trying." | The app tries again, for ever. |
| The server restarts | The same, then "Connected to the server." | By itself: a report at once, "no room", then new rooms (entry 31). |
| The network drops | The same as a stopped server | By itself: the same room on return within 30 minutes, otherwise no room. |
| The server cannot be reached, or is not listening | The same as a stopped server | The app tries again, for ever. |
| The same identity connects somewhere else | "This user is open somewhere else, in another tab or on another device. Reload the app to use it here." | Stopped for good (entry 22). |
| The server refuses the device's identity | "The server closed the connection. Reload the app to connect again." | Stopped for good. It needs an app and a server of different versions, and a reload would be refused again. |
| A connection arrives while the server is closing itself in order | The same sentence | Stopped for good. The server as it runs today never closes itself in order; only its tests do. |

- A drop that the phone has not noticed can leave "Connected to the server." standing for up to about 45 seconds [PING].
- Reading one: after a restart people simply report again and get new rooms. Spec 002, rule 16 and case 23.
- Reading two: when the server closes a connection the app stops for good and tells the person to reload. The app's connection rules. The server test first given as evidence shows the close of a connection replaced by a newer one, which the app has by then been told as "open somewhere else"; it is no evidence for "closed by the server".
- Still a decision: none about what happens. Whether "Reload the app to connect again." is the right thing to tell a person in the two cases that are left, where a reload may be refused again, is a wording question for the lead and the owner.

**D7. Is an app in the background open or closed?**
- **Settled in part** by reading the code (2026-11-14): the app itself does nothing when it goes to the background. It does not close its connection, stop its reports or tell the server; it only reports at once on return (entry 27). If the connection went stale meanwhile, the socket library notices as that report is sent, connects again and sends it then. Read in the code and the library; not seen on a phone.
- Reading one: only while the app is open; nothing happens while it is closed. The team brief. Spec 002 says an open app is live and a closed one stops being live within a minute.
- Reading two: no document says what an app in the background is, and nothing has run on a phone. Whether such an app keeps its connection, keeps reporting and keeps receiving is not known.
- It decides whether a person who looks at another app for two minutes is shown as away and misses what was said.
- Still open: whether a phone keeps the app running, connected and reporting while it is in the background, which only a phone can show; and what an app in the background should count as, which is the owner's.

**D8. The location question.**
- Its words are the phone system's, and in the trial app the team uses, that app's; the app's own settings hold no text for it. Read in the app's settings; not seen.
- Whether the system asks again at the next opening after a refusal is the system's choice. Not seen.
- Not run on a phone or an emulator: the question itself, a refusal, a return to the app. The rooms notes say so.

**D9. The web version and a real position.**
- The platform notes say a phone's browser gives a real position only to a secure page, so over a plain local address the web version works with the made-up position only, and mark it "not checked here".
- If so, a person using the web version, which is the fallback for iPhones, meets the developer's made-up position as their only way in.

**D10. Can a person ever see "your room changed before the … arrived"?**
- **Settled** by reading the code (2026-11-14); not seen in a run. Both readings happen, and a message can vanish with no line left to say so.
  - Case 1, the server takes the message just before it moves the person: the message reaches the old room, the sender included. The sender sees "Sending…", then their delivered message, then the whole conversation goes with the move. No sentence.
  - Case 2, the server takes it just after, and the person was connected: the news of the move arrives first and empties the conversation, the line still sending included, so the refusal that follows has no line to show on. The person sees the new room with "No messages yet. Only messages sent while you are in this room appear here.", or "You are not in a room. A room forms when someone else with the app is near you.", and an empty place to write. Nobody received the message and nothing says so. On one connection the two cannot arrive the other way round.
  - Case 3, the person was cut off when they were moved, wrote while connecting or with no connection, and the connection came back within 10 seconds: the held message goes out ahead of the position report, to the room the phone last knew, and is refused. The person sees "Not sent: your room changed before the message arrived." or "Not sent: you are not in a room." on the message, until the report's answer brings the new room and empties the conversation: as long as reading the position takes, and longer if no position is found.
  - A request for another name goes the same three ways. In case 1 the name changes in the old room and a change is spent there. In case 2 nothing is said: the person has a new name from the move, and no word about their request. In case 3 "No new nickname: your room changed before the request arrived." or "No new nickname: you are not in a room." shows for the same short while.
- Reading one: yes. Spec 002 case 16 has a stale message refused for this reason, and the sentence exists for messages and for names.
- Reading two: as the app's message rules read, when the room changes every message of the old room goes, the one still sending included, so a refusal that arrives after the change has nothing left to show on; the same holds for a name request's sentence, which is shown only during the stay it was made in. It would show only if the refusal reached the phone before the news of the change.
- Read from the code; not seen in a run. Under reading two, a message sent just as a person is moved disappears without a word.
- Still a decision: whether a person should be told that a message sent around a move may not have arrived, and whether what they wrote should be given back to them. For the design round and the owner.

**D11. Is a message of only spaces empty?**
- **Settled** by reading the code (2026-11-14): reading one is what happens. A message of only spaces or line breaks is a message: the server refuses only a message of no characters at all, the app's sending is off only when nothing is written, and nothing trims what was written. So "Not sent: the message is empty." cannot appear from the app as it is.
- Reading one: a message is 1 to 500 characters, so a space is a message. Spec 002 rule 11; the server and the app both count it and deliver it.
- Reading two: nothing says it was meant. A name of only spaces is refused by the protocol; a message is not.
- Related: a person cannot send a truly empty message at all, since sending is off for one, so "Not sent: the message is empty." has no way to appear from the app as it is.
- Still a decision: whether that was meant, or whether a message of only spaces should count as empty. The lead's, as the author of spec 002, with the owner.

**D12. Whether a refused location is asked again within one opening.**
- **Settled in part** by reading the code (2026-11-14): the two readings say the same. The app asks once each time the room's own place starts, which is once per opening, and once more after "Try again" (entry 2a). A return to the app never asks.
- Reading one: only the first read, on opening, asks. The app notes.
- Reading two: each opening of the room's own place may ask, once. The rooms notes ("Each open() of the position keeper may ask… Proof: none").
- They agree for a plain opening; what counts as a new opening on a phone, after the system has put the app away and brought it back, is not seen.
- Still open: whether the system shows its question again after a refusal, and what a phone does after it has put the app away. Only a phone can show.

**D13. Are phones told of merges and splits?**
- **Settled** by reading the code (2026-11-14): reading two holds. Only the members who stay in a room are told who arrived, who left and how many rooms ended into theirs. A person moved in by a merge, and everyone given a new room by a split, is told only "you are in this room now". Nothing names a split. The team brief's sentence is looser than what is built.
- Reading one: every phone in a room is told who arrived, who left, and that another room merged into it; and for arrivals, leavings, merges and splits "the phones are already told; nothing is shown". The team brief.
- Reading two: only the members of the room that survives are told, as a count of rooms that ended into theirs. A person moved in by a merge is told only that they are in this room now. A split is not told as such to anyone: those who stay see members leave, and those who go are told they are in a room. The protocol and the server.
- Still a decision: what the room shows its members at these moments, which the team brief leaves open as a feature. Telling the moved people more would need a change to what phones are sent.

**D14. Can a person get their first name back?**
- **Settled** by reading the code (2026-11-14): reading two holds. No name is given twice in one room, to its first holder either, and nothing lets a person ask for an earlier name.
- Reading one: the name a member is first given stays reserved for them if they change it, "so it can be restored later". The teammate's spec 004, rule 2.
- Reading two: the reservation is built only as "nobody else in the room ever gets it". No name is given twice in one room, to the same member either, and there is no way to ask for an earlier one. Spec 004, "What is built", and the server's naming rules.
- Still a decision: whether getting the first name back should be built. Vrishin's to ask for as the spec's author, and the owner's to approve.

**D15. "Only messages sent while you are in this room appear here."**
- **Settled** by reading the code (2026-11-14): reading two describes what happens. The conversation lives only in the open app's memory: it starts empty each time the app starts, empties when the room changes, and nothing is fetched from the server, which keeps nothing. A member who closes and reopens the app sees none of what they saw before, with this sentence, which is then not true as worded.
- Reading one: the sentence is true: a person sees the messages delivered while they were a member and connected. Spec 002 rule 14.
- Reading two: a person who closes the app and reopens it is, by the server, in the room the whole time, and is shown none of the messages they saw before, with this sentence. Past 300 messages the oldest go with no sentence at all: this sentence shows only while there are no messages on the phone. The app's message rules.
- Still a decision: rewording the sentence. A wording question for the lead and the owner.

**D16. How rooms will work when people move.**
- The final rules for movement, and any change to how rooms are formed, are with the owner and not decided. "Majority stays" and the one-minute hold are a stand-in. Entries 39 to 48 describe the stand-in.
- Two trade-offs in how groups form were found by review and have not been put to the owner: a room can end up wider than the 1 km reach, and a person can be left without a room with a member of one in reach. Spec 001.

**D17. Which room survives a merge.**
- As built: the one sharing the most live members. Open with the owner: or the older one, which a leaderboard would reward. Spec 002, "Open questions". It decides which side of a merge loses its conversation and its names.

**D18. The app's name.**
- "Proximity chat" titles the room, from the wording module. "proximity-chat" is what the app's own settings call it. The project's own instructions say both are working names and the product has no name; the lead has asked the owner whether a name, a colour or a logo is fixed, and has no answer yet.

**D19. Is there a welcome?**
- **Settled** by reading the code (2026-11-14): reading two holds. Nothing happens at the moment of joining: the server marks the update as an entry, and the app does not read why an update came (entry 60). The count and the size are standing facts.
- Reading one: when a person joins a room, the app welcomes them with the member count and the rough size. The teammate's spec 003, rule 1.
- Reading two: there is no welcome message and no moment of joining; the count and the size are standing facts about the room that are there for as long as the person is. Spec 003, "What is built".
- Still a decision: whether a moment of joining is wanted. Vrishin's as the spec's author, and the owner's.

---

## U. Suspected, not confirmed

Things the cross-check of 2026-11-14 suspects and did not confirm. Each says what would confirm it. Nothing here should be designed on until it is confirmed.

- **U1. People standing together may not be read as together.** The app asks the phone for a position good to about 100 m [LOCATION_ACCURACY], and people count as together within 50 m [LINK_DISTANCE]. To confirm: two real phones side by side, indoors and outdoors, watching whether they share a room.
- **U2. A link may open the page of entry 2b on a phone.** A link that begins with the app's own scheme and names no page of the app may show the routing library's not-found page. To confirm: open such a link on a phone that has the app.
- **U3. The browser tab may not be named "proximity-chat".** In the web version the tab may be named after the page's route instead (S96). To confirm: read the tab's title in the web version, or trace it in the routing library.
- **U4. The "refused" of entry 9 may not show on a phone while its question is up.** It depends on whether the app's timer runs while the system's location question is on screen. To confirm: leave the question unanswered for more than 30 seconds on a phone and read what the app says.
- **U5. In D10's case 3 the refusal may never be seen with a made-up position.** The report's answer follows so fast that the sentence may not be painted. To confirm: in the web version with a made-up position, cut the connection, have the person moved, and send within 10 seconds of the connection's return.
- **U6. A person in a hidden browser tab may flicker to away.** A browser slows the timers of a tab that is not in view, so its reports may come late. To confirm: leave a tab hidden for several minutes and watch how another member sees that person.
