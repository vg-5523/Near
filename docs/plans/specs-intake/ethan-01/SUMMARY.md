# Ethan's 20 specs: where each stands

Written by the lead, 2026-11-14, from five intake reviews beside this file (`review-a-polls.md`, `review-b-messages.md`, `review-c-rooms.md`, `review-d-safety.md`, `review-e-accounts.md`). The lead read the reviews, not the specs. Every recommendation is a reviewer's or the lead's, and none is a decision.

## The table

| # | Spec | Verdict | Size | Waits on |
|---|---|---|---|---|
| 1 | Room polls | Ready once Ethan answers 3 questions | Small, once the shared piece below exists and if its rule on merges is left for later | The shared piece; Ethan |
| 2 | Shout | The owner first | Normal | The owner: may a message cross rooms, and tell people its sender is within 1 km of them |
| 3 | Message tags | The owner first, for five of the tags; the place tags are ready once Ethan answers 2 questions | Normal | The owner on the list |
| 4 | Room collision | Ready once Ethan answers 3 questions | Normal | Ethan; the older-room rule landing first (same calculation) |
| 5 | Welcome card | Already built as far as its cut line goes | Small | The owner on one conflict with Vrishin's built welcome |
| 6 | Regulars | Ready once Ethan answers 3 questions | Normal | Ethan; one rule is the owner's |
| 7 | Crowd pulse | Ready once Ethan answers 2 questions | Normal | The shared piece; Ethan |
| 8 | Question of the day | Ready once Ethan answers 3 questions, one of them the list of questions itself | Small at its cut line | Ethan |
| 9 | No-room radar | The owner first | Normal | The owner: what a count taken from where people are may give away |
| 10 | Cuss filter | Ready once Ethan answers 4 questions, the word list among them | Small, app only | Ethan |
| 11 | Reporting a member | Ready once Ethan answers 5 questions, held in memory | Normal, and others lean on it | Ethan; one rule is the owner's |
| 12 | Reaction race | Ready once Ethan answers 3 questions | Normal | The shared piece; Ethan |
| 13 | Accounts | The owner first | Large | The owner: SMS or the identity the phone already has; storage that lasts |
| 14 | Points | The owner first | Large; eight specs depend on it | The owner: buying, cashing out, giving, staking |
| 15 | Betting on poll results | The owner first | Normal, on top of 1, 13 and 14 | The owner |
| 16 | Two-player games | Without stakes: ready once Ethan answers 4 questions. With stakes: the owner first | Large | Ethan; the owner for stakes |
| 17 | Private threads | The owner first | Large | The owner: private contact between two members at all |
| 18 | Badges | The owner first | Normal | The owner: a mark that follows a person from room to room |
| 19 | Room leaderboards | The owner first | Normal, behind 13, 14 and 16 | The owner |
| 20 | Blackjack table | The owner first | Normal without stakes, large with | The owner |

## What several reviewers found independently

- **One shared piece is missing and about half the specs need it:** no feature on the server can see rooms today (who is in one, who left, which rooms ended into which), hear a delivered message, or set a timer the tests control. It is built once, first. A design for it is being written: `room-seam-design.md` beside this file.
- **Every spec is signed "Ethan Sisitsky (owner)"** and many rules are marked "(owner's decision)". None of those is in `docs/DECISIONS.md`. Until the owner confirms one, it is Ethan's.
- **Ethan's merge has two equal sides and nothing ends.** Since the owner's decision that the older room survives, one side of a merge keeps its room and the other is moved in. Specs 1, 4, 6, 17 and 20 need that taken in.
- **Reporting, as written, protects nobody.** It is a vote: three votes from one room in ten minutes mute a member for fifteen. Nobody reads a report, nothing said is taken back, it cannot work in a room of two or three, and one person with three browser tabs can silence anyone. Specs 3 and 17 lean on it for their safety.

## For the owner, each with a recommendation

Asked a few at a time; the first three were asked in the thread on 2026-11-14.

1. **Accounts without phone numbers?** Nothing in the specs needs a number: the SMS service only texts a code. The app already keeps a random identity on each phone; what is missing is the server keeping anything past a restart. Against SMS today: a US sender may take days to be approved (from the reviewer's memory, unchecked), the spec caps codes per number but not in total, so anyone could run up the bill, and it ties the phone numbers of people of 14 to where they are. Recommended: points hang on the phone's own identity, with storage that survives a restart; no SMS today.
2. **What may happen to points?** They cannot be bought, by the spec. Nothing says they cannot be cashed out, and they can be given: a staked game hands up to 1,000 points to whoever the other player resigns to, which is also why the file wants one account per phone number. Recommended: build a balance and unstaked games first; settle buying, cashing out, giving and staking in the gamification thread before anything is staked.
3. **Which of the risky four are in?** Shout (a message that crosses rooms), the five tags that ask for names, contact or gossip (Crush, Confess, Spill, Hit me up, Drip check), private threads, and the radar. Recommended: Shout with no name outside the sender's room and its reach measured through the privacy squares; tags without those five; private threads not today; the radar, and the "nearest group" idea with it, only counted by large fixed squares.
4. **The "(owner)" claims,** in one pass: names allowed in Crush messages; a person with no room cannot shout; the list of 16 tags; direct messages approved; adults and under-18s not kept apart; a mute stored through a restart, and its 15 minutes; the five-vote rule for polls; several point amounts. Confirm or strike each.
5. **The Welcome card against Vrishin's built welcome:** his updates while a person stays; Ethan's is told once. And the redesign says this moment must not be buried under a welcome. Recommended: keep what is built; the "told once" moment is the redesign's to draw.
6. **Regulars, rule 4:** after a merge, who is the regular? Recommended: the room that survived keeps its own.
7. **Badges and room leaderboards** show a mark or a score that follows a person from room to room, against names that are new in each room on purpose. Recommended: not until the owner decides whether a person should be recognisable across rooms.
8. **Reporting:** is a vote nobody reads the app's protection? Recommended: add a block that one person applies alone, which works in a room of two; a person who reads reports is for after the hackathon.

## Order

Ethan's own order was 1, 2, 4, 5. With the reviews: the shared piece first; then Room polls (1), Question of the day (8) and Cuss filter (10) together, since they share almost no files; Room collision (4) after the older-room rule lands; Crowd pulse (7), Reaction race (12), Regulars (6) and Reporting (11) once Ethan has answered. Everything from 13 on waits for the owner.
