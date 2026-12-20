# Specs

- `SPEC-FORMAT.md` is the shape a teammate's feature spec takes. It is function only, and comes with instructions a teammate can paste into their own LLM.
- `../TEAM-BRIEF.md` is what teammates read first: the idea, how rooms work, what a feature can count on, and how to choose one.
- `000-foundation.md` is the shared base, built first. It is the lead's.
- `001-room-clustering.md` is the core calculation. It is the owner's, and it is longer and more exact than a feature spec needs to be.
- `002-core-loop.md` is the least that makes the app a chat: rooms that last, and messages. It is the lead's, from the owner's answers.
- `003-room-welcome.md` tells each member how far their room reaches from them, as the room's rough size. It is Vrishin's, cut to its welcome half by the owner.
- `004-room-names.md` is the nicknames the server gives each member of a room. It is a teammate's (Vrishin), built in part: its first section says what is built.
- `005-room-polls.md` lets a member ask the room a question with a few answers, and the room vote on it. It is a teammate's (Ethan), revised with his answers; each changed line says whose the change is.
- `006-cuss-filter.md` hides listed words in what one person reads, on their own phone, while their filter is on. It is a teammate's (Ethan). Its list is generated into the app from the file it names, by `scripts/cuss-list.ts`.
- `007-send-limit.md` refuses a member's message as too fast once they have had so many delivered in a short time. It is the lead's, for the owner, built to its cut line: the refusal does not yet say how long to wait.
- `008-rough-positions.md` treats a reading the phone itself says is rougher than a limit as no position, on the phone alone. It is the lead's, for the owner, revised after an intake review; each line is marked with whose it is. Built: its least version, rules 1, 2 and 4, with rule 5 and the made-up figure of rule 6; rule 3 waits for a real phone.
- `009-voice-memos.md` lets a member send the room a voice memo of up to 30 seconds, which each person plays with a tap. It is a teammate's (Vrishin), whole; its first section has the author's answers and the lead's defaults.
- `010-silence-a-person.md` lets a person stop seeing what one member writes and says, with nobody told. It is the lead's, for Vrishin.
- `011-nobody-near.md` tells somebody with no room roughly how many people with the app are in their part of town. It is the lead's, for Vrishin.
- `012-shout.md` lets a member say one short thing that every room near theirs hears. The idea is Ethan's; the spec is the lead's. It is off on a published server.
- `013-pause.md` lets a person leave every room without closing the app. It is the lead's, from the first owner's decision.
- `014-room-call-signs.md` gives each room a name such as "Kilo 7". It is the lead's, from the first owner's choice.
- `015-reactions.md` lets a member press and hold a message and give it any emoji, with the three most used shown under it. Vrishin's; the spec is the lead's.
- `016-wave.md` lets a person say hello to the room with one press. It is the lead's, for Vrishin.
- `017-room-pulse.md` tells whoever comes into a room how much was said in it lately. It is the lead's, for Vrishin.
- `018-light-up.md` turns the screens of everyone who says yes one colour for a minute, so that a room can find each other. It is the lead's, for Vrishin. It is off on a published server.
- `019-ready-made-polls.md` gives the page for asking a poll five that are already written. It is the lead's, for Vrishin.

A spec is numbered when it lands. Two branches that meet on a number: the later one takes the next free number.
