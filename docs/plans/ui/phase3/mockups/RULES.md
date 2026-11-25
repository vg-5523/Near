# Rules for drawing a direction

For the three designers. Written 2026-11-14 by the scaffold's builder, from the lead's brief (`../scaffold-brief.md`). Where a line is the builder's own default rather than the lead's, it says so.

Your direction is drawn as a plain web page here, and the one the owner picks is then built for real in the app, which is React Native. So a picture must never show what the app's toolkit cannot draw.

## What you build, and what you are handed

- Your folder is `a`, `b` or `c` (round 1, finished) or `d`, `e` or `f` (round 2; each starts as the placeholder). In it, `direction.js` registers `window.DIRECTIONS.<letter> = { name, render(model, env) }`, and `direction.css` styles it. Replace the placeholder in both; keep the registration's shape.
- `render` returns **one DOM element** for the whole page inside the phone frame. It is placed inside `<div class="dir-<letter>" data-appearance="light|dark">`. Scope every CSS rule under `.dir-<letter>`, so that two directions on one page cannot touch each other.
- `model` is what `shared/model.js` makes from a scene: every fact the page may show, with every rule already decided (who is the reader, who is away, each message's sender name, whether Send and "Another nickname" may be pressed, every sentence). The placeholder draws all of it as a list: open any scene with your placeholder still in place to see every fact there is.
- `env` holds `appearance` (`light` or `dark`), `width` (412) and `height` (915, or 615 with the keyboard open), `insets` (`top` 40; `bottom` 24, or 0 with the keyboard open: the builder's default, since the keyboard sits there) and `keyboardHeight` (0 or 300).
- The frame draws a plain status strip over the top 40 pixels, and with the keyboard open a grey block under your page. Keep your content out of the top inset; your page's own background may run under it.
- **Read nothing else**: not the clock, not the window's size, not the browser's light or dark setting, not the scene's name, not the network, not storage. While `render` runs, `Date.now`, `new Date()` with no argument, `Date()`, `performance.now`, `matchMedia`, `fetch` and `XMLHttpRequest` throw, and so do `setTimeout`, `setInterval`, `requestAnimationFrame` and the `MutationObserver`, `ResizeObserver` and `IntersectionObserver` constructors: nothing may run after `render` returns. The scene is then drawn as a red box. Other reads are not caught; they are still not allowed.
- **Nothing moves**: no animation, no transition, no blinking caret, no spinner that turns. The frame turns animation and transition off.
- **Wording is not being compared** (the lead's rule, `../words.md`, 2026-11-14). Every sentence comes from `model.say` (the app's own, with the member labels, the "from" lines and the status lines inside `model.room` and `model.messages`) or from `model.sayNew` (the lead's new words for states and actions the app has no sentence for). Each `sayNew` key is already filled in for the scene, and `null` where it does not apply; `close` is always there. You choose which of the new ones to draw, and you change no words. A number from the model may stand alone, and so may a member's name. Anything else is a request, listed in your notes.
- `model.change` holds who arrived, who left and how many rooms merged in at this room state; `sayNew.arrived`, `left`, `merged`, `joined`, `moved`, `newName`, `roomEnded` and `nameChanged` are the words for it. `sayNew.nameAsking` is the words for a request for another name on its way (`name-asking`).
- `model.ui` is the page's own state, not the server's: `step` (`"beforeLocation"` or null), `open` (`"members"`, `"name"` or null: what is open over the page), `readingOlder` (`{ newBelow, lastSeenKey, firstKeyInView, lastKeyInView }` or null: the person is reading older messages; the messages in view run from the one whose `key` is `firstKeyInView` to the one whose `key` is `lastKeyInView`, `lastSeenKey` is the last message they had seen, and the `newBelow` messages after it arrived below), `nameJustChanged`, and `mergeAfterKey` (null, or in a merge that joins the `key` of the last message before the merge: one line marks the moment after it). **You may read `model.ui`, and nothing else about which scene you are drawing.**
- `model.previous` is `{ roomId, readerNickname }` of the room the person had before a change (scenes `moved` and `no-room-again`), else null.
- Each own line's `status.mayRetry` says whether to offer `sayNew.retry` on it. Retrying does not exist in the app yet; it is in `notHeldToday` where such a line appears.
- `room.liveCount` and `room.awayCount` (the reader counts as live), `room.beganAtShort` and each message's `timeShort` (hours and minutes) are there beside the longer forms. `room.id` is the room's id as the server gives it (`<serverStartMs>-<counter>`); a different room always has a different id.
- **A member's second cue** (the lead's call, 2026-11-14) is drawn from their `cue` number and nothing else: `cue` on each of `room.members` and on each entry of `change.arrived` and `change.left`, `senderCue` on each delivered message (someone who left keeps theirs), `room.readerCue`, and `previous.readerCue` for the room the person left. The server is taken to give each member a number with their name, the lowest one nobody in the room holds, so the numbers stay below the room's size; a person keeps theirs for as long as they are in the room, and has another number in another room. The scenes of one room are different moments, so two different people can hold the same number in two scenes of the same room, never in one scene; the largest number is below the member count except where someone has just left. So a direction with a palette of N colour-and-shape pairs repeats none until a room has more than N members. You decide how the numbers map to your pairs, and what you do past N; you no longer hash member keys or room ids. The numbers are not held by the app today: every scene with a room names it in `notHeldToday`.
- **More facts (round 2).** None is held by the app today; each scene that has one names it in `notHeldToday`.
  - `room.ageMs` and `room.ageText`: the scene's present minus the room's start, and that in words. The rule (the builder's): under a minute, whole seconds ("20 seconds", "1 second"); under an hour, minutes rounded to the nearest ("38 minutes"); from an hour, hours and minutes, the minutes rounded to the nearest and left out at 0 ("2 hours 35 minutes", "1 hour"); from a day, days and hours, the hours rounded to the nearest and left out at 0 ("3 days 4 hours", "1 day"); from a week, weeks and days, the days rounded to the nearest and left out at 0 ("1 week 2 days", "1 week"). The app has no such sentence.
  - `nameParts`, `{ adjective, animal, number }` with `number` null when the name has none: on each of `room.members`, as `senderNameParts` on each delivered message (the sender's name as shown), as `room.readerNameParts`, and as `previous.readerNameParts`. Split as the server makes names: the first word, the second, and a last word of digits as the number. The 40-character test name splits as "Antidisestablishmentarian", "Hippopotamus", 2.
  - `another.changesLeft`: the person's changes of name left in this room, 0 to 3: 3 in a fresh room, 2 in `name-changed`, 0 in `name-no-more`.
  - `change.roomsEndedInto` is already how many rooms ended into this one at this change; no other field was added for it.
  - `nearest`: `{ areaKm, isNextArea, roomCount }` in `no-room` and `no-room-again` (3, true, 1), null everywhere else; `sayNew.nearestGroup` is its sentence. The owner decided on 2026-11-14 that a person with no room is told about people further away only by squares of about 3 km, never a distance, a direction or a head count, so the model holds none of them. Not built.
  - `room.name`: the room's name, the same in every scene of one room, and `previous.name` for the room the person left. A call sign: a word of the radio alphabet and a number from 1 to 99 ("Kilo 7", "Echo 24", "Foxtrot 42"; the owner's scheme, 2026-11-14). The ten words, and the numbers 69 and 88 left out, are in `../words.md` (the lead's default, 2026-11-14); the longest names, such as "Foxtrot 42" and "Uniform" with two digits, are 10 characters. A room has no name today.
  - `merge`: null, `"joinedYours"` (a room joined the reader's: `merged-in`) or `"joinedOlder"` (the reader's room joined an older one: `joined-older`, `joined-older-renamed`). In a merge that joins (the owner's decision, 2026-11-14), everyone keeps the conversation on their screen and it carries on, with one line after the message `ui.mergeAfterKey` marking the moment. `sayNew.merged` is "A room of 5 joined yours."; `sayNew.joinedOlder` is "Your room joined an older room.", with the clash sentence when the reader's name was already taken. In `joined-older`, the earlier messages are of the room before (`previous.roomId`) and show under each sender's name as it is now. None of this is built.
- **Times.** The app writes a time in the phone's own format, which on a 12-hour phone is as long as `12:39:58 PM`; the pictures use one fixed 24-hour form. `timeShort` is a form the app does not have yet. Any line that holds a time must have room for the long form.
- **The four page-state scenes:** `before-location` (first, the step before the system's location question), `reading-older` (the room of 200 while 14 messages arrived below), `members-open` (the room of 200 with the full list of members open over the page) and `name-open` (the busy room with the person's own name open, with the way to take another). A direction that keeps the name on the page and opens nothing for it draws `name-open` as it draws `busy-twelve`, and says so in its notes.
- **`moved-typing`** (right after `moved`): the person is moved to another room mid-sentence. It is `moved` with the keyboard open and half a message in the composer, which is kept across the change of room.
- **Round 3's scenes:** `old-room` (after `quiet-two`: a room of 5 three days and four hours old, with eight messages over two hours and silences of 40 and 9 minutes), `busy-twelve-older` (after `busy-twelve`: the person scrolled back with the first eight messages in view and three new below), and `joined-older` and `joined-older-renamed` (after `merged-in`: the same merge seen from the room of five that joined the older busy room; in the second the reader is the one whose name was already taken). - **A long conversation:** `evening-ninety-nine`, `long-conversation` and `long-conversation-older` (after `busy-twelve-older`). The first is the busy room at its 99th message, nothing dropped. The other two are the same evening at 19:40: 512 messages since the reader joined, the newest 300 kept (the most the app keeps on a phone) and 212 dropped before them, among the same six speakers, with silences of 40, 25 and 12 minutes among the kept; in the third the reader is scrolled back so that the view ends at the 117th kept message, while six new ones arrived below. There are 35 scenes.
- **`messagesDroppedBefore`**, beside `messages`: how many messages the phone has dropped from the front of this conversation since the reader joined it, a whole number from 0. It is above 0 only when `messages` holds 300, the most the app keeps; with it, a direction can count the whole conversation (`messagesDroppedBefore` plus the messages it is handed). It is 212 in `long-conversation` and `long-conversation-older`, 0 everywhere else. The app does not count them today: the two scenes name it in `notHeldToday`.

## What the app's toolkit can draw

Read from the installed React Native 0.88.1's own style types, `node_modules/react-native/types_generated/Libraries/StyleSheet/StyleSheetTypes.d.ts` in the repository, and its text and component props.

**In:**

- Boxes laid out with flexbox: rows and columns (`flexDirection`), `justifyContent`, `alignItems`, `alignSelf`, `alignContent`, `flexWrap`, `flex`, `flexGrow`, `flexShrink`, `flexBasis`, `gap`, `rowGap`, `columnGap`, `aspectRatio`; width, height and their minimums and maximums; margin and padding on every side.
- Absolute positioning inside a parent (`position: absolute` with `top`, `right`, `bottom`, `left`), and `zIndex`. `display` is only `flex`, `none` or `contents`; `position` is only `absolute`, `relative` or `static`.
- Transforms: `transform` with rotate (`rotate`, `rotateX`, `rotateY`, `rotateZ`), scale and translate.
- Solid fills (`backgroundColor`), borders of each side with their own width and colour, `borderStyle` solid, dashed or dotted, corner radii (each corner its own), `opacity`, `overflow: hidden`.
- Text: `fontSize`, `fontWeight`, `fontStyle`, `lineHeight`, `letterSpacing`, `textAlign`, `textTransform`, underline and strike-through (`textDecorationLine`), and truncation with an ellipsis after a set number of lines (`numberOfLines`, with `ellipsizeMode`). With more than one line, only truncation at the end works on Android, so cut a long text at its end and nowhere else.
- A scrolling list, a multi-line text field, and a pressable area with a pressed look (a pressed look cannot be pictured here: if you want one, describe it in your notes).
- Shapes made from boxes and text: dots, bars, rings, initials in a circle, a character used as a mark. A character used as a mark (an arrow, a ring, a cross) is drawn here in this machine's typeface and will not look the same on a phone: it is a stand-in, and your notes say which icon it stands for.
- **Nothing hangs outside its parent.** On Android every view clips its children (`overflow: visible` works only on iOS), so a badge, a dot or a mark that pokes past its parent's edge is cut off there. Draw it inside the parent's box.

**Out:**

- CSS grid, `float`, tables, `position: fixed` and `position: sticky`, and any layout that is not flexbox or absolute positioning.
- Anything that shows only on hover; there is no hover on a phone.
- Pseudo-elements carrying content (`::before`, `::after` with `content`), and `:nth-child` styling that does more than the data could tell a box.
- Any image or icon file. No icon or image library is installed. If you want an icon set, name it as a request; draw nothing from it.
- Gradients, blur, backdrop effects, filters and blend modes, though the installed types hold `backgroundImage`, `filter` and `mixBlendMode`: nothing has shown that they draw alike on Android, iOS and the web build.
- **Shadows** (the lead's call, 2026-11-14): one plain outer shadow, an offset, a blur and a colour, is allowed, and only on something that opens over the page. That surface must still stand apart without it, by a border or a dimmed page behind it, because nothing has shown a shadow draws alike on Android, iOS and the web build. No shadow anywhere else, no inset or spread shadow, and none on text.
- Glass and blur materials of one platform: `expo-glass-effect` is installed, and it is iOS only.

**Type.** The system's typeface, and at most one other per direction, free to embed, with a font file the app could load. Name it in your notes and put the file in your own folder. No page may reach the network, so no web-font links. A page opened from disk may refuse a font file loaded by its path; embedding it in `direction.css` as a `data:` URL always works. (Not tried here.)

**Sizes** are in the app's density-independent pixels, one to one with CSS pixels here.

**The smallest touch target, the contrast ratios and the other numbers** come from the design brief the lead hands you. They are not restated here.

## How to see your direction

- Every scene in one appearance: `sheet.html?d=a&appearance=dark`.
- One scene alone: `one.html?d=a&scene=busy-twelve&appearance=light`.
- Several directions side by side from the same scene: `compare.html?dirs=d,e,f&scene=busy-twelve&appearance=light`, or `scene=all` for one row per scene. `dirs` names one to six directions, comma-separated, in the order drawn; left out, it is `a,b,c`. The page is as wide as its frames, and its root carries `data-directions` (the set) and `data-width` (its width in CSS pixels).

Open them from disk (`docs/plans/ui/phase3/mockups/sheet.html?d=a&appearance=light`). No server is needed or allowed.

**How a picture says what it is:** the line above the frames names the direction, the appearance, the number of scenes and an 8-digit hash of what a direction is handed: the scenes together with the model of every scene. The caption under each frame names the scene. Two directions' pictures with the same hash were drawn from the same data and the same model; a change to either changes the hash. The same facts are on the page's root element as `data-direction`, `data-appearance`, `data-scenes`, `data-hash`, with `data-ready` once every frame has drawn and `data-error` listing any scene that threw.

**A script that captures pictures** waits for `data-ready`, then checks three things before it keeps a picture: `data-error` is empty, `data-check` is 0, and `data-address-error` is absent. An address that names no direction, scene or appearance sets `data-ready` too, with `data-address-error` holding its sentence, so `data-ready` alone does not mean frames were drawn.

## What the app does not hold today

Some scenes carry `notHeldToday`: facts a design might want that the app does not have. You may draw one only by naming it in your notes, with what it would take. Across the scenes they are:

| Fact | What it would take |
|---|---|
| A time on the reader's own unsent line (sending, sent, refused, not delivered) | The message log keeping the time each own line was made; it keeps none today |
| Arrivals and departures kept as lasting lines in the conversation | The log holding event lines made from each room state's arrived and left |
| Which room merged in, and which arrivals came with it | A protocol change: the phone is told only how many rooms ended into this one |
| How many messages arrived below while reading older ones | The list following the scroll position and counting; today every new message scrolls to the end |
| How many name changes are left in this room | A protocol change: only the server counts them (3 per room) |
| Whose name changed, and what it was before | The screen comparing each room state's names with the last |
| Whether the phone is still looking for its position, or has found it and its first report is on its way | The position keeper telling the two apart; today both are "starting" |
| That the reader is about to be moved to another room | A protocol change: only the server knows a member is held |
| How many members a message actually reached | A protocol change |
| How many characters are left before the 500-character limit | The app holding the server's limit; today it learns of it only from a refusal |
| Whether a message marked not delivered did reach the room | Nothing the app can know |

Five more appear in this round's scenes: the step before the location question (`before-location`), a way to the phone's settings (`permission-refused`), trying a failed message again (`busy-twelve-failed`, `offline`), a control that takes the app back after it was opened elsewhere (`replaced`), and knowing the room the person had before (`moved`, `no-room-again`).

Not in any scene, and treated apart: the developer's made-up-position bar and the debug screen. No sentence a direction is handed mentions the debug screen: the app's two that did are replaced in `model.say.report` by the lead's words.
