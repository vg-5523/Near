# Review of the phase-4 plan

Written 2026-11-14 by the plan's reviewer (Claude Fable 5.2), for the lead. It checks `docs/plans/ui/phase4/plan.md` against the repository `C:\Users\leofo\IdeaProjects\proximity-chat` at `main` `7dec3f9`, the four branches in flight, the installed packages and the mockup in `docs/plans/ui/phase3/mockups/`.

Nothing in the repository was changed, and this file is the only one written. Two calculations were run in Node, in memory, from the mockup's own files, writing nothing: the mockup's `direction.js` was run for every scene under a stand-in `document`, and its figure generator was run alone. Everything else is from reading.

Each finding says how it is known: **read** (a line in the code, a package or the mockup), **ran** (one of the two calculations), or **reasoned** (follows from what was read, seen by nobody).

Paths are written as the plan writes them. One that begins `apps/`, `packages/`, `scripts/`, `lint/`, `docs/` or `node_modules/` is inside the repository. `direction.js`, `direction.css` and `NOTES.md` are in the mockups folder's `e\`; `shared\…` and `RULES.md` are in the mockups folder. A package's own file, such as `CHANGELOG.md` beside `expo-font`, is under `node_modules/<that package>/`. Every other path is written whole.

## Verdict

**Revise first, then hand it out.** The design is sound: pure rules held to the mockup, a model the page is drawn from, a gallery, a switch of one line. Its claims about the app and the libraries are nearly all true, and its hand-worked numbers are all correct. What has to change before builders start is the split, which as written stalls or misleads them in six places. None needs a rethink. The six, costliest first:

1. The tokens are cut from the notes, and the components need the stylesheet's numbers. Under the plan's own lint rule and the hub rule, every component builder stops to ask for tokens.
2. `RoomPage` is needed first and owned last, and "the page's model" leaves out six things the five builders need from each other.
3. After F1b lands, the plain page is unreadable on a phone or browser set to dark, until T6.
4. The gallery's fixtures and the model's test are in today's room-state shape, which the merge branch replaces, and the plan lands that branch first.
5. The first slice carries the one part of the look that is being redrawn now, drops a line the merge branch gives people, and its test decides question 3 before the owner does.
6. Two things are drawn that state what the app does not know, and one cheap change cuts the twin figures by three.

## The six findings

### 1. The token set is the notes'; the components are built from the stylesheet

**What goes wrong.** F1a's tokens are the numbers of `docs/plans/ui/phase3/mockups/e/NOTES.md`. A component that is to match the mockup "within 2 in height" also needs the paddings, gaps, insets and fixed sizes that are only in `docs/plans/ui/phase3/mockups/e/direction.css`. F2 forbids a builder to write such a number in a component, and the hub rule forbids a builder to add it to `apps/mobile/src/theme/tokens.ts`. So D, G and T1 to T5 each stop and ask the lead for a hub change, several times, while running at once; or they pass numbers through a variable, which F2 by its own account cannot see.

**How I know.** Read. The stylesheet without its embedded font is 392 lines, with 73 padding, margin and gap declarations; the line numbers below count without the font's lines. None of these is in the plan's token list: the state square (11 by 11, outline 1.5, 3 from the top; line 137), the looking square (20 by 20, outline 2; line 262), the sheet's head (padding 18, 12, 12, 24, gap 12; line 315), a member's row (40 high, gap 14, 24 at the sides; line 320), the field (44 from the left, 76 from the right, 6 from the top, padding 15 and 6; line 236). The gallery's own frame sizes (412 by 915, 412 by 615, 320 by 640) are not tokens either, and `apps/mobile/src/gallery/` is not exempt from F2. `docs/PARALLEL.md`: "A builder that needs a dependency, a config value or a token does not add it."

**The smallest cure.** Keep `apps/mobile/src/theme/tokens.ts` for what two parts or a pure rule share (the palettes, the type roles, the strokes, the geometry of the drawings). Give each component task a measures file of its own under `apps/mobile/src/theme/parts/` (`topBar.ts`, `transcript.ts`, `composer.ts`, `sheets.ts`, `beforeRoom.ts`, `gallery.ts`), which only that task edits. F2 already exempts `src/theme/`, and the colour rule still ignores only `tokens.ts`, so no colour can go there. That keeps the builders apart by the shape of the files, which is this repository's own principle. Say in each task's row that its measures are read from the stylesheet, and that its reviewer checks them against it.

### 2. `RoomPage` is needed first and owned last, and the model is not the whole contract

