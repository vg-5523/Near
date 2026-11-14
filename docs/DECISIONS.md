# Decisions

What has been decided, by whom, when, and how far it reaches. Read this before assuming anything about the product or the stack.

- **The owner's** decisions stand until the owner changes them. Do not ask again.
- **Carried on from** means the lead proposed it in the design conversation and the owner built on it without objecting. It was never put to the owner as a yes-or-no question, so treat it as likely but not confirmed.
- **The lead's defaults** were chosen by an agent so that work could continue. The owner may overturn any of them. A spec's author may overturn a product default that concerns their own feature. Nobody else changes a process or stack default.
- **Open** items wait for the person named.

Add a line when something is decided. Say who, the date, and whether it holds for one feature or from now on. Something a person said in passing that was not a decision is written as "not a decision".

## The owner's (2026-11-13)

**Product**

- The app is a mobile chat app that places each user in a room with the people physically nearest to them.
- A room is a place, not a fixed set of people.
- Rooms should be active, and after that people should be near each other, in that order. A room's area may only expand so far.
- A natural gathering is one room: 200 people congregating belong in one room. This replaced the first idea of a fixed number of nearest users.
- The minimum room size is 2.
- A user counts for 30 minutes after they last had the app open.
- The room clustering is worked out before any other feature.
- The app stays light, and everything revolves around the core idea.

**The team and the day**

- The build has one day. Wasted time is the main risk.
- Each teammate chooses one feature to design in detail, refines its spec with their own LLM, and hands in the finished spec.
- Specs are function only at first, with no interface design.
- The owner's own role is refining the app's main function and keeping the work on track.
- The agent implements each spec and fits it into the existing app.
- The format of a teammate's spec may be updated over time.

**How the project is built**

