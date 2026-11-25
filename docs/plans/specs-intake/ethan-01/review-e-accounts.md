# Intake review E: Accounts, Points, Two-player games, Badges, Blackjack table

Written 2026-11-14 by intake reviewer E (Claude Fable 5.2) for the lead, from the brief in `docs/SPEC-INTAKE.md`. The specs are 13, 14, 16, 18 and 20 of `docs/plans/specs-intake/ethan-01/specs.md`. This file is the only thing I wrote. I ran one command, a word count that only reads the specs file.

How each statement is marked:

- **(read)**: confirmed by reading the file named.
- **(looked up)**: read on the page named, on 2026-11-14, through a tool that fetches a page and returns quotations from it. I did not see the pages themselves. Addresses are at the end.
- **(memory)**: from my training, not checked today.
- **(inferred)**: my reasoning from the above.

## The table

| Spec | Verdict | Size | Waits on |
|---|---|---|---|
| 13 Accounts | **The owner decides first:** logins, storage that lasts, a paid outside service with a key, and keeping the phone numbers of people of 14. | Large | The owner. Then the author, 6 questions, only if SMS accounts are kept. |
| 14 Points | **The owner decides first:** whether there are points, and whether they may be staked. It is the point system of the gamification thread, where nothing is decided. | Large (eight other specs depend on it) | The owner; storage that outlasts a restart; then the author, 4 questions. |
| 16 Two-player games | **The owner decides first:** stakes between two people. Its unstaked part is ready once the author answers 4 questions. | Large | The owner for stakes; spec 14 for stakes; the author. |
| 18 Badges | **The owner decides first:** a mark that follows a person from room to room, in an app whose names are new in every room on purpose. | Normal | The owner; specs 13 and 14; the author, 3 questions. |
| 20 Blackjack table | **The owner decides first:** a staked casino game in an app for people of 14. Its claim that the owner accepted an 18+ rating is not in the decisions and contradicts them. | Normal without stakes, large with | The owner. Then the author, 3 questions. |

Nothing in this group is ready to build as written.

## What the whole group turns on

### 1. Who "the owner" is in this file

Every spec in the file names its author as "Ethan Sisitsky (owner)" (read). In this project the owner is the person who started it (`CLAUDE.md`, read), and the lead's brief to me calls Ethan a teammate. The file also speaks to an owner who is someone else ("Notes for the owner: update the brief before you hand these out").

So each "(owner's decision)" and "(owner)" in the file can mean two things: the project's owner said so, or the author decided it and their tool labelled the author "owner". I cannot tell which from the file. Either way, none of them is in `docs/DECISIONS.md` (read, whole file). Until the owner confirms one, it is the author's choice, which the format asks an author to make, and not the owner's word.

The claims in my five specs and the opening notes, all absent from the decisions:

| Where | The claim |
|---|---|
| Opening notes | "The owner has accepted that this will likely make the app rated 18+." |
| 13, limits check | Logins and permanent storage: "the owner has decided they're worth it." |
| 13, checklist line 7 | Logins, permanent storage and an SMS service are "approved by the owner". The same spec's open question says the SMS service is "the owner's call before building". |
| 13, not in this spec | No birth year: "owner's decision: people would lie". |
| 14, rule 5 | "There is no way to buy points (owner's decision)." |
| 14, settings and open questions | 1,000 points at sign-up and 200 a day "(owner)"; no points for talking "(owner's decision)". |
| 16, settings | `forfeit_after` 2 minutes and `chess_clock` 5 minutes "(owner)". |
| 20, rule 3 and settings | "Any room size can play for points (owner's decision)"; 6 seats "(owner)". |
| 20, limits check | An 18+ rating "would shut out the 14 to 17 year olds. The owner has accepted this risk." |

What the decisions do hold (read): the app is for people of 14 to 22, "Nothing in it should turn them off" (the owner, 2026-11-14); gamifying is discussed in a thread of its own, with a teammate's points "kinda like twitch bits" to spend and to wager, and "Nothing of it is decided or built" (the owner, 2026-11-14); and, planned for later and "not decided in detail", player-against-player minigames in the chat (the owner, 2026-11-14).

### 2. The claim about the rating

It is a contradiction, and it is not recorded.

