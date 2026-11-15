# Feature: Cuss filter

Author: Ethan Sisitsky. Date: 2026-11-14. Format version: 2.

*Revised 2026-11-14 from his answers of that day and the intake review. A line with no note after it is his original text. A note in brackets after a line says whose the change is. This file is what gets built.*

## In one sentence

Each person can choose to have words from a fixed list hidden in the messages they're told.

## Why it belongs in this app

Rooms put 14 year olds in the same chat as whoever is nearby, so each person needs to be able to set what they see.

It is a choice about what one person sees, and not a protection. A threat, an insult made of unlisted words, a request to meet, or a listed word with one letter changed all get through. Nothing else in the app may count on it to keep anyone safe. *[The review, 2026-11-14. The owner is asked to confirm the wording at approval.]*

## Rules

1. When the filter is on for a person, every whole word in a message they are told that matches a word in `cuss_list`, ignoring capitals, is hidden from them.
   - **a. A whole word** is a run of letters and digits with nothing else between them. It ends at a space, at any punctuation mark or symbol, at an emoji, and at the start and end of the message. So "damn!", "(damn)" and "god-damn" each hold the word "damn". *[Ethan's answer 8, 2026-11-14. Which characters are letters: default a.]*
   - **b. A word matches** when it is the same as one entry of the list from its first character to its last, with capitals ignored. Each form is its own entry, and nothing is worked out from an entry. With only "damn" listed, "damned", "damnit", "damn2" and "d@mn" are not hidden. Each is hidden only when it is an entry itself. *[Ethan's answers 7 and 8.]*
   - **c. A hidden word** is shown as one asterisk for each of its characters *[each character a reader sees: see default a, the lead's correction]*, where the word stood, so "damn" becomes `****`. Nothing else in the message changes: not its spaces, not its punctuation, not the words around it. *[Ethan's answer 9.]*
2. When the filter is off, they are told messages unchanged.
3. When a person first opens the app, the filter is `filter_default`.
4. When a person turns the filter on or off, it changes only what they are told.
5. When a person closes and reopens the app, their choice stays as they left it.
6. When another feature shows a person text that a member wrote, such as a poll's question and answers or a shout, the filter covers that text in the same way. *[Ethan's answer 10.]*

## What a person can do, and what they are told

- Can do: turn the filter on or off.
- Is told: messages with matching words hidden, while it is on. Where the app describes the filter, it calls it a choice about what you see, never protection or safety. *[The second sentence: the review; with the owner at approval.]*

## Cases

Cases 7 to 13 use a list of two entries, "damn" and "ass", so that each result can be checked.

1. Given Ana has the filter on and "damn" is on the list, when Ben sends "DAMN that's loud", then Ana is told `**** that's loud`. *[The asterisks: his answer 9.]*
2. Given Ben has the filter off, then he is told his own message unchanged.
3. Given "ass" is on the list, when Cal sends "class starts now", then nothing is hidden.
4. Given a room of 100 where 60 have the filter on, when a message with a listed word is sent, then exactly those 60 have it hidden.
5. Given Dee turns the filter off, closes the app and reopens it, then it is still off.
6. Given Eli has no room, then the filter changes nothing for him.
7. Given Fay has the filter on, when "damn! (damn) god-damn" is sent, then she is told `****! (****) god-****`. *[New, rule 1a.]*
8. Given Fay has the filter on, when "damnest damnly damn2 d@mn" is sent, then nothing is hidden. *[New, rule 1b. Its first two words replaced by the lead, 2026-11-14, so that it can be tried with the full list: the two it had are entries themselves. Open to Ethan.]*
9. Given Fay has the filter on, when "damn's" and "damn_it" are sent, then she is told `****'s` and `****_it`. *[New, default a.]*
10. Given Fay has the filter on, when "damn" is sent with a fire emoji directly after it, then she is told `****` followed by the emoji. *[New, rule 1a.]*
11. Given Fay has the filter on, when "damné" is sent, then nothing is hidden. *[New, default a.]*
12. Given Gus opens the app for the first time and changes nothing, when "damn" is sent, then he is told `****`. *[New, rule 3 and his answer 11.]*
13. Given Hal has the filter off and three messages holding "damn" on his screen, when he turns it on, then all three show `****` at once. When he turns it off again, the words are back. *[New, default d.]*
14. Given a list that holds "d4mn", when "D4MN it" is sent to Fay, then she is told `**** it`. *[New: an entry may hold a digit, as five of his do.]*
15. Given Room polls is built, "damn" is on the list and Ana has the filter on, when a poll asks "Is this damn line worth it?", then Ana is told the question as `Is this **** line worth it?`. *[New, rule 6.]*

## Must not happen

- Hiding parts of words (the "class" case).
- One person's choice changing what anyone else is told.
- A person's choice leaving their phone, or anyone else being able to tell that words were hidden for them. *[Follows from "on their own phone": the lead's wording.]*
- The filter changing or refusing anything a person writes. *[His "Not in this spec", made checkable: the lead's.]*

## Settings

| Name | Starting value | What it controls |
|---|---|---|
| cuss_list | The 263 entries of Ethan's file `cuss-list-v2.txt`, handed in 2026-11-14 *[Ethan's change, approved by the owner, 2026-11-15.]* | Which words are hidden |
| filter_default | On (Ethan's answer 11) | Whether a new person starts with it on |

The list is not copied into this spec. It is the file `C:\Users\leofo\plans\proximity-chat\specs-intake\ethan-03\cuss-list-v2.txt`, his first list less 42 entries he removed, and it is read like this: *[Ethan's change, approved by the owner, 2026-11-15.]*

- A line that starts with `#` is a note or a heading, and a blank line is nothing. Neither is an entry. The file has 8 such lines and 5 blank ones.
- Every other line is one entry: 263 of them, no two the same. *[Ethan's change, approved by the owner, 2026-11-15.]*
- Every entry is in small letters. 258 are letters a to z only, and 5 hold one digit. No entry holds a space, a hyphen, an apostrophe or any other mark, so every entry is one whole word under rule 1a. *[Ethan's change, approved by the owner, 2026-11-15.]*
- Entries are 2 to 13 characters long.
- The lines end in LF. A CR before it would not be part of an entry. *[The builder's reading of the file, 2026-11-15.]*

## What it uses, keeps and reveals

- Uses: messages.
- Keeps: each person's choice, on their own phone, until they change it.
- Reveals: nothing.

## Limits check

No. A fixed list decides, not an AI.

## Cut line

Rules 1, 2, 4. Leaves out remembering the choice.

## Demo

Two phones, one with the filter on. A message with a listed word arrives hidden on one and plain on the other.

## Not in this spec

Hiding words for everyone. Blocking a message from being sent. Points to unhide words.

Added with the revision:

- Refusing a typed tag that holds a listed word. The owner accepted typed tags on 2026-11-14, and that rule belongs to Message tags. It uses this list and rule 1's parts a and b, so the list and the whole-word rule are one thing used in two places.

## Open questions

- Should under-18s be unable to turn it off? Ages aren't known without accounts. Lean: no, leave it to each person. *[Taken as his answer: no.]*
- With the owner, on the review queue: the filter starts on for everyone, which changes what everyone reads from the first day. The build does not wait for it.
- Answered: the first list held everyday words with a harmless sense, such as parts of the body a health class names and words a person needs to say that someone hurt them. Ethan removed 42 such entries, "so health-class words and words someone needs to report harm aren't hidden". The list is now the 263 entries of `cuss-list-v2.txt`, and those words are no longer hidden. *[Ethan's change, approved by the owner, 2026-11-15.]*

Defaults the lead set so that nothing blocks. Each is open to Ethan.

- **a. Which characters are part of a word.** The letters a to z in either case, the digits 0 to 9, and Latin letters outside a to z, such as é, ñ, ü, ß and ø. Exactly: the characters from U+00C0 to U+024F, leaving out × (U+00D7) and ÷ (U+00F7). Every other character ends a word. That takes in the space, the apostrophe (straight or curly), the hyphen, the underscore, every other punctuation mark and symbol, every emoji, and the letters of other alphabets. So "damn's" holds the word "damn", and "damné" is one word that is not on the list. *[Corrected by the lead, 2026-11-14, after review, open to Ethan: a character a reader does not see as a break does not end a word either. The letters U+0250 to U+02AF, the combining marks U+0300 to U+036F and the Latin letters U+1E00 to U+1EFF are part of a word. The invisible characters, the soft hyphen U+00AD and the zero-width characters U+200B to U+200D, U+2060 and U+FEFF, are transparent: they do not end a word, they are left out when a word is compared with the list, and when a word is hidden they stay where they are and only the other characters become asterisks, so nothing a reader sees moves. A digit that begins a keycap emoji (the digit followed by U+20E3, or by U+FE0F and U+20E3) is part of the emoji and ends a word. An entry still holds only a to z, 0 to 9 and U+00C0 to U+024F, so a hidden word is still one asterisk for each character a reader sees.]*
- **b. Capitals.** Ignored for a to z, which is all an English list needs: "DAMN", "Damn" and "dAmN" all match "damn".
- **c. A person's own messages.** Covered like anyone else's, once they are in the chat. What a person is typing is never changed.
- **d. Turning it on or off.** It takes effect at once on everything on the screen, in both directions. Every phone is always sent the full text, and the hiding happens on the phone.
- **e. What it covers today.** The room's messages. A poll's question and answers once Room polls exists: whichever of the two features is built second adds that. *[Built with Room polls, 2026-11-14: the polls panel draws a poll's question and answers, open or closed, through the reader's filter, their own poll included under default c.]* Names the app gives are not text a member wrote, and are not filtered.
- **f. Changing the list.** The list is fixed inside the app. Changing it takes a new version of the app, not a setting on a running server.
- **g. An entry that could never match.** An entry holding a character that ends a word, such as a space or a hyphen, could never be a whole word. His file has none. If one is added later, it is a mistake in the list.
- **h. The web build.** The choice is kept in that browser.
- **i. Copying a message.** A person who copies a message's text gets what they see: with the filter on, the hidden words come as asterisks. Neither the spec nor his answers say; the lead's default, 2026-11-14, set while it was built.

## Depends on

None.

## Hand-in checklist

1. Not built or being built: yes.
2. One sentence, one feature: yes.
3. Every rule checkable, every number in Settings: yes.
4. No screens or technology: yes.
5. Cases cover 2, large, change, no room: no. A room of 2 behaves like case 1 and room changes don't matter.
6. Doesn't change rooms or reveal distance: yes.
7. Nothing from "cannot do today": yes.
8. Cut line leaves something out: yes.
9. Guesses marked and mine decided: yes. *[Was "no", for the missing list. The list is written, and the lead's defaults a to i are marked and his to overturn.]*