- The agent-driven process is adapted from the owner's NoDriver and Chromium projects. The code review rules are borrowed, and the code style rules are translated.
- Development happens on Windows. Testing happens on teammates' own Android phones and iPhones.
- The owner is open to renting a Mac or similar if developing on Windows proves difficult.
- The stack is the lead's call. The owner delegated it and will approve what the lead proposes, on condition that it is thought through.
- A friend's Mac is available for the owner to plug a phone into, from 2026-11-14 and not before.
- The hackathon has started, and the lead makes the first commit when it needs to (said the evening of 2026-11-13).
- On the first night the team is at the venue and the owner works on this desktop over a remote connection, so no phone is on its network. From "tomorrow", which starts when the owner says so, the team works in the room where the desktop is.
- **Approval:** a whole feature needs the owner's approval before it goes in. A minor change to an existing feature, and a fix, do not.
- **Majority stays:** until the rules for movement are designed, a recalculated group is the same room, and keeps its conversation, if more than half of that room's members are still together (`docs/specs/002-core-loop.md`).
- **The hold:** a user already in a room changes room only once the change has lasted about a minute, so that wobbling positions do not flip rooms (the evening of 2026-11-13).
- **A room follows its people, for now:** people who walk off together keep their room, and can take over the room of people already standing where they arrive. To be revisited with the rules for movement (the evening of 2026-11-13). Narrowed on 2026-11-14 by the older-room rule: they take that room over only when their own room is the older one; otherwise they are moved into it.
- An idea, not yet a decision to build: a global leaderboard of the longest-lasting rooms, as a reason to open the app.
- The lead may commit docs-only changes straight to `main`, from now on (2026-11-13, in answer to the lead's question). Markdown is outside the gate, so such a commit cannot fail a build.
- Spec 001 and spec 002 may land (2026-11-14, said once, for those two). Both landed that day. Nothing had run on a phone or an emulator when they did.
- Messages to the owner are short, with a few questions at a time. The lead keeps its own queue of what it needs to ask, and asks from the top. Since 2026-11-14 that queue is the owner's review page; "Open" below says where.
- The owner's global rules apply here as everywhere, including the model floor for every agent and review by a different, stronger model. They are not defaults and no teammate's request changes them.

## The owner's (2026-11-14)

Said in the lead's thread, about three specs a teammate, Vrishin, handed in through the owner.

- **Who the app is for:** people of 14 to 22, people in school. Nothing in it should turn them off.
- **The summary of unread messages by an AI is dropped** from "Room welcome and activity summary". The welcome half is built.
- **Generated names are approved to build** from "Room-only member labels": a name the server gives, unique in the room, new in each room. Its custom names, its automatic moderation and its flagging are not built; the lead sends them back to Vrishin to define (the lead's reading of "generated labels is solid").
- **A phone may be told how far its user is from the farthest member of their room,** as a rough number with no direction. In the app it is framed as the size of the room, so that people read it as that and not as one person's distance.
- **The lead keeps the team brief and the spec format up to date,** when it judges it useful, from now on (2026-11-14). What it writes there is the lead's unless a line says whose it is; version 2 of the format is the lead's, from what the first three specs got wrong.
- **Node may be updated by the lead** ("You can update. If it needs me I can too.", 2026-11-14, said once, for this update). What the lead did with it is under its defaults below.
- **Whether positions are snapped to the privacy grid before rooms are formed, and the size of the privacy square, are left to the lead** (2026-11-14: "Still your call either way" and "Your call. Whichever you think makes the app better"). The lead's two calls are under its defaults below.
- **The Chromaphore plugin's browser is an installed one and ready to use** (2026-11-14), so the lead's browser trials use it, and the rule about a browser started from the Chromium out directory does not apply to it.
- **Spec 003 and spec 004 may land** ("Land em and I'll test them after I get back from the dining hall", 2026-11-14, said once, for those two). Both landed that day. When they did, neither the owner nor Vrishin, their author, had tried them, nothing had run on a phone or an emulator, and the word lists of spec 004 had not been read by a person of the app's age range.
- **The app's look is redesigned by the process of the owner's NoDriver redesign** (2026-11-14: "start improving the UI", "look at the early transcripts of [that thread] to see how I decided on a good UI for NoDriver. We'll use the same process here"). As the lead reads that thread and the owner's `ui-work` skill: a design brief and an inventory of what a person can do come first; then the structure; then the landing page in two or three directions with made-up data, shown as pictures, of which the owner picks one, mixes them or stops; then a foundation and the real page. Each phase ends with the owner, and today's screen is not a design reference. Its documents are in `C:\Users\leofo\plans\proximity-chat\ui\`.
- **Vrishin is told that his first spec, "No-room status and automatic room update", is already built, and is asked to try it** ("Yeah treat it as settled", 2026-11-14).
- **When rooms merge, the older room survives** (2026-11-14: "The older one survives. Old rooms will be something of value"). It replaces spec 002's rule, under which the room sharing the most live members with the combined group survived.
- **The look must be new, not a copy of the apps the owner likes** (2026-11-14). They like using Discord, Instagram, Snapchat, YouTube and Spotify, and: "I don't want to just copy existing designs. This design should be refreshingly new but still usable." Hard rules, in their words: "absolutely no emojis in the UI (users can still send them though)", and "Avoid using designs that are considered common with vibecoded apps", which the lead may research. The redesign of their own NoDriver app is the kind of creativity wanted, not a thing to copy: "There's a lot of fun little quirks like abstract icons for conversations and full credit card displays in profiles. Don't copy that but be creative in a similar way. Don't be afraid to mess up."
- **The name is open between Blip and Proximity Chat, leaning Blip. No logo is designed yet** (2026-11-14): "Keep that open for whenever we decide. The rest of the app can be designed without it and we'll base the logo on the styles in the app."
- **A person with no room gets an honest line for now** (2026-11-14). Planned for later, not decided in detail: player-against-player minigames in the chat, which a person might practise while they have no room; and telling a person with no room where the nearest group is ("I think it'd be cool"), which the lead takes as a feature to specify, with its questions about what it gives away.
- **What the owner is to look at for the app's look goes on a review queue page, not into the lead's thread** (2026-11-14: "can you put together a queue like the on in C:/Users/leofo/plans/ui-redesign/phase3/pictures/index.html? … It's basically a way to minimize clutter in this thread"). The page is `C:\Users\leofo\plans\proximity-chat\ui\phase3\pictures\index.html`, built by `py -3 -I C:\Users\leofo\plans\proximity-chat\ui\phase3\make_gallery.py` from `queue.json` beside it, after the NoDriver redesign's script. Each item is one thing to look at or one pick to make; an answered item is taken out; the thread gets one line saying the queue changed.
- **A way for a server feature to follow rooms has landed** (the lead's, 2026-11-14, `34af741`), because about half of Ethan's specs need it and it is built once, first. A feature reads a room as a phone is told it, is told who moved and which rooms ended into which, hears that a message was delivered but never its text, sends its own events and sets a timer; no position, hold or other person's user id comes out of it. On the app a feature's state is kept by room. It was designed, checked against the code, built, reviewed and re-checked; it ran in tests only, and nothing a person sees changed. How to use it is in `docs/zones/rooms.md`. Not in it: a way for a feature to stop a message being sent, which reporting's mute would need.
- **Specs are read by agents the lead starts, not by the lead** (2026-11-14: "You're gonna need to start deploying agents to review specs instead of doing it yourself"). How is in `docs/SPEC-INTAKE.md`. The first list taken in this way is Ethan's, 20 specs handed in that day; the file and its reviews are in `C:\Users\leofo\plans\proximity-chat\specs-intake\ethan-01\`.
- **Accounts are no longer ruled out** (2026-11-14: "Yeah accounts are no longer ruled out because we really like the points idea"). Nothing of accounts or points is specified as accepted or built yet; Ethan's specs for them are in intake. Private messages were asked about in the same breath and not answered: the brief's "does not fit" stands for them until the owner says.
- **An outside SMS service for accounts may be paid for, within 80 US dollars for the whole hackathon, shared by the team** (2026-11-14: "That's fine as long as it's not mad expensive. We can budget $80 for this hackathon collectively"). Said for this one use. Creating the service's account, paying and handing over its key are a person's to do; the lead spends nothing and holds no key until the owner gives one.
- **A store rating does not change who the app is for** (2026-11-14, on a teammate's claim that the owner had accepted an 18+ rating for a card game played for points: "I'm not even sure if this really would make the app 18+. Even if it did, that does not change the target audience. Kids download apps that are rated above their age all the time"). So the claim was not the owner's as written; the app stays for people of 14 to 22, and games played for points are not ruled out by a rating. Whether points can ever be bought, cashed out or given to another person is not decided, and is what the lead holds to until it is: none of the three (the lead's default, 2026-11-14).
- **Voice in a room is voice memos, not a live call and not hold-to-talk** (the owner with Vrishin, 2026-11-14, told to the teammate desk: "I talked to vrishin over the phone and we decided on voice memos instead of walkie talkie. May be describing the same thing but I'm talking the feature most chat apps already have"). So a recorded message that sits in the conversation and is played by tapping. Vrishin writes the spec; none has arrived. What was checked by reading only, the same day: Expo's page for this SDK says its audio recorder is included in Expo Go, and the package is not installed; recording and playing on a real phone, a clip recorded on one platform playing on another, and recording in a phone's browser over a plain local address are not verified.
- **The older-room rule lands** (2026-11-14: "We land the old room rule"), with the five results the lead had put to the owner accepted for now: size does not count; one member within reach can bring a whole group into an old room; a small old room whose members all have the app closed loses to a younger room with live members standing with it; the majority of a younger room that walks into an older room is moved into it; and people who left a room first are moved back when most of those left behind follow them. To be looked at again when points and leaderboards are designed (the lead's note). Landed the same day as `9d9c5d2`, after a review that found no bug; it ran in tests only.
- **An account needs a phone number** (2026-11-14: "No accounts without phone numbers"), against the lead's recommendation to hang points on the identity a phone already has. So accounts go through an SMS code, within the 80 dollars already approved. The owner asked again later the same day ("It sounds like we don't necessarily need them and that local storage on the app works fine to persist a user's local 'account'. Does that sound correct?"), and the lead answered that it does for the hackathon, at the cost of recovery and of one person being able to make several accounts. That was a question, not a new decision: this entry stands until the owner picks on the review queue, where the two are set side by side, and nothing is built on either until then.
- **Points cannot be bought and cannot be cashed out** (2026-11-14: "There is no cashout and they cannot be bought"). Whether points may pass from one person to another was asked again, plainly, and answered the same day: "Yes points may pass from user to user through the games ethan designed." So a stake in a game moves points from the loser to the winner. As the lead reads it, that covers the staked games in Ethan's specs and his betting on polls, and does not cover a plain gift from one person to another, which nobody has specified. The rest of how points work (how they are earned, what things cost, the amounts) is Ethan's, as the author.
- **Questions are put to the owner on the review queue only, never in the lead's thread** (2026-11-14: "I will no longer address any questions written here. Only in the index website. The site should give me enough info to allow me to make a decision for each question. Make sure the backlog of questions is filled into the site so nothing is lost"). Each item there carries what is needed to decide it without opening anything else: what it is, why it matters, the choices and what each leads to, and the lead's recommendation. The thread gets a line when the queue changes.
- **The layout of the page is settled; its look is not** (2026-11-14, on round 1's pictures). The transcript is Stream's, one column ("I prefer stream but just for the transcript"). The top bar is Bubbles', made more compact ("I prefer the top bar design in the Bubbles render but it could definitely be a little more compact. You can keep a similar layout"). The notice for a change of room is Signal's compact card that can be closed ("Render c is best in principle. Very compact and to-the-point. Nice that you can close it too"). On the look: "We also would like to see some renders with no color (or very little)", and "I still feel like this app looks like AI slop unfortunately. It's probably related to the color scheme and button styles. I'd like to see some seriously different renders from now on. We haven't honed in on a design langauge yet."
- **Shout is in** (2026-11-14: "Shouts are a great idea"), Ethan's message that is heard by rooms near the sender's. The lead builds it with two guards of its own, recommended on the review queue and open to the owner: no name is shown outside the sender's room, and its reach is measured through the privacy squares the room's size already uses.
- **A message tag may not expose a person's name without their consent** (2026-11-14: "I agree we should drop the ones that expose names without consent. With consent I think it's fine", and where asking first would defeat a tag's point, "we'd just drop them"). The lead's application of that rule to Ethan's list, given to the owner the same day and open to them: Crush stays only as a message aimed at a member of the room by their room name and shown once they accept, never with a typed name; Confess stays, since it is about the sender; Hit me up stays as an open invitation answered in the room; Spill is dropped, since gossip is about someone who is not asked; Drip check is dropped until messages can carry a picture, since with consent it can only be about the sender's own look. Nothing stops a person typing a name into an ordinary message; the rule is about what the app invites. A second rule from the owner the same day: "If any tags can achieve the same functionality as a chat message, they should probably be dropped as well." As Ethan's spec stands, a tag is only a label on a message and does nothing a message cannot, so by this rule a tag is kept only where it is given something of its own to do, and which those are is Ethan's to propose. The lead's reading of the candidates: Crush as rebuilt (it asks a member first); a lost item or a heads-up that stays visible to people who arrive later, since a newcomer sees nothing said before they came; praise aimed at a member, who is told. The rest are labels.
- **A person with no room may be told about people further away only as counts in large fixed squares** (2026-11-14: "I agree", to the lead's recommendation on the review queue). That covers Ethan's no-room radar and the owner's own idea of telling a person where the nearest group is: never a distance or a direction worked out from where people exactly are, because a made-up position could then be used to find a person who is alone.
- **An activity cannot span more than one room** (2026-11-14, in answer to which room inherits what an ended room held: "I've decided activities can't span multiple rooms, so ethan needs to redesign around that"). So a poll, a game, a table or a thread lives in one room and is never carried into another or shared between two. As the lead reads it, it does not touch what belongs to a person and must follow them (a balance of points, a badge, a mute), nor Shout, which is one message heard by several rooms and holds nothing afterwards. Still open, on the review queue: whether an activity ends when its room ends in a merge even though everyone in it lands together in the room that survived, or follows them there.
- **A merge joins conversations** (2026-11-14, picked on the review queue from three choices, after the owner asked what rules would make keeping a conversation alive "as fun and fair as possible"). Everyone keeps the conversation on their screen and it carries on, with one line marking the moment; everyone keeps their name unless someone in the other room already has it, and only those few get a new one; the merged room carries the older room's age. It replaces the rule that the people of the room that ended are newcomers with an empty conversation and new names. A person who walks away to a different room is still moved as before.
- **A room whose members all have the app closed no longer loses a merge** (2026-11-14, on the review queue: "Drop it"). The lead's default of that morning is withdrawn: when rooms meet, the older age carries on, whoever is live. With conversations joined, nobody present loses anything by it.
- **An activity whose room is absorbed in a merge follows its players** (2026-11-14, on the review queue: "It follows its players"). If everyone in a game, a poll or a table lands in the same room, it carries on there; it ends only when they are no longer in one room. It still never spans two rooms.
- **An account is the identity the phone already has, for now; phone numbers later if wanted** (2026-11-14, on the review queue). It replaces "No accounts without phone numbers" of earlier the same day. Nothing is bought or set up and no phone number is held. Accepted with it: an account cannot be recovered on a new phone, and one person can make several, which matters because points pass between people. The server has to keep points where a restart cannot lose them. The 80 dollars for a text-message service stay unspent.
- **Reporting for the hackathon is the vote, plus a block that one person applies alone** (2026-11-14, on the review queue). Ethan had taken the same recommendation in his reply. Nobody reads reports; that is for after the hackathon.
- **The page for Ethan was to be held until he finished rewriting** (2026-11-14, on the review queue), and his reply arrived at the same moment: he answered the first version's 31 questions, dropped Question of the day and Reaction race, attached his word list for the cuss filter, and proposed typed tags, a whisper in place of private threads, and telling people which limit stopped them and for how long. His reply is in `C:\Users\leofo\plans\proximity-chat\specs-intake\ethan-02\`.
- **Typed tags are in, and the fixed list of tags is out** (2026-11-14, on Ethan's proposal that a member types their own tag on a message, and on the lead's note that such a tag is only a label: "It's decorative, which still counts for something imo. The old tags list was a little too much though for the value they provided"). So the earlier rule of the same day, that a tag doing only what a chat message does is dropped, does not apply to a typed tag. As Ethan proposed it: one tag per message, up to 20 characters, refused when it contains a word on his cuss list. The lead's reading of what is left of the names rule: with no fixed Crush tag the app no longer invites a name, and a typed tag is free text like the message itself, so nothing checks it for names; the rebuilt Crush with its private ask is not built unless Ethan asks for it.
- **Shout's two guards stand** (2026-11-14, on the review queue: "Both guards stand"): no name is shown outside the sender's room, and its reach is measured through the privacy squares.
- **A person with no room is told about people further away by squares of about 3 km on a side** (2026-11-14, on the review queue).
- **The blackjack table is in, played for points** (2026-11-14, on the review queue, asked whether the answer on points covers a game played against the app, where points pass to and from the app and not between users). The reviewer had recommended against it.
- **No private messages between two members for the hackathon** (2026-11-14, on the review queue: "Not for the hackathon"). Answered on the item as it stood before Ethan redrew his private threads as a whisper; the lead takes it as covering the whisper, which is the same thing with conditions, and Ethan is told so.
- **The smaller calls on Ethan's specs are accepted as recommended, with one change** (2026-11-14, on the review queue: "Accept all seven recommendations", with the note "Do chess first though, not checkers. I'd lean heavily on open-source impls of these games so you can knock them out quickly"). So: Vrishin's built welcome stays, and the room's age goes into the arrival moment the new look draws; after a merge the room that survived keeps its own regular; polls are built though nothing can take one down, which goes on the list to fix before real users; Crowd pulse is last of its group and dropped if time is short; the cuss filter is described as a preference about what a person sees and never as a protection; chess is built before checkers. The line on Reaction race is moot, since Ethan dropped it. **Open-source implementations of the games may be used:** a library for a game's rules is a new dependency, which the lead orders on its own small branch first, after checking its licence.
- **None of the five things Ethan's specs marked as the owner's decisions was the owner's** (2026-11-14, on the review queue: "None of them was mine"). So each is Ethan's own proposal, his to set as the author: a person with no room cannot shout; nobody is asked their birth year, so adults and under-18s are not kept apart; a mute outlasts a server restart; the numbers (a 15-minute mute, five votes before a bet pays, 1,000 points at sign-up and 200 a day, two minutes before a closed app loses a game, a five-minute chess clock, six seats at the card table). The fifth, who writes the daily questions, is moot: Ethan dropped Question of the day. The lead's defaults where a builder needs one before he says: a mute does not outlast a restart, since nothing else does; the rest as he wrote them.
- **A person is recognisable from one room to the next only if they switch it on** (2026-11-14, on the review queue). By default a person stays new in every room, name and mark alike. Badges stay hidden until a person turns them on, and a board lists only those who chose to be listed, by order and a rough tier, not an exact score.
- **A person moved to another room while typing keeps the half-written message, and Send works at once** (2026-11-14, on the review queue).
- **When a person is moved without a merge, the old conversation is gone, and the page says so** (2026-11-14, on the review queue).
- **The app is used upright only** (2026-11-14, on the review queue: "Upright only. Sideways is extra work for almost no benefit"). **A person will be able to choose a theme** ("Yes the user will be able to choose a theme. Themes have no been created yet. They will be one of the last steps in the UI design"). So the lead's call that the app has no switch and only follows the phone's light or dark setting is replaced: themes come near the end of the design work, and until they exist the designs are drawn in one light and one dark appearance. The lead's other two calls stand unanswered-against: the app is silent, and a moving "waiting" mark appears only after about a second.
- **An exact half-and-half split keeps the room with one of the two halves, chosen at random** (2026-11-14, on the review queue: "A half-half split would just choose randomly which group to keep the convo with. That way the other group could rejoin the convo in theory"). It replaces the stand-in that an even split ends the room and loses its age. The other four stand-in rules for a room dividing stay for the hackathon: the larger part keeps the room; a change of room takes about a minute; people with the app closed do not count when a room divides; people who left can be moved back when most of those left behind follow them. On "rejoin in theory": yes, as the lead reads the rules, since the room and its age go on with one half, and when the halves come together again the older room survives and the other half joins it; what they do not get back is what was said while they were apart, since a phone holds only what it saw.
- **Messages between the owner and teammates go through a thread of their own, the teammate desk** (2026-11-14: "Create a separate thread that will receive and respond to messages between teammates"). It reads what a teammate wrote, says what to make of it against the brief, the spec format and this record, and drafts the owner's reply. It builds nothing and reviews no spec: a spec it receives is saved under `C:\Users\leofo\plans\proximity-chat\specs-intake\` and handed to the lead in one line, and so is any decision the owner makes there.
- **Gamifying the app is discussed by the owner in a thread of its own** (2026-11-14), started by the lead at their request. A teammate is working on a point system, "kinda like twitch bits", with points to spend on activities and to wager; there could be a leaderboard for most points and for the oldest rooms. Nothing of it is decided or built.

## Carried on from (2026-11-13)

- The order of priorities: the reach limit, then the activity minimum, then proximity.
- Groups never recruit: users without a group widen their own search.
- No ceiling on a room's size for now.
- A user's position is the last one reported while the app was open, and the app asks only for the "while using" location permission.
- The clustering is a pure calculation, separate from the step that matches its result to existing rooms.
- What happens when people move is decided after the calculation has been built and watched in a sandbox.

## The lead's defaults (2026-11-13)

**Product**

- `LINK_DISTANCE` 50 m, `REACH_LIMIT` 1000 m, `WIDEN_FACTOR` 2: starting guesses.
- The widening search measures to a group's founding members only; ties go to the lower id; the output has a fixed order.
- In `docs/TEAM-BRIEF.md`: what a feature can count on, the list of open questions offered as features, and the examples of what does and does not fit.
- "proximity-chat" as the name of the folder and the project. The product has no name.

**Stack** (decided by the lead under the owner's delegation, 2026-11-13)

- TypeScript in strict mode everywhere, in one repository with npm workspaces.
- The app: Expo on the SDK that the App Store's Expo Go supports, with Expo Router. It runs in Expo Go on every phone and as a web build. No Mac is needed for this.
- The server: Node, state in memory, speaking socket.io. It was chosen over plain WebSockets because it reconnects by itself, confirms each message, and falls back to plain HTTP requests on networks that block WebSockets, which a venue's network may. Plain WebSockets are the fallback if it fails on a real phone.
- The sandbox: a Vite page that imports the clustering code.
- Incoming messages are validated with one schema library, shared by both sides. Tests run on Vitest.
- No rented Mac. The friend's Mac changes nothing on the first day; later it could put a build on an iPhone that uses libraries Expo Go lacks.
- Reasons and limits are in `docs/PLATFORM.md`. Each choice is checked on a real phone before work is built on it.
- The workspaces are named `@proximity/shared`, `@proximity/server`, `@proximity/mobile` and `@proximity/sandbox`. The scope follows the working name and changes with it.
- `packages/shared` is consumed as TypeScript source, with no build step: Node, Vite, Vitest and Metro each load it through the workspace link.
- TypeScript is pinned to the version Expo SDK 58's own project templates use.
- The sandbox is plain TypeScript on Vite, with no interface framework.

**Process**

- The foundation is not a feature, so it lands after its review without waiting for the owner, who is told when it has. This is the lead's reading of the owner's approval rule.
- A minor change or a fix lands after its review. If it changes something the feature's author would see, the author looks first.
- In `docs/specs/002-core-loop.md`: random nicknames, no messages kept, and every setting except `ROOM_HOLD`. Which room survives a merge was the lead's default here until the owner decided it on 2026-11-14.
- A teammate sends the owner one sentence before writing a spec.
- "Small" is the default size for a spec, and stewards are consulted only for larger ones.
- A function-only spec gets the plainest interface that exposes the function, built from the foundation's components.
- Docs carry who decided a rule and when; code comments carry no dates or names. The owner's NoDriver repository bans dates in its docs, and the owner's global rule asks for dated attribution. This project follows the global rule in docs.
- Slots and ports as in `docs/PARALLEL.md`; at most two emulators on one machine; hub files limited to manifests, the lockfile, configs and the tokens file.
- The foundation is split so that the clustering can start after its first part.
- The foundation's second part is built as two branches, the tools for parallel work and the server and app skeletons, so that the land script and the slot tool land first.
- Markdown is outside the format check, so that a doc edit by a person, or by a session that does not run the gate, can never fail it.
- The 150-line limit on a function does not apply in test files.
- Where a relative import carries `.ts` and where it does not: `docs/CONVENTIONS.md`, section 1.
- `npm run setup` is registered with T3 Code as this project's script that runs when a worktree is created (the lead, 2026-11-14, as the foundation's spec asks). The first worktree made after that, on 2026-11-14 for a delegated builder, arrived with no `.env` and no `node_modules`: the script had not run, and the builder ran `npm run setup` itself. Why is not known; it may run only for a worktree a person makes in T3 Code. So a builder runs `npm run setup` on arrival, which does nothing when it has already run.
- The foundation's emulator parts are not built: handing out emulator serials, and starting the app on a chosen emulator. Nothing on this machine could run them. They are built once the Android SDK is installed.
- A run of the gate that dies with the Node 24.15.0 fault is run again, by hand, and nothing in the gate or the land script retries or tolerates it (2026-11-14, until the system's Node is updated). Since the second copy of Node was added that day, the lead and every builder run the gate with `C:\Users\leofo\tools\node24` first on the path, where the fault does not occur (`docs/KNOWN-ERRORS.md`).
- What a review leaves recorded and unfixed is built afterwards as small branches of its own, each through the pipeline, and lands after its review under the owner's rule for a minor change and a fix (2026-11-14). The lead told the owner it would spend the night of 2026-11-14 on these, there being no third spec; the owner had gone to sleep and had not answered, so this is not the owner's decision.

**Left to the lead by the owner, 2026-11-14**

- **Positions are not snapped to the privacy grid before rooms are formed, for now.** Rooms are formed from exact positions, so who shares a room changes at exact distances, and a person with a modified app, or with the app's own made-up-position screen, could place another member to within metres by watching the room change. Snapping every position to the grid would close that, and would cost the rooms their accuracy: with 100 m squares two people 5 m apart across a square's edge count as 100 m apart and miss the 50 m link, so one crowd can split along grid lines, and widening the link to cover neighbouring squares makes a room of people up to about 280 m apart; small squares keep the rooms and protect little. For a one-day build whose users are the team, the rooms matter more. It is the first thing to settle before the app has real users, with taking the made-up-position screen out of a release build. Found by two reviewers reading the grouping code, not confirmed by a run.
- **The privacy square stays 100 m.** It is one server setting, `PRIVACY_CELL_M`, and it only makes the room's rough size coarse: two people 20 m apart were told 100 m and 50 m. A server started with 50 gives sharper numbers with no change to the code.
- **Node: a second copy, not a replacement.** The system's Node is the installer's, in `C:\Program Files\nodejs`; replacing it needs an administrator and every running Node program closed, which would stop other sessions' work. So the lead put Node v24.22.3 from nodejs.org, its checksum matched against the published list, in `C:\Users\leofo\tools\node24` (only `node.exe`; the whole release is beside it in `C:\Users\leofo\tools\node-v24.22.3-win-x64`), and runs this project's gate and landings with that folder first on the path. npm stays the system's. Eight runs in a row of the whole suite, 922 tests each, passed on it with no crash, where about one run in three had died on 24.15.0. The system's own Node is still 24.15.0: see the owner's queue.

**The teammate's specs** (the lead's defaults, 2026-11-14, each open to the owner and to Vrishin as their author)

- The rough distance is rounded up to the next 50 m, counts every member of the room, live or not, and is refreshed with each room state a phone already receives. It can be about a minute behind a person's own walking: up to two report intervals and a tick (`docs/specs/003-room-welcome.md`, "How fresh the number is").
- A generated name is two words, an adjective and an animal, with a number added only when no free pair is found. A member may ask for another name three times in one room. The word lists follow the rules in the name research the owner asked for: adjectives of mood and energy only, no colours, nothing about looks, body, brains, age, gender or money, no slang; animals that are well known and are not used as insults. The owner has read the recommendation and has not yet said yes or no to it.
- The wire and the code keep the word "nickname" for what Vrishin's spec calls a label.

**The app's look** (the lead's, 2026-11-14, each open to the owner)

- The three directions of the redesign's third phase are drawn as plain web pages outside this repository, in `C:\Users\leofo\plans\proximity-chat\ui\phase3\mockups\`, limited to what React Native can draw. A gallery inside the app was designed first and checked: it would have taken an afternoon before a designer could start. The direction the owner picks is built for real in the app afterwards.
- All three directions use one set of words. The app's own sentences are drawn as they are; states the app has no sentence for use the lead's list in `C:\Users\leofo\plans\proximity-chat\ui\phase3\words.md`, written for the pictures only. The wording is rewritten once a direction is chosen.
- The lead's other calls on the look (light and dark following the phone, the system's typeface, silence, no emoji in the app's own words) are in `C:\Users\leofo\plans\proximity-chat\ui\phase1\brief.md`, under "Calls the lead made".

**Left out of the translation, on purpose**

From the owner's NoDriver and Chromium rules, these were not carried over, because they answer problems a one-day, new, single-repository project does not have:

- the generated code map, and the checks that keep docs' references true
- exception lists that may only shrink (a reasoned one-line lint disable replaces them)
- the flag-then-sweep cycle for dead code (it is deleted directly)
- trying a branch on a copy of real user data (there is no real data)
- the machine-wide build lock (slots, a cap on emulators and one native build at a time replace it)
- the rule on which of two repositories lands first (one repository)
- CRLF line endings (LF here)
- the ban on a `get` prefix (it fights the language's own libraries)
- a zone doc for every folder from the start (they are written when a review finds something worth keeping)
- most mechanical checks on naming, headers and comment wording (a reviewer reads for them)
- everything specific to Java, JavaFX, Chromium, patch series and release packaging

## Open

**For the owner.** Everything that waits on the owner is on one page, the review queue: `C:\Users\leofo\plans\proximity-chat\ui\phase3\pictures\index.html`, built from `C:\Users\leofo\plans\proximity-chat\ui\phase3\queue.json` by the script beside it (the owner, 2026-11-14: the page "could accomodate regular decisions too so that everything is in one place"). Its groups, in order: what blocks work now; a teammate's specs; the app's rules, which can wait a little; setup and trials; and what to know before real users. The owner answers under each item and copies all answers out in one paste to the lead's thread. The lead adds an item there when something needs the owner, takes it out when it is answered, and records the answer in this file. The list that used to stand here moved there on 2026-11-14.

**Before the app has real users** (the lead's list, 2026-11-14)

- Where a member is can be worked out from who shares a room (see "Left to the lead by the owner"). Settle how rooms are formed from positions that do not give a person away.
- The made-up-position screen and the `?lat=&lng=` address are in every build. Take them out of a release build.
- A member key stays the same in every room for as long as the server runs, so a modified app can tell that two names in two rooms are one person (`docs/specs/004-room-names.md`).

**Found by reading the code against the inventory** (a reviewer's reading on 2026-11-14, at `a5b93f4`; none seen to happen; the full text is in `C:\Users\leofo\plans\proximity-chat\ui\phase1\inventory.md`)

- A message sent as the room changes could vanish without a word. Fixed and landed the same day (`e800fe2`), as a fix, after two tests showed the fault and three reviews: the person's own line now stays, marked "Not sent", until the end of the next room (`docs/specs/002-core-loop.md`, rule 10). It ran in tests only; the race cannot be hit by hand. One root is left for the rebuilt page: a room learnt from a reply reaches the message list one render late (`docs/zones/rooms.md`).
- The app asks the phone for a position good to about 100 m, and two people share a room when they are within 50 m. People standing together may land in different rooms. Not changed: a sharper fix can take longer than the 10 seconds the app waits, and only a phone shows which is worse. To settle at the first trial on phones; the lead would try the sharper setting there.
- A message written while the connection is down is held on the phone for 10 seconds and then dropped, and the person is told it "may or may not have been delivered", though it was never sent. Waits for the redesign, which gives a failed message a way to try again.
- A location question left unanswered is told as "could not find its position" and then as "permission was refused". Waits for the redesign's first screen.
- A message of only spaces is sent as a message. The lead's, as spec 002's author: left as it is for now.
- Nothing limits how often a person may send. For whoever specifies it.

**For whoever specifies them**

- What an unplaced user sees.
- A ceiling on a room's size.
- Whether a very inaccurate position is ignored.
- Whether other members' precise positions are ever sent to a phone.