- The decisions say the app is for people of 14 to 22 (read). Spec 20 says in its own words that an 18+ rating "would shut out the 14 to 17 year olds". A spec cannot be for people of 14 and be accepted as 18 and over. The file is not even consistent with itself: spec 10 says "Rooms put 14 year olds in the same chat as whoever is nearby", and spec 17 discusses "keeping adults and under-18s apart".
- No line in the decisions accepts any rating (read).
- The fact behind the claim is right for Apple (looked up, section 4 below): frequent simulated gambling is in Apple's 18+ tier, and whether points can be bought makes no difference to Apple's definition.
- A rating bites only when the app goes to a store. Today it runs inside Expo Go and as a web page (`docs/PLATFORM.md`, read), and a store submission needs the owner's word (`docs/PARALLEL.md`, read). So nothing is rated today. Accepting the claim would still be a decision about who the app is for.
- What an 18+ rating does (memory): a phone set up for a person under 18 with content limits will not install the app; a phone with no limits will. It shuts out the 14 to 17 year olds whose phones are managed, and tells every parent and school that the app is for adults.

### 3. Buying, cashing out, giving

Everything about wagering turns on these three. What each spec states (read):

| Spec | Buying points | Cashing points out | Giving points to another person |
|---|---|---|---|
| 14 Points | Ruled out by rule 5 and by the one sentence ("can never be bought"). Also listed under "Not in this spec", which means "not now", so the spec says both never and later. | **Says nothing.** No rule says points can never be exchanged for money or for anything outside the app. | "Not in this spec": left out, not ruled out. |
| 16 Two-player games | Nothing of its own. | Nothing. | **Possible, and not said.** Rule 8 gives the winner both stakes, and a player can resign. Losing on purpose hands over up to 1,000 points a game, the whole sign-up grant. |
| 18 Badges | "A badge bought" must not happen. | Nothing. | Nothing. A badge cannot be passed on. |
| 20 Blackjack table | "points that can't be bought" (limits check). | Nothing. | None: play is against the app. A win is paid from nowhere and a loss vanishes. |
| 13 Accounts | Nothing. | Nothing. | Nothing. |

Three things follow (inferred):