**What goes wrong.** G must "open every scene, drawing what exists so far", and T1 to T5 must each report "its scenes' pictures and measurements". Both need a page that puts the parts together. That page, `apps/mobile/src/components/RoomPage.tsx` with `PageFrame.tsx`, is T6's, the last task. Until then either nobody can look at a scene, or every T task edits a shell nobody was given. And five builders working from "the model's types" will each invent what the types leave out:

- **The callbacks.** "`RoomPage` draws a model and calls back", and no task defines the type of what is called back (send, change the draft, open and close a sheet, ask for another name, switch the filter, go to the newest, open the debug screen).
- **Who hides words.** M's inputs take "the filter's choice"; T2's reviewer looks for "member text through `hide`". Either the model hands over text already hidden, or the row is handed `hide`. Two tasks are told two things.
- **The polls panel.** The model is given "the polls' count". `apps/mobile/src/components/PollsSheet.tsx` needs the whole `RoomPolls` (its `vote`, `close`, `ask`, `notices`, `closings`), `seen` and `hide` (its props, lines 241 to 254). The model has no place for them, and the gallery has no polls at all.
- **What cannot be in a pure model.** The notes and T1 say the name key's form goes "by the width it measures". Section 3 puts "the form of the name key" in the vectors and has `roomPage.test.ts` compare the model with them. A pure module measures nothing. The same holds for the composer's height (the script measures with a canvas) and for the last line in view.
- **Rows that stay the same.** `roomPageModel` takes the draft, the time and "where the list stands" and returns the rows. Each key press, each tick and each scroll then makes new rows, against section 4's own "scrolling redraws the two piles and the key and never the rows".
- **The clock and the insets.** The age, the gauge and the silence to the present need a clock, and the screen has none: `apps/mobile/src/hooks/useRoomPolls.ts` says "It holds no clock … so the screen does not render on a timer". No task is given one, or a rate (the age reads in seconds for a room's first minute). Nobody is told who keeps the composer clear of the bottom inset once `FixedScreenFrame` goes, or how the gallery's frame stands in for the insets.

One claim under this is wrong: the plan says the app holds "whether another [name] is being asked for". `apps/mobile/src/hooks/useAnotherNickname.ts` returns `canAsk`, `ask` and `result` only (lines 32 to 36); `asking` stays inside it. The hook must change, though section 4 says every hook stays as it is.

**How I know.** Read, in the plan's sections 3 to 6 and the files named. The cost of new rows on every scroll is reasoned.

**The smallest cure.** M lands, beside the model's types: the type of the callbacks; a slot in the page for the polls panel, filled by `RoomScreen` and empty in the gallery; one line saying the model hands over text already hidden (M then takes `hide`, not the choice); and a list of what a component decides from its own layout (the name key's form, the composer's height, the last line in view), which leaves the scene vectors. `roomPageModel` becomes a joining of part functions, each from its own inputs, and `useRoomPage` remembers each part by those inputs. Move `RoomPage.tsx` and `PageFrame.tsx` from T6 to G as a shell with one named slot per part, a placeholder until that part lands; each T task then changes its own slot line and nothing else, and T6 shrinks to the hooks, the route and the deletions. Give T6 the clock, with its rate, and `PageFrame` the insets.

### 3. After F1b, the plain page cannot be read in dark

**What goes wrong.** F1b makes `AppText` take its colour from the theme, which follows the phone. The plain page's own styles still use today's light colours. On a dark phone or browser the reader's own messages and every member chip become near-white text on a near-white ground. That lasts from F1b's landing to T6's, which is most of the work. F1b's own "done" asks for the plain page in dark, so its builder will find it, and the cure it will reach for is editing `ChatScreen.tsx` and `PollsSheet.tsx`: outside its list, and inside the merge branch's diff.

**How I know.** Read: `apps/mobile/src/screens/ChatScreen.tsx` lines 346 to 365 (`backgroundColor: colors.surface` under the chips and the reader's messages, `borderColor: colors.border`), and the same tokens in `PollsSheet.tsx` and `OverrideBar.tsx`. The dark `ink` is `#EBEBEB`; today's `surface` is `#f2f4f7`. In the web build it happens whatever `app.json` says: react-native-web's `useColorScheme` reads the browser's `prefers-color-scheme` (`node_modules/react-native-web/dist/exports/Appearance/index.js`). The contrast is reasoned from the two values.

**The smallest cure.** One line in F1b: the root's `ThemeProvider` is given `appearance: "light"` until T6, which removes it. The gallery uses the override to show dark. F1b's "done" becomes: the plain page and the debug screen in light; dark in the gallery only.

### 4. The fixtures are in a shape the merge branch replaces

**What goes wrong.** The plan lands `t3/preserve-conversations-on-merge` before M. That branch changes a room state: `roomsEndedInto` goes, `joined` and `mergedFrom` come, and a fifth reason, `merged`, is added (the plan's table leaves the reason out). The mockup's scenes are in today's shape. `apps/mobile/src/gallery/galleryScenes.ts` is to refuse a fixture that fails the protocol's schema, and `roomPage.test.ts` builds its models from the same scenes. So once the branch lands, every scene with a room is refused, and M's test and G have nothing to draw. V1 "needs nothing" and is meant to run before the branch lands; nobody is given the translation or the second run.

Three smaller things sit with it:

- **The plan's hash is already stale.** The scaffold now has 35 scenes, not 34, and the data hash is `e6ecb668`, not `7e0acb76`: `evening-ninety-nine` is new, and `shared\scenes.js`, `shared\model.js` and `RULES.md` changed at 21:21, after the plan was written. `direction.js` is unchanged (its SHA-256 is the plan's). This is the change the plan expects, and it shows the step the plan lacks: who runs the scripts again, and when.
- **Not all of a scene is "already in the app's own shapes".** `seenNicknames` is a plain object where the app holds a `Map` with a room id; `anotherName` is `{ mayPress, asking, noMoreHere, lastOutcome, changesLeft }`; `connection` is a bare state. `scripts/lineage-scenes.ts` needs a written mapping.
- **The format check.** `prettier --check .` covers every generated file, and `.prettierignore` holds only `*.md` and the lockfile. A nested data file of some 600 KB must come out exactly as the formatter writes it (as `scripts/lib/cuss-list.ts` does for a flat list), or it needs a line in `.prettierignore`, a hub file the plan does not list.

**How I know.** Read: `git diff main...t3/preserve-conversations-on-merge -- packages/shared/src/protocol/rooms.ts`; in `shared\scenes.js`, 30 `roomsEndedInto` and no `mergedFrom`, `joined` or reason `merged`. Ran: the scene count and the hash, by the scaffold's own `dataHash` (`shared\frame.js`, line 26). That the schema then refuses the fixtures is reasoned: the two new fields are required, and the fixtures have neither.

**The smallest cure.** Split V1. **V1a**, now, needs nothing: the vectors of the pure rules (figures, gauge, pile, silence) and the stand-in `document`. **V1b**, after the merge branch lands: the scenes and each scene's page vectors, with the translation to the protocol's shape written in `scripts/lineage-scenes.ts` (`roomsEndedInto` to `joined`, `mergedFrom` empty except in the two `joined-older` scenes, whose reason becomes `merged`), and the three mappings above. Add one line to section 6: the lead runs both scripts again at every change to the mockup and before T6, and the scripts take a `--check` that fails when the folder's hash is not the one in the generated header. Say which way the generated files meet the format check; running the formatter's own function inside the generator needs no hub change.

### 5. The first slice: later than it need be, on a rule in flux, with two steps back

**What goes wrong.**

- **It builds what is being redrawn.** How the stack counts is being drawn two ways for the owner to pick. The first slice includes the stack tied to the scroll: the split at the last line in view, the foot's pile, the "new messages" key and `useTranscriptFollow`. That is also the riskiest code in the plan: a list that is not inverted and follows only at the newest, with which line is in view read from the list. T2 is the only L. Whichever way the owner picks, one way may need what the phone does not count: the mockup's `messagesDroppedBefore` is "not counted by the app today", and counting it is a change to `apps/mobile/src/lib/messageLog.ts`, which the plan lists as staying as it is and the merge branch is rewriting. That is not "a token or one rule".
- **A line people will have goes away at the switch.** Once the merge branch lands, the plain page draws its marker line ("A room of 5 joined yours.", "Your room joined an older room."). The first slice "leaves out the row that marks a merge" until X1, so T6 takes away the one line the owner chose a merge to have (2026-11-14: "with one line marking the moment").
- **The test answers question 3.** `composerLook.ts` is "the script's `composer`, over `chooseSend`", and M's test holds each scene's model to what the mockup drew. In `reconnecting` and `offline` the mockup draws Send off; `chooseSend` answers "send" there, and that is the owner's standing word (2026-11-14: "with no connection Send takes a message, holds it ten seconds"). M's builder must either fail its own test or change behaviour the owner has not changed.
- **The way to the debug screen can vanish where it is needed.** The long press is on "the gauge or the empty head". The plan itself says `EmptyHead` "can go if the re-check says so". On an emulator every check needs a made-up position, set on the debug screen, and Expo Go has no address bar.
- **"Room ended" has no sentence.** T5 draws it in the first slice; its sentence is on C1's list and W does not land it.

**How I know.** Read: `git diff main...t3/preserve-conversations-on-merge -- apps/mobile/src/screens/ChatScreen.tsx` (its `MarkerLine`); `apps/mobile/src/lib/sendChoice.ts` lines 32 to 43; `direction.js` lines 705 and 728; `RULES.md` on `messagesDroppedBefore`; the plan's sections 0, 4 and 7. That react-native-web's scroll view does not keep a reader's place is read: `maintainVisibleContentPosition` is in React Native's types and occurs nowhere in react-native-web's scroll view or lists.

**The smallest cure, and my order.**

- Take the scroll-tied split, the foot's pile and the "new messages" key out of the first slice. In it the head's pile counts the lines the phone holds and the list follows the newest, as the plain page does. They become T2b, after the owner picks, and the pile's count is one named input of the model, so that either drawing is one rule.
- T2 draws a marker line as a plain quiet row with the branch's own sentence. X1 then adds only the drawing.
- Send's look while the connection is down goes behind one switch, like the reach row, set to today's behaviour; the `reconnecting` and `offline` scenes leave the vectors until the owner answers.
- `PageFrame` owns a fixed press area at the top left on every page state, whatever is drawn there.
- Drop "room ended" from T5, or move its sentence into W.

My order: F1a (with finding 1's files, and the root pinned to light) → F2, F1b, V1a, P and W at once → M and D → G with the page's shell → T1, T2 (no scroll-tied pile), T3 (composer and strip), T4 with T4b, T5 (four pages) at once → T6. Then V1b's whole-scene vectors and the measuring, T2b, C1 and the rest as the plan has them. It waits on the merge branch only at M, as the plan already allows on the lead's word.

### 6. What is drawn that the app does not know

The plan's rule is "the app draws nothing that states something it does not know". Two things break it, and the stand-in can be made three times better for nothing.

- **A silence says the room was quiet. The phone knows only that it heard nothing.** The server keeps no messages, so a phone that was offline, or whose app was in the background, never gets what was said meanwhile. The gap between the last line before and the first line after is then drawn as a silence to scale, and the silence to the present keeps growing while the connection is down. No scene shows it: in `offline` and `reconnecting` the last line is under a minute old. *Reasoned.* The cure is the designer's and the lead's to choose; the cheapest honest one is to draw no silence to the present unless connected, and to draw a gap that holds a time without a connection in the dotted "not known" line. That needs the page to keep when the connection was last down, which no task has. It is a product choice, not a builder's.
- **Past 300 the head's pile states a count the app knows is short.** The notes say so themselves. It belongs with the choice of how the stack counts (finding 5).
- **The stand-in number.** Checked against what a phone holds (`packages/shared/src/protocol/rooms.ts`, `memberSchema`: a member key, a name and whether they are live; a delivered message carries its sender's key too):
  - *The same on every phone:* yes, every member's phone holds the same room id and the same keys. Only if the room id is the reader's room now, for every line. The plan does not say which room id; after a merge a carried line has the old one (`message.roomId`), and a builder who uses it gives one person two figures in one conversation.
  - *New in every room:* yes, bar one chance in 310.
  - *Tells a phone nothing new:* yes. Both inputs are already on the phone, and a figure cannot be turned back into a key. A person who leaves a room and returns has a new name and the same figure; that adds nothing, since their old lines already move to the new name (`senderNickname` goes by the member key).
  - *The arithmetic:* right. With 310 numbers, 12 people: 19% of rooms hold two alike in figure and colour, 35% two of one shape; 6 people: 5%.
  - *The cheap gain:* a figure's look has 930 forms, not 310 (shape and bar repeat every 310, colour every 3, and the two share no factor). `mod 930` in place of `mod 310` takes the first number from one room in five to one in fourteen, for one constant. In the room of 200 it takes the expected pairs of twins from about 64 to about 21. *Reasoned from the script's rule; the script was read and its generator run.*
  - Telling who is who was the owner's one complaint about the look (2026-11-14: "it's hard to quickly tell who's who"). The twins belong on the list of pictures the owner sees, which today leaves them out, and X2 is the cure to bring forward.

## Lesser findings

Each is one line in the plan.

**Libraries**

- `BackHandler` in the web build is not usable: `node_modules/react-native-web/dist/exports/BackHandler/index.js` writes `console.error('BackHandler is not supported on web and should not be used.')` each time a listener is added, and in a dev build Expo's log box shows errors. `Sheet.tsx` needs a `.native` and a `.web` twin, or a platform test. *Read.*
- A font file cannot be imported as written. `node_modules/expo/types/global.d.ts` declares modules only for style sheets, so `import … from "….ttf"` fails the type check; `require` fails the linter (`@typescript-eslint/no-require-imports` is off only for `apps/*/*.cjs`). F1b needs either a declaration file under `apps/mobile/src/` or a one-line disable with its reason. The plan gives the question to F1a, which writes no import. *Read.*
- Try the plain map form of `useFonts` first on a phone, not second. `loadAsync` is in every SDK 58 native module (`android/…/FontLoaderModule.kt` line 41, `ios/FontLoaderModule.swift` line 21), and 58.0.0 already "instanc[es] a variable font's `wght` axis at each weight" for fonts loaded with `useFonts` on Android and applies `fontWeight` on iOS (`CHANGELOG.md`). The family form needs `loadFontFamilyAsync`, which came in 58.0.1; whether the Expo Go on the emulators has it cannot be told without running. The family form with `"100 900"` is for the browser. So `useAppFonts.native.ts` and `useAppFonts.web.ts` from the start. *Read; what Expo Go holds is not known.*
- `PixelRatio.getFontScale()` is always 1 in the web build (react-native-web's `Dimensions` sets `fontScale: 1`), and it is read once, not followed. C2 can be seen only on an emulator; `useWindowDimensions().fontScale` follows a change. *Read.*
- "Upright only" holds only where Expo Go honours `orientation`. A phone's browser, the iPhone's fallback, turns freely: the web's `orientation` field is for an installed page. *Read in the config types; reasoned for the browser.*

**The app as it is**

- `serverNowMs` is used by `apps/mobile/src/hooks/useRoomPolls.ts` (lines 31 and 180) and tested in `apps/mobile/src/lib/polls.test.ts` (lines 27 and 301 to 305). `polls.ts` itself never calls it. Moving it touches the hook and the test, not "one import line in `polls.ts`". The merge branch also edits `polls.ts`. *Read.*
- "Whether the permission was ever asked" is not held: `apps/mobile/src/lib/position.ts` reads only `permission.granted` (lines 50 to 57). B1 must widen `DeviceSource`, which `t3/android-position-diagnostics` also changes. *Read.*
- The members sheet in the mockup draws the app's member label, "(you)" and "(away)" (`shared\model.js` line 129, `direction.js` line 875). Section 7 deletes that label with Z1. Say how T4 marks the reader and someone away.
- T6's words to change are also in `docs/PHONES.md` on `t3/phone-emulator-dev-tools` ("tap **Debug** at the top right", line 74) and in `docs/zones/rooms.md`, which names `ChatScreen.tsx` and "its five hooks".

**The split**

- "T1 to T5: no file is shared" is not so: each adds a line to `apps/mobile/src/gallery/index.ts`. They are keep-both conflicts, as the handler index has; say so.
- T2 and T3 meet in behaviour: the list's bottom inset is the overlay's measured height, and the "new messages" key needs what `useTranscriptFollow` holds. Both are in the model or neither can finish.
- The key with its heavy left and bottom edge and turned corner is drawn by T1 (two keys), T3 (new messages), T4b (polls) and F1b (the secondary button). Nobody owns it. Give D a `KeySurface.tsx`.
- F2's rule has to be registered on the plugin object in `lint/workspace-imports.js` (lines 245 to 247) or built in `eslint.config.js`. Add to F2 a ban on importing `apps/mobile/src/gallery/` from outside it and `apps/mobile/app/gallery.tsx`; otherwise one static import puts the fixtures in the built bundle and the gate says nothing.
- C4 is "lines across the components": it meets every other task after the switch, so it runs alone.
- G adds a row to `apps/mobile/src/screens/DebugScreen.tsx` and needs a sentence for it in `apps/mobile/src/wording.ts`; both are in `t3/android-position-diagnostics`' diff (136 lines of wording).

**What a builder would get wrong**

- `memberCue`: which room id (above); which FNV-1a (32 bits, by `Math.imul`, over which bytes); and no vector holds it, so its test needs hand-worked values and the gallery's "held" mode is held by nothing.
- The figure sizes: the script is called with 13, 16, 20, 23 and 64 and draws 14, 17, 20, 23 and 64 wide. The vectors are keyed one way and `FIGURE_SIZES` the other.
- A message's time: the mockup's is fixed to British form and UTC; the gate runs on a machine five hours behind. If the model carries the text, `roomPage.test.ts` fails here. The model carries the time and whether it shows; the words are made at draw time.
- The silence rule must not be ported from the script. The script subtracts seconds of the day and takes the present "mod 24 hours", which is wrong across midnight and past a day. The plan's rule in milliseconds is right, and it agrees with the script on every one of the 35 scenes (ran). No scene crosses midnight, so the test needs two hand cases: across midnight, and a gap over a day (10 ticks).
- D's "within 1 of the mockup's `marks.png`, `ages.png` and `long.png` … by measurement": a picture has no classes to measure. The rectangles are already held by P's vectors; D's check is by eye.
- "The time to draw 310 figures, written down" and "the frame times … against the brief's B9" need the number that fails.
- The gauge and the age in words can disagree for half a minute at a unit's edge: the gauge takes whole minutes, the words round to the nearest. The vectors will hold both. It is the mockup's; tell the designer.

## The ten checks, in brief

**1. Claims about the app.** All but three are true, by the lines read: the room state's fields (`packages/shared/src/protocol/rooms.ts` lines 103 to 113), the delivered message's (`messages.ts` lines 79 to 92), the log's 300 lines and its kinds (`messageLog.ts`), `memberChips`, `readerNickname`, `senderNickname` and `rememberNicknames` (`memberList.ts`), `chooseSend` and `canPressSend`, the five connection states and "not configured" (`useConnection.ts`), the root's `KeyboardAvoidingView` (`app/_layout.tsx` line 38), `minTouchSize` 44, the one `APP_RESTRICTED_SYNTAX` list, the hooks' order in `ChatScreen.tsx` (lines 222 to 231), the trap in `useRoomMessages.ts`. The three: "whether another is being asked for" (finding 2), "`polls.ts`, which then imports it", and "whether the permission was ever asked". Of what the designer left unread, the plan leans on `DebugScreen.tsx`, the position keeper and `position.ts`; all were read here, and nothing else in them contradicts it.

**2. Claims about a library.**

| Claim | Verdict | Seen first by |
|---|---|---|
| `expo-font` is part of every Expo Go for this SDK; installed at 58.0.12; the dependency test passes it | Confirmed: `node_modules/expo/package.json` (`"expo-font": "~58.0.12"`), `expo/bundledNativeModules.json` | F1a, the gate |
| One variable file, weights by `fontWeight`, on Android from API 29 and on iOS | Confirmed in `expo-font/build/Font.types.d.ts` and `CHANGELOG.md` 58.0.0 and 58.0.1. The emulators' image is Android 37 | F1b, an emulator; an iPhone at the first trial |
| The family form loads in Expo Go | Cannot be told without running | F1b, an emulator. Use the map form first |
| In a browser: an `@font-face` rule, `document.fonts.load`, 12 seconds | Confirmed: `ExpoFontLoader.web.js` lines 194 and 197 | F1b, the web build |
| Before it loads: the system face, nothing blank | Confirmed for the hook (`FontHooks.js` starts `false`); the rest is the plan's own design | F1b |
| `orientation` and `userInterfaceStyle` exist, and without the second the app "defaults to `light`" | Confirmed: `@expo/config-types/build/ExpoConfig.d.ts` lines 54 and 58 | F1a |
| Expo Go honours them | Cannot be told. `expo-system-ui` is not installed, and the type says Android needs it "in your project" | F1b, an emulator |
| `useColorScheme` in the web build | Confirmed, and it follows the browser whatever `app.json` says | F1b |
| Shapes are views; no drawing library | Confirmed: `react-native-svg` is not installed | D |
| Dashed on one side, a turned corner on uneven borders, 1.5 wide, `boxShadow` | The types allow them (`StyleSheetTypes.d.ts` lines 745 and 772: one `borderStyle` for all sides). How Android draws them: cannot be told | F1b's shape probe, before D |
| No thickness or offset for an underline | Confirmed: only `textDecorationLine`, `Style` and `Color` (lines 838 to 840) | D |
| `BackHandler` "exported by react-native-web" | True, and it logs an error when used | T4 |
| `Linking.openSettings`, `isReduceMotionEnabled`, `getFontScale` | Declared; the last is 1 in the web build | B2, B5, C2 |
| The web list keeps a reader's place when lines above go | Contradicted: no `maintainVisibleContentPosition` in react-native-web | T2b |
| The web list says which lines are in view | Confirmed: its `VirtualizedList` has the viewability helper | T2b |
| `testID` becomes `data-testid` | Confirmed: `createDOMProps/index.js` line 410 | G |
| A `__DEV__` test keeps the gallery out of a built bundle | Likely: the installed transformer folds constants (`@expo/metro-config/build/transform-worker/metro-transform-worker.js` line 367) before it collects dependencies (line 425). Only the order was read | G's search of `apps/mobile/dist` |

**3. The split.** In findings 1, 2 and 4, the lesser list and the table below. Hub changes: F1a, F2 and Z1 are marked and alone. Unmarked: every token a T task will need (finding 1), and `.prettierignore` if the generated files need it. `main` stays usable after every landing but F1b's (finding 3) and T6's (the marker line).

**4. The pure rules.** `direction.js` runs in Node as it stands: all 35 scenes, none throws (ran). It touches `document.createElement` and `createTextNode`, `className`, `style`, `setAttribute` and `removeAttribute`, `classList.add` and `contains`, `children`, `appendChild`, `cloneNode(true)`, `querySelector(".e-gutter")`, `querySelectorAll("[data-press]")`, a canvas's `measureText`, and `window.DIRECTIONS`; `model.js` needs `window` and `Intl`. A stand-in of about 25 lines is enough. Two limits: the count of a draft's lines is whatever the stand-in's canvas says, so the composer's height in `moved-typing` and `keyboard-open` is not a vector; and nothing of the stylesheet is in the vectors. Who checks the table: the hand numbers of section 3, every one of which I worked again and found correct (155 masks, the first 22 and the last 5, the five figures, the seven silences, the five piles and three heights, the four gauges), and V1's reviewer, who reads that the script is run and not rewritten. The app's rule and the mockup's can still drift with the tests passing in four places: vectors nobody made again (already so); the held mode; the stylesheet's numbers; what a component measures.

**5. The stand-in.** Finding 6.

**6. A way to look.** In a built bundle the gallery is very likely out, and G's search proves it. In Expo Go and in the web build served by the dev server, which is how every phone runs the app today, `__DEV__` is true: `/gallery` opens by its address and from the debug screen. It shows made-up data only, and it goes with the debug screen on the lead's list for before real users; the plan should say so plainly. It does not break the gate and needs none of the mockup's files at run time. Comparing by eye and by measurement works in a browser: `measure3.js` exists, and so do the scaffold's pages. Whether a builder has a browser tool is not known, and five tasks' "done" rests on it: settle it with one builder before T1 to T5 start. Emulators are two, one agent each, so those pictures are the lead's, as the plan says.

**7. What is on `main` and not in the mockup.** The filter goes to the name sheet (T4) and polls behind a third key (T4b), both in before T6, so nothing a person can do is lost at the switch. The made-up-position bar stays in the root layout, above the page. The debug screen: the lesser of finding 5. Lost at the switch: the marker line (finding 5). Both moves change what a spec's author sees, and both specs are Ethan's: by the lead's own default (`docs/DECISIONS.md`, "If it changes something the feature's author would see, the author looks first") he looks before T6 lands. The plan names only the owner.

**8. The first slice.** Finding 5.

**9. The three questions.** The reach row and Send while the connection is down are the owner's; the second reverses something they let stand. "Name" for "nickname" is not theirs alone: the wording is the lead's (`docs/plans/ui/phase3/words.md`), the pictures the owner chose already say "name", and the spec's author is Vrishin. It is asked now and does no harm; W should not wait on it. Missing, and a person's to settle: whether a silence may be drawn over a time the phone was not listening (finding 6); the twins, as a picture for the owner; and Ethan's look at where his two features moved. One of the plan's own defaults is a setting in disguise: "until themes exist the app follows the phone". The owner said a person will choose a theme and did not say what holds until then; mark it the lead's default and show both appearances on the queue.

**10. What a builder would get wrong.** The lesser list's last part, and finding 2.

## The tasks, the files each really touches, and where they meet

"Also" is what the plan's own list leaves out.

| Task | Also touches | Meets |
|---|---|---|
| F1a (hub) | The measures files of finding 1, if taken | Every task, through tokens |
| F2 (hub) | `lint/workspace-imports.js` or the plugin built in `eslint.config.js`; the gallery import ban | F1b (its code must pass the rule, whichever lands second); G (frame sizes) |
| F1b | A `*.ttf` declaration or a reasoned disable; `useAppFonts.native.ts` and `.web.ts`; the root pinned to light | G (`GalleryScreen.tsx`, `gallery/index.ts`); the merge branch only if it edits `ChatScreen.tsx` or `PollsSheet.tsx`, which finding 3's cure avoids |
| V1 | The format check; a second run after the merge branch | The merge branch (the shape); P, M and G (the generated files) |
| P | Nothing | F1a (geometry), V1a (vectors) |
| W | A new `apps/mobile/src/lib/format.test.ts` (none exists) | `wording.ts` in all three app branches in flight: merge (5 lines), send limit (2), diagnostics (136) |
| M | `apps/mobile/src/hooks/useRoomPolls.ts`, `apps/mobile/src/lib/polls.test.ts`; `useAnotherNickname.ts`; the callbacks' type | The merge branch (`polls.ts`, `messageLog.ts`, `memberList.ts`, the room state); T1 to T6 |
| D | A line in `gallery/index.ts`; `KeySurface.tsx` if taken | G and every T on `gallery/index.ts` |
| G | `GalleryScreen.tsx` (F1b's), `DebugScreen.tsx`, a sentence in `wording.ts`; `RoomPage.tsx` and `PageFrame.tsx` if taken | `t3/android-position-diagnostics` (`DebugScreen.tsx`, `wording.ts`); every T (the shell's slots) |
| T1 | A line in `gallery/index.ts`; its measures | T4b (the third key's slot); C2, X3 |
| T2 | The same; the marker row | T3 (the bottom inset, the follow state); B3, B5, X1 |
| T3 | The same | T2; C1 (the card), C2, B4 |
| T4 | The same; a twin for the back key | T4b (`Sheet.tsx`); X2 |
| T4b | The `polls.toggle` sentence goes | T1, T4; the merge branch (`PollsSheet.tsx`, its header) |
| T5 | The same; the room-ended sentence | C1, B1, B2, X3, X4 |
| T6 | `docs/PARALLEL.md`, `docs/PHONES.md` (on the dev-tools branch), `docs/zones/rooms.md`; `ScreenFrame.tsx` (F1b's); the clock | The merge branch (`ChatScreen.tsx`); everything after it |

**Pairs the plan runs at once.** F2, F1b, V1, P and W: no file in common; F1b and F2 meet in the rule, and P waits on V1's file. M, D and G: G follows M; D and G meet in `gallery/index.ts`. T1 to T5: `gallery/index.ts`, one line each; T2 and T3 in behaviour. After T6, "in any order by file" holds one task at a time for each file, and C4 touches them all.

## What was read, run and left

**Read whole:** the plan; `CLAUDE.md`, `docs/CONVENTIONS.md`, `docs/PARALLEL.md`, `docs/PLATFORM.md`, `docs/zones/mobile.md`, `docs/zones/rooms.md`, `docs/zones/gate.md`; `docs/DECISIONS.md` from its line 60 to its end; `eslint.config.js`, the root `tsconfig.json` and `vitest.config.ts`; the app's manifest, `app.json`, four tsconfigs and Metro config; the three route files; every file under `apps/mobile/src/components/`; `ChatScreen.tsx` and `DebugScreen.tsx`; `tokens.ts`, `wording.ts`, `dependencies.test.ts`; the hooks `useRoomState`, `useRoomMessages`, `usePositionKeeper`, `useRoomPolls`, `useAnotherNickname`, `useSeenNicknames`, `useCussFilter`, `useConnection`, `useOpenDebug`; in `lib`, `memberList`, `messageLog`, `sendChoice`, `format`, `nicknameChoice`, `polls`, `positionKeeper`, `position`; the two protocol files; of the design, `direction.js`, `shared\model.js`, `RULES.md`, and `NOTES.md` from its head to the end of Round 3.

**Read in part:** `direction.css` (its rules for keys, sheets, strips, cards, the field and the squares, and its counts); `shared\frame.js` (the hash); `shared\scenes.js` (its head, and by script); the four branches' diffs for the app, the protocol and the tools (the merge branch's log, hook, screen, member list and protocol whole; the others by their file lists and the lines quoted); `docs/specs/004-room-names.md`, `docs/REVIEW.md` and `docs/ANDROID-SETUP.md` by search; in the packages, `expo-font` (its types, hooks, `Font.js`, `FontLoader.js`, the changelog to 58.0.0, the native function names, the web loader's lines quoted), `expo`'s dependencies, types and bundled-modules list, `@expo/config-types`, react-native's style, linking and scroll-view types, and react-native-web's `BackHandler`, `Appearance`, `useColorScheme`, `Dimensions`, `PixelRatio`, `AccessibilityInfo` and its list.

**Ran, in memory:** `direction.js` with `scenes.js` and `model.js` for the 35 scenes, comparing its silences with the plan's rule; the figure generator, the hash, and the silence expression at each doubling.

**Not read:** the rest of `apps/mobile/src/lib/` (the socket client, the stores, the keepers of feature state, the filter's rule, identity, address, log, storage) and the hooks `useAppWiring`, `appServices`, `useFeatureState`, `useWhoami`, `useSavedPositionEditor`, `useMadeUpPosition`, `useGoBack`, `useAppReturnedToFront`, `useLogFailure`; every test file but `dependencies.test.ts`; the server; `docs/TEAM-BRIEF.md`, `docs/SPEC-INTAKE.md`, `docs/KNOWN-ERRORS.md`; `words.md`, the brief, the structure, the critic's rounds, and every picture. The brief asked for the app whole; this much was not. Nothing was seen in a browser, on an emulator or on a phone.