- **Points can be given.** Spec 16's stakes, and spec 15's bets (another reviewer's), move points from one person to another. That opens paying someone in points for something outside the app, and one person being made to hand points over.
- **Giving is why the file needs phone numbers.** With 1,000 points for each new account and a way to pass them on, anyone who can make accounts freely can farm points. A phone number per account is the file's only brake on that.
- **The silence on cashing out is the gap that matters most.** Apple's line between "simulated gambling" and "gambling" is whether the currency "can be exchanged for real money" (looked up). Google's rules for points with real-world value say that in a game they "may not be wagered" (looked up). A rule that points are never exchanged for anything outside the app costs nothing to write and is missing.

Staked chess and checkers, the blackjack table and poll bets are wagering whether or not points are bought. A balance, badges, and unstaked games are not.

### 4. What the two stores publish

Read on 2026-11-14. Neither store's page defines where "infrequent" ends and "frequent" begins.

**Apple**, "Age ratings values and definitions" (looked up):

- Simulated gambling is "Betting or wagering without using real money or in-game currency that can be exchanged for real money." Gambling is the same "using real money or in-game currency that may be exchanged for real money".
- The 13+ tier lists "Infrequent simulated gambling" and "Frequent contests". The 18+ tier lists "Gambling" and "Frequent simulated gambling". The 16+ tier lists neither.
- Regional: in Australia an "App with any instances of simulated gambling" shows R 18+. In Brazil frequent simulated gambling is A18 and infrequent A12. In Korea, games with frequent or intense simulated gambling need a Korean rating number to be listed.
- Inferred: a table that is open in any room at any time, beside staked games and bets, is hard to call infrequent. Points, badges, boards and unstaked games fall under "contests", which reach 13+ at most.

**Apple**, App Review Guidelines, "Last Updated: October 16, 2026" (looked up):

- 5.3 covers real-money gaming (licences, geo-restriction, no in-app purchase of currency for it). It does not forbid simulated gambling.
- 5.1.1(v): "If your app supports account creation, you must also offer account deletion within the app."
- 5.1.4(b): an app that collects personal information "from a minor must include a privacy policy and must comply with all applicable children's privacy statutes". Location and the ability to chat are in its list of personal information.
- Outside my five specs, said once because it bears on the store question more than any rating: 1.2 requires an app with user content to filter, to take reports, to block abusive users and to publish contact details, and says apps used primarily for "random or anonymous chat" "do not belong on the App Store".

**Google Play** (looked up):

- Ratings come from a questionnaire and are assigned by outside authorities. On Google's own pages simulated gambling appears under ESRB Teen, PEGI 12 and the generic "Rated for 12+". Real-currency gambling appears under Adults Only. "Misrepresentation of your app's content may result in its removal or suspension."
- The Real-Money Gambling policy forbids wagering "using real money (including in-app items purchased with money), to obtain a prize of real world monetary value". Simulated gambling with no money in and nothing out is outside it. Its line that an app "must not provide simulated gambling content" is a condition on apps that show gambling ads, not a general ban.
- Loyalty points with real-world value, in a game app, "may not be wagered, awarded or exponentiated by game performance or chance-based outcomes".
- The Families policy lists "Apps that include real or simulated gambling" as not allowed for apps whose audience includes children, and does not fix an age for "children": it "can mean different things in different locales".
- Account deletion: an app that lets people create an account must let them ask for deletion in the app and on the web (a search summary of Google's help page, not read in full by me).

Memory, not checked: PEGI itself has given new games with simulated gambling an 18 since 2020, which is stricter than Google's page shows.

So the spec's sentence about Apple is right, and on Google Play the same content would likely rate as teen. The stricter store sets the audience.

### 5. Accounts: what the SMS service is for, and the smaller thing

**What the spec needs from the service** (read): one thing, a short code texted to a phone number, at sign-up (rule 1), at each sign-in on a new phone (rule 5) and at each password reset (rule 6), at most 5 an hour to one number (rule 8). Nothing comes back from the service.

**What it would cost.**

- Per text (looked up, but only vendor blogs through a search summary, not a provider's price list): about 0.4 to 0.8 US cents before carrier fees, about 1.3 to 1.8 cents delivered in the United States. A managed verification product is reported at 5 to 6 cents for each successful check. Registering a US sender is reported at about 4 USD once and about 10 USD for a campaign.
- For a team of ten trying it for a day, that is under a dollar in texts (inferred).
- The real costs are elsewhere (memory and inferred): an account with a card on file; a key to keep secret; and, in the United States, a sender that carriers must approve before texts arrive reliably, which takes days to weeks. A trial account texts only numbers its holder has confirmed by hand. It may not fit in the day at all.
- An open bill (inferred; the fraud is known, memory): rule 8 limits codes per number, and nothing limits codes in total. Anyone can make the server text any number of different numbers, each at the owner's cost. The spec's cut line drops rule 8 too. If SMS is chosen, a ceiling on texts per day across all numbers is a rule the spec lacks.

All of this is on the owner's-word list: money, signing in to an account, credentials (`docs/PARALLEL.md`, read).

**What it means for a person of 14.**

- They hand a lasting, real-world identifier, often on a parent's plan, to a one-day build that asks no age, has no privacy policy and offers no deletion ("Keeps: the phone number and password, permanently", read).
- Today the server knows a random id and a position (`docs/specs/002-core-loop.md`, read). With accounts it knows whose phone number is at which position right now. A leak or one careless log line is then a list of teenagers' numbers with where they were. The spec's "Reveals: nothing to other members" is true and leaves this out.
- The number goes to an outside company, which is the brief's own reason against outside services.
- "Is told ... whether a code, number or password was refused, and why" lets anyone learn whether a given phone number, a classmate's for one, has an account (inferred).
- A number given up is reassigned. Its next holder can reset the password with a texted code (rule 6) and take the account (inferred). The same rule makes the password add little: holding the number is enough.
- Law (memory, and not legal advice): US children's privacy law covers people under 13, and an app that asks no age cannot show it has none; Europe sets the age for consent to data between 13 and 16 by country; several US states have rules for teenagers' data. Apple's 5.1.4(b) above applies to any app collecting from a minor.

**Would anything smaller do? Yes: the identity the phone already has.**

- Built (read): the app makes a random user id the first time it opens and keeps it on the device (`docs/specs/000-foundation.md`, rule 7; `apps/mobile/src/lib/identity.ts`, `apps/mobile/src/lib/userId.ts` and `apps/mobile/src/lib/storage.ts`). It is the same in every room and after the app is reopened, and it is never sent to another user.
- What specs 14, 16, 18 and 20 need from an account is a balance, badges and a count of wins that follow one person across rooms and outlast a server restart. A record kept under that user id gives all of it (inferred).
- What it does not give: moving to a new phone, and one identity per person. A new phone or cleared app data starts again; the spec's own answer to a lost number is already "they make a new account". Anyone can clear the app's data, or in the web build put any `?user=` in the address (read, `identity.ts`), and collect the sign-up points again. That matters only if points can be passed between people, which is section 3.
- The file already leans on it: spec 11, rule 5, ties a mute "to the phone" for a person who is not signed in, and keeps it through a restart.
- No money, no key, no phone number, no outside service, no login screens.

**What "stored permanently" would take.** Today the server keeps everything in memory and a restart loses all of it (spec 002 rule 16, read; `apps/server/src/rooms/roomStore.ts`, read: member keys last "for the life of the server"). The server's only dependency is socket.io (`apps/server/package.json`, read). Whichever identity is chosen, lasting storage takes:

1. A place that outlives the server's process: a file or a database on the machine that runs the server. Where the server runs for a demo is not decided (`PLATFORM.md`, read). Free hosts commonly lose their disk at each restart (memory), so a host with lasting storage may cost money, which is the owner's word.
2. A key that lasts to file things under. The user id does. Member keys and room ids change at every restart and cannot be used.
3. The store handed to each feature as the clock and the random source are, because every test starts a server of its own and two servers must share nothing (`docs/zones/server.md`, read). It is a new mechanism, built once, before Points.
4. Possibly a new dependency, which is a hub-file change on a small branch landed first. Node may carry a built-in store that avoids it (memory, not checked).
5. The duties that come with "permanently": a way to delete a person's record, what happens to records made by test builds, and nothing private in a log (the logger drops fields by name only: `zones\server.md`, read).
6. An answer for stakes in flight: a balance that is stored and a game that is not means a restart in the middle of a game loses the stake. No spec says what happens.

### 6. For the gamification thread

What that discussion needs to know about these five as written:

- **The specs arrived ahead of it.** Spec 14 is the point system the thread is about, written as decided. Its marks of the owner's decision are not in the record (section 1).
- **Of buying, cashing out and giving, only buying is ruled out.** Cashing out is never mentioned. Giving is possible through staked games (section 3). The comparison the owner quoted, a currency that is bought and given to others (memory), differs from the spec on exactly these points, so the thread should settle each of the three in words.
- **Where points come from and go** (read): in from sign-up (1,000), the daily grant (200), a race prize (50, spec 12) and blackjack wins; out through a shout (100), a private thread (100) and blackjack losses; between people through two-player stakes and poll bets.
- **Nobody owns the total** (inferred). Spec 12's race pays 50 each time with no limit; a race takes about 20 seconds, so two people can mint about 9,000 points an hour between them. That is another reviewer's spec, and it decides what a balance or a badge is worth.
- **Badges reward the amount wagered** (inferred from spec 18's case 1, where a win counts as earned and a loss takes nothing away). The daily grant alone reaches the first badge (5,000) in about three weeks and the top one (100,000) in about 16 months. In practice the ladder is climbed by staking, and the mark is shown to every room.
- **The rating follows the staking, not the points** (section 4). A balance, badges, boards and unstaked games do not raise a rating on either store's pages. The blackjack table, staked games and bets do.
- **None of it needs a phone number** (section 5). It needs the server to keep something past a restart.
- **What already fits the owner's own ideas:** player-against-player minigames (planned for later, the owner, 2026-11-14) are spec 16 without its stakes. That part needs no account, no points and no storage.
- **The daily grant is a reason to return each day.** It is the mild form: no streak, and a missed day costs only that day's 200. With a table always open it becomes "come back tomorrow for more to stake", which is how casino-style apps keep people (memory).

## 13. Accounts

**1. Format.** Version 2 is followed. What does not do its job:

- 335 words above "Cases", against about 300 (counted with headings).
- Rule 5's "a new phone" is not defined: is a code needed to sign in again on a phone that was signed out? Nothing says whether one account can be signed in on two phones at once.
- Rule 11 ("the app works as it does today") and case 9 ("sees the app as it is today") cannot be checked by a test.
- No case for rule 4 (a short password), rule 8 (too many codes), rule 9 (staying signed in, signing out), a wrong password, or a number with no account.
- The checklist says cases skip rooms because "rooms don't matter to accounts". One does: what a room sees when a member signs in or out while in it.
- "Keeps" has no end and no way to delete. A password kept "permanently" should read as a check of the password, never the password.
- The cut line (rules 1, 2, 3, 9, 10, 11) still needs the SMS service and drops rule 8, the only limit on texts sent. It is no smaller in what it needs, and less safe in what it can spend.
- Checklist line 9 is "no": the service is not chosen.

**2. Already built, or decided otherwise.** An identity that lasts on one phone is built (section 5). The spec contradicts the brief's "There are no accounts", its "cannot do today" list (logins, anything stored permanently) and its instruction to "tell the owner before you write it up" (`docs/TEAM-BRIEF.md`, read). The notes ask for the brief to be changed to match the specs.

**3. Limits.** Three: logins, lasting storage, and an outside service that costs money, holds a key and receives phone numbers. It changes no room, unless one account can be on two phones at once, which would put one person at two positions. It keeps more than it admits (section 5).

**4. The people it is for.** Section 5. In a line: safe is no phone number at all; if one is kept, then a privacy policy, deletion in the app, a ceiling on texts, and the same answer whether or not a number has an account.

**5. Claims.** Section 1. "Approved by the owner" and "the owner has decided they're worth it" are not in the decisions.

**6. Size.** Large. A new mechanism (lasting storage), credentials, a secret in the server's config and `.env`, an outside service no test and no agent can exercise (a text cannot be received here, so the real path is checked only by a person with a phone and the owner's key), and a signed-in state on the connection that every feature would read. Screens: sign up, enter a code, sign in, reset, signed-in state; at least four, built plainly. Memory cannot hold it.

**7. Where it meets the others.** Specs 14, 15, 17, 18 and 19 need it; 16 and 20 for stakes. Spec 11's mute is "tied to the account" and must survive a restart, so it needs the same storage. **Opposite:** rule 11 gives a person with no account nothing "specs 14 to 20 add", while 16 and 20 say unstaked play needs no account. Spec 10 says "ages aren't known without accounts"; this spec rules out birth year, so ages are not known with them either, and spec 17 cannot keep adults and under-18s apart. Spec 2's rule 6 makes a shout cost points once points exist; a member with no account then cannot shout, against rule 11 here.

**8. Questions for the author.** Only if the owner keeps SMS accounts.

1. A texted code alone resets the password (rule 6) and is needed on every new phone (rule 5). What is the password for? Recommend: drop it and sign in by code; rules 4 and 6 go.
2. Can one account be signed in on two phones at once? Recommend: no, the newer replaces the older, as the app does today when one identity is opened twice.
3. Before a code is entered, may the app reveal whether a number has an account? Recommend: no, the same answer either way.
4. Can a person with no account play an unstaked game (specs 16 and 20 say yes, rule 11 says no)? Recommend: yes; rule 11 becomes "without points and what needs them".
5. How does a person delete their account, and what goes with it? Recommend: one action in the app that removes the number, the points, the badges and the wins.
6. When a member signs in or out while in a room, does the room see anything? Recommend: no; the same member under the same name.

**9. What needs the owner's word.**

- Whether there are accounts today. Recommend: no SMS accounts today. If points are wanted, hang them on the identity the phone already has.
- Paying for an SMS service and holding its key. Recommend: not today; it may not be approved within the day in any case.
- Keeping the phone numbers of people of 14, with no age asked. Recommend: not before there is a privacy policy, deletion, and someone who has read the law.
- Storage that outlasts a restart, which spec 11 also needs. Recommend: yes if any points are built, as its own piece of work first, with the owner saying where the server runs.

**10. Verdict.** The owner decides first.

## 14. Points

**1. Format.**

- Case 1 says a new account's balance is 100. Settings and the demo say 1,000. The notes say every number was multiplied by ten; this one was missed.
- Rule 2 does not say whether an app left open across `day_start` is paid, or whether the day of sign-up pays both 1,000 and 200.
- Buying is forbidden by rule 5 and also listed under "Not in this spec".
- No rule for a stake that has left a balance when the server restarts.
- "Lifetime points earned", which specs 18 and 19 rank by, is not defined here and not kept ("Keeps: each balance").
- `day_start` is also a setting of spec 8, with the same name and value. Two specs can tune it apart.
- Cases skip rooms, as the checklist admits.

**2. Already built, or decided otherwise.** Nothing is built. It is the point system of the gamification thread, of which the decisions say "Nothing of it is decided or built" (read).

**3. Limits.** Lasting storage. It changes no room and reveals nothing by itself.

**4. The people it is for.** Points are what specs 15, 16 and 20 stake. The daily grant pushes a person to open the app each day, mildly. Safe, in a line: points are won from the app and spent in the app, never moved between people, with a rule that they are never exchanged for anything outside it.

**5. Claims.** Section 1: no buying, 1,000 at sign-up, 200 a day, and no points for talking are each marked as the owner's and are not in the decisions.

**6. Size.** Large, because specs 2, 12, 15, 16, 17, 18, 19 and 20 call it. State: a balance, and a lifetime total if badges are built, per identity, outlasting a restart; memory cannot hold it. A charge must be refused or applied whole when two arrive together (case 6). No dependency beyond the store. One plain screen: the balance and its changes.

**7. Where it meets the others.** It depends on 13 or on the smaller identity of section 5. Costs and prizes live in 2, 12, 15, 16, 17 and 20, and nobody owns the total (section 6). Spec 19 shows each ranked member's points earned to the room, where this spec says "Reveals: nothing (leaderboards ... show ranks)". **Opposite:** "sending points to another person" is left out here and happens through 16 and 15.

**8. Questions for the author.**

1. Case 1: 100 or 1,000? And is the daily 200 paid on the day of sign-up? Recommend: 1,000, and the daily grant from the next day.
2. Is an app left open across `day_start` paid, or only one that is opened after it? Recommend: paid at its first report after `day_start`, so nobody has to close and reopen.
3. May points ever be exchanged for money or anything outside the app, or passed to another person? The spec says neither. Recommend: a rule that says never, for both.
4. What happens to a stake held by a game when the server restarts? Recommend: it is returned.

**9. What needs the owner's word.** Whether points exist and whether they may be staked: the gamification thread. Recommend: settle buying, cashing out and giving in words first. A balance that is only won from the app and spent in it is the version with the least risk. Storage: as under spec 13.

**10. Verdict.** The owner decides first.

## 16. Two-player games

**1. Format.**

- The one sentence joins two games, a stake and a rule about rooms. A person could want checkers without chess, and either without stakes, so by the format's own test it is two or three specs. The author's cut line, checkers with no stakes, is the one-feature version.
- Rule 9, "the standard rules of that game", takes judgement. Checkers has several rule sets (the board's size, forced capture, how kings move). Chess draws (repetition, fifty moves, too few pieces to mate) need naming. Rule 8 allows a draw, "Can do" has no draw offer, and checkers has no stated way to draw.
- Rule 5, "has had the app closed": the server cannot tell a closed app from a lost connection (`zones\server.md`, read: a phone that has gone is noticed up to 45 seconds late). As a rule that can be checked it is "not connected for `forfeit_after`", which a dead spot in a building also meets, with a stake on it.
- Rule 6 limits one checkers move to 5 minutes and the game to nothing. A player can take 4 minutes 59 on every move while a stake is held and rule 3 keeps the other out of any other game.
- No rule for: a stake that cannot be covered at acceptance; a challenge to a member already in a game; how many challenges a member may send, and to the same person; a muted member challenging (spec 11's mute does not name challenges); which room is told who won, and under which name, when the players are in different rooms; what a player who lost while their app was closed is told on return; a restart.
- No case for rule 6, a draw, a decline, a challenge running out, or a resignation.
- The cut line (rules 1 to 4 and 9) drops every time limit and keeps rule 3. A player whose opponent walks away is then in a game for good, and can start no other without resigning. The cut needs rule 5 or 6.

**2. Already built, or decided otherwise.** Nothing is built. The owner has player-against-player minigames "planned for later, not decided in detail", with practising while one has no room (read). The spec fits the direction, has no solo practice (case 6), and its stakes belong to the undecided thread. The brief says "A feature that takes more than a few hours to build will not make it" (read).

**3. Limits.** Stakes need lasting storage. It changes no room, and rule 4 says so. A game that outlasts the room tells each player, while it runs, that the other still has the app open: small, and not admitted.

**4. The people it is for.**

- A staked challenge is a wager proposed by one stranger to another who is standing nearby, for up to 1,000 points, the whole sign-up grant. The pressure to accept is in person.
- A staked game is also the way to give points: resign, and the other has them (section 3).
- Challenges have no limit and no block. One member can challenge another again and again; in a room of 200, many can.
- Safe, in a line: no stakes; one open challenge per member; and no second challenge to a person who declined, for the rest of that room.

**5. Claims.** `forfeit_after` and `chess_clock` are marked "(owner)" and are not in the decisions.

**6. Size.** Large. Two sets of game rules, of which chess is the big one; two boards a person moves pieces on, the largest screens the app would have, built plainly; clocks; and delivery to two people who may be in different rooms, which the server can do (`sendToUser`, read in `apps/server/src/transport.ts`). The rules are pure and belong in `packages/shared`. A library for chess rules would be a new dependency, on a hub-file branch first. Memory holds an unstaked game; a restart ends it. Checkers alone, unstaked, is between normal and large.

**7. Where it meets the others.** Spec 14 for stakes. Specs 18 and 19 count "games won", and no spec keeps that count: this one keeps "each game until it ends". Spec 13's rule 11 against this spec's "games without stakes need nothing". Spec 20: is a seat at the table "in a game" for rule 3? Spec 12 is a third game with a points prize.

**8. Questions for the author.**

1. Which rules exactly? Recommend: checkers on an 8 by 8 board with forced capture; chess drawn automatically at stalemate, a third repetition, fifty moves or too few pieces; no draw offers.
2. Should checkers have a clock for the whole game, as chess does? Recommend: yes, 5 minutes each, in place of `move_limit`.
3. When the players are in different rooms at the end, which room is told who won, and under which names? Recommend: only a room both are still in; otherwise only the two players.
4. How many challenges may a member have open, and may they challenge again a person who declined? Recommend: one at a time, and not again in the same room.

Two more only if stakes are kept: a stake that cannot be covered at acceptance (recommend: the game does not start and nothing is charged), and whether an unstaked or forfeited win counts for badges (with spec 18's question 1).

**9. What needs the owner's word.** Stakes between two people: wagering, and a way to give points. Recommend: build it without stakes, and decide stakes in the gamification thread. Whether two games fit the day: recommend checkers first.

**10. Verdict.** The owner decides first, for stakes. Without them it is ready once the author answers 4 questions.

## 18. Badges

**1. Format.**

- Rule 1's "lifetime points earned" and rule 2's "games won" are not defined. Which points: sign-up, the daily grant, a prize, a stake won, one's own stake returned? Which games: spec 16's only, blackjack hands, races, unstaked games, wins by forfeit? No spec keeps either number.
- Rule 4 has no starting value: are badges shown or hidden until a person chooses?
- Checklist line 5 says the cases cover a room of 2 and a person with no room. They do not: case 5 is a person with no account. Rule 2 has no case.
- Case 1's "her room is told": told as news when the badge is earned, or shown beside the name from then on?
- The cut line (rules 1, 3, 5) drops rule 4, the only control over the one thing the spec admits it reveals.
- "Why it belongs" says what badges make up for, that names change, and not how they depend on a room being the people around you.

**2. Already built, or decided otherwise.** Names are new in every room on purpose. Spec 004 as built gives "a new nickname in every room"; its author's text says a label "must not be presented as a permanent identity or profile"; and the decisions list, under "Before the app has real users", the fact that a modified app can tell two names in two rooms are one person, as a fault (all read). Badges put a lasting mark beside the name for every unmodified app. The spec says so itself: it "could let someone recognize the same person in another room."

**3. Limits.** Lasting storage. How strong the mark is (inferred): six badges make sixteen possible sets. The common sets hide a person. The rare ones, 100,000 points or 200 wins, pick one person out in a school, room after room.

**4. The people it is for.** Being recognised from room to room by a stranger nearby is being followed. The mark also says how much a person has wagered (section 6). It can be farmed by two friends trading resignations or races. Safe, in a line: hidden until the person turns it on, and levels coarse enough that many people share each.

**6. Size.** Normal, once storage and points exist. It adds to each member's entry in the room state, which every feature reads (`docs/zones/rooms.md`, read), so it changes a message other features use. Screens: a mark beside a name, a switch, a person's own list.

**7. Where it meets the others.** Needs 13 and 14, and 16 for rule 2. Spec 19's rule 5 uses the badge switch to leave a member off the boards: one switch, two meanings. Spec 6 (Regulars, another reviewer's) also marks members, probably in the same entry of the room state.

**8. Questions for the author.**

1. What counts as points earned, and as a game won? Recommend: points earned are prizes and winnings beyond one's own stake, not the sign-up or daily grants; a game won is a finished two-player game, counted once a day against any one opponent.
2. Are badges shown or hidden until the person chooses? Recommend: hidden.
3. Is the room told when a badge is earned, or is it only shown beside the name? Recommend: only shown.

**9. What needs the owner's word.** A mark that follows a person across rooms, against names that are new in every room: a conflict between this spec and a landed one. Recommend: decide it in the gamification thread; if yes, hidden by default, and never as the reward for the amount staked.

**10. Verdict.** The owner decides first.

## 20. Blackjack table

**1. Format.**

- 353 words above "Cases" (counted with headings).
- The game is not fully stated: what an ace counts; that going over 21 loses at once; whether one of the dealer's cards stays hidden until the players have acted ("Must not happen" implies it, "Is told: every card dealt to ... the dealer" does not say when); what a double is, and what happens when the balance cannot cover it; how 3 to 2 is rounded on an odd stake (a stake of 15 pays 22.5).
- Rule 9 says the table continues when rooms merge. It does not say which table when both rooms have one (rule 2 allows one a room), or what happens to the table of the room that ends. The older room survives a merge (the owner, 2026-11-14, read).
- Rule 3: a seated player who never stakes "sits out", for ever. With one table a room and six seats, six people can hold every seat without playing.
- Rule 1 does not say whether the opener is seated (case 1 implies it). Under rule 3 nobody plays a hand without staking, so the full spec always needs an account; only the cut line does not. The notes' "Yes, for stakes" understates that.
- No case for rules 2, 9 or 10, a tie, going over 21, or a double.

**2. Already built, or decided otherwise.** The audience is 14 to 22 and "Nothing in it should turn them off" (the owner, 2026-11-14). The spec says of itself that it "would shut out the 14 to 17 year olds". Section 2.

**3. Limits.** Lasting storage, for stakes. It changes no room. It shows each seated player's stakes and results to the others, as admitted.

**4. The people it is for.** Plainly: a casino game with a dealer, staked with a currency topped up by 200 a day, played by people from 14, in school, with the people around them watching each win and loss. Both stores call that simulated gambling whether or not points are bought (section 4). The rules leave the dealer an edge (memory), so over time points drain to the app, and the daily grant brings a person back to stake again. It is also the one place, besides the grants and the race prize, where points come from nowhere. Safe, in a line: not in an app for people under 18. A hand with nothing staked has no bet in it and may fall outside Apple's wording (inferred; nobody should rely on that without asking Apple).

**5. Claims.** Section 1: "The owner has accepted this risk", "Any room size can play for points (owner's decision)" and 6 seats "(owner)". None is in the decisions; the first contradicts them.

**6. Size.** Normal without stakes: its own protocol file, handler and screen, timers, and following merges and splits as nicknames do. Large with stakes, through 13 and 14. Cards must be drawn on the server from the random source it is handed, which is a cryptographic one (`apps/server/src/random.ts`, read). Memory holds a table.

**7. Where it meets the others.** Specs 13 and 14 for stakes. Spec 16's rule 3 (one game at a time). Spec 18: does a hand won count as a game won? Spec 19 ranks by `game_list`, which does not hold blackjack. Its rule for a split, "the part that keeps the room's chat", is also spec 1's rule 8 (another reviewer's).

**8. Questions for the author.** Only if the owner lets it go ahead.

1. The missing rules of the game. Recommend: an ace is 1 or 11; over 21 loses at once; one dealer card hidden until the players have acted; a double doubles the stake for exactly one more card and is refused when the balance cannot cover it; winnings round down.
2. When two rooms that both have a table merge, which stays? Recommend: the surviving room's; the other finishes its hand, pays it, and closes.
3. When does a seated player who does not stake lose the seat? Recommend: after three hands sat out.

**9. What needs the owner's word.** Whether a staked dealer game belongs in an app for people of 14. Recommend: no. And the claim itself: the owner confirms or denies having accepted an 18+ rating, and the answer is written into the decisions either way.

**10. Verdict.** The owner decides first.

## The group as a whole

**An order to build in, if the owner says yes to each part.**

1. Storage that outlasts a restart, with a lasting identity: spec 13, or the smaller identity of section 5. First, alone, because 14 files its balances under it and spec 11's mute needs it too.
2. Spec 14, Points.
3. Then, at once: spec 18; stakes added to spec 16; stakes added to spec 20.

**What needs none of that and could start as soon as its questions are answered:** spec 16 without stakes, checkers first. It is the only part of the group that matches something the owner has already said they want. Spec 20's cut line, a table with no points, also needs nothing built first, and waits on the owner's answer about the game itself.

**What could be built at the same time without two builders in one file** (inferred from the layout in `CLAUDE.md`, read):

- Unstaked 16, unstaked 20, and the storage work of step 1 share only the one-line entries in the protocol index and the handler index.
- 13 and 14 cannot be parallel.
- 18 changes each member's entry in the room state, so it cannot be built beside any other spec that adds to that entry. Spec 6 (Regulars) marks members too, so it probably does.
- Adding stakes later reopens 16's and 20's own files: one builder each, after 14.
- Each new dependency (a store, a chess rule library, an SMS client) is a hub-file change on a small branch, landed first, one at a time.

## Sources looked up on 2026-11-14

Searches named neither this project nor its people.

- Apple, App Store Connect Help, "Age ratings values and definitions": https://developer.apple.com/help/app-store-connect/reference/age-ratings (no update date shown; footer "Copyright © 2026"; read in two parts).
- Apple, App Review Guidelines, "Last Updated: October 16, 2026": https://developer.apple.com/app-store/review/guidelines/ (sections 1.2, 1.3, 5.1.1(v), 5.1.4, 5.3).
- Apple, App Review Help, account deletion: https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion (no date shown).
- Google Play Console Help, "Real-Money Gambling, Games, and Contests": https://support.google.com/googleplay/android-developer/answer/9877032?hl=en (no update date shown; footer "©2026 Google"; the page's end was cut off).
- Google Play Console Help, content ratings: https://support.google.com/googleplay/android-developer/answer/9859655?hl=en and Google Play Help, ratings by authority: https://support.google.com/googleplay/answer/6209544?hl=en (no dates shown; the second was cut off).
- Google Play Console Help, Families policy: https://support.google.com/googleplay/android-developer/answer/9893335?hl=en (no date shown).
- Google Play Console Help, account deletion: https://support.google.com/googleplay/android-developer/answer/13327111 (a search summary only).
- SMS prices: a search summary of vendor blogs, among them https://prelude.so/blog/sms-api-pricing and https://www.messagecentral.com/blog/sms-otp-pricing-usa (reported, not a provider's price list; no approval time for a US sender was found).

One search summary named a third-party tracker that reports Apple removed the in-app account deletion rule in June 2026. Apple's own guidelines page, dated October 16, 2026, still carries it, and I rely on Apple's page.
