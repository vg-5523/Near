# Second review of the phase-4 plan

Written 2026-11-14 by the plan's second reviewer (Claude Fable 5.2), for the lead. It checks the revised `docs/plans/ui/phase4/plan.md` against the first review (`docs/plans/ui/phase4/plan-review.md`), the repository `C:\Users\leofo\IdeaProjects\proximity-chat`, the merge branch's worktree `C:\Users\leofo\.t3\worktrees\proximity-chat\t3-0c36a7a0`, the installed packages, and the mockup in `docs/plans/ui/phase3/mockups/` as it stands now.

Nothing was changed and this file is the only one written. `main` moved while I read: `8eed52d` landed `t3/android-position-diagnostics`.

Each finding says how it is known: **read** (a line in the code, a package, the mockup or a branch's commit), **ran** (a calculation in memory, listed at the end), or **reasoned** (follows from what was read, seen by nobody).

Paths are written as the plan writes them: one that begins `apps/`, `packages/`, `scripts/`, `lint/`, `docs/` or `node_modules/` is inside the repository; `direction.js`, `direction.css` and `NOTES.md` are in the mockups folder's `e\`; every other path is written whole.

## Verdict

**Hand out step 2 now, with three lines added to F1b's section. Revise five places before step 3.** The revision took every finding of the first review, and its seven departures are sound against the code. What is left is smaller than last time and all of it is text in the plan:

- **Step 2.** F2 and P go out as written. F1b goes out once finding 3 below is in its section (the theme has no way to carry the text scale or the system face to the parts). W and V1b go out as written when their branches land.
- **Before M and G (steps 3 and 4).** Findings 1, 2, 4, 5 and 6: the contract has no part for the two sheets; the placeholders' props and the shell's measures belong to nobody; T4b breaks the plain page's polls; the model meets the mockup only after five builders have started; and nobody is told to draw the line through the conversation.

Nothing needs a rethink.

## For the two tasks running now

### F1a (`t3/add-lineage-theme-tokens`; its commit `fe56780` was read)

1. **`PILE.outline` is 1.5 in the plan and in the commit. The mockup says 1.** `NOTES.md` lines 202 and 217: a dropped message's brick, a slab and a bar are each "outlined 1 px in grey"; `direction.css` lines 356 and 396: `border: 1px solid`. Change the one number. *Read.*
2. **The commit adds a second switch, `PILE_DRAWN_AS`, to `tokens.ts`. The plan has `PILE_WAY` in `apps/mobile/src/lib/pile.ts`** (sections 3 and 9), and says the look has one switch in the hub file. Two names for one choice will meet at PL. Smallest: F1a takes its constant out; the plan stays. *Read.*
3. **`"userInterfaceStyle": "automatic"` lands at step 1, and the page is pinned to light until T6, or for good if the pin stays.** The pin holds the app's own colours only. On a phone set to dark, what the system draws would follow dark over a light page: the status bar's text, scroll indicators, the keyboard. The installed router sets no status bar style of its own (`node_modules/expo-router/build`: the native stack passes `statusBarStyle` only when a screen gives one), so the platform's default decides, and on an iPhone that default follows the interface style. *Reasoned; what Expo Go does is not known to anyone.* Smallest cure: F1a leaves the line out, and T6 adds it with the pin's removal, as one switch. F1b can set it in its own worktree to look. If the line stays, F1b's "done" gains: the plain page's status bar on an emulator set to dark.
4. **Optional.** `PILE` lacks the box's own offsets: at x 2; 2 above the pieces, 1 between the upper pieces and the bricks, 1 below; a block of 3 rows growing and 4 exact (`NOTES.md` lines 200 to 205). Add them now, or say in PL's row that `pile.ts` holds them, or "PL needs no hub change" is not true.
5. **What holds, so nobody re-checks it.** All 26 contrast numbers in the plan equal the palette's to two places (ran). The palette equals `direction.css` as it stands. Every `font` the stylesheet declares has a role in the commit: the builder added five the plan's table lacks (`lifeText`, `nearestDistance`, `nearestCount`, `nearestText`, `newMessages`); the selectors of the first three are dead rules, used nowhere in `direction.js`, so F1a's reviewer need not ask what they are for. The font file is binary to git under `.gitattributes`' `* text=auto`.

### V1a (`t3/lineage-mockup-vectors`; nothing committed yet)

1. **The mockup moved again after the plan was revised.** `direction.js` is now of 22:04 with SHA-256 `03e1edc9…2e47` (the plan: 21:31, `ba5a7e43…76e4`); `direction.css` is of 22:05 and `NOTES.md` of 22:09. The header records the hashes the builder finds, not the plan's. Section 3's hand numbers still hold on the script as it stands: I worked the pile's nine rows and the bar's four against the code, and ran the five hashes. *Read and ran.*
2. **The script gives out only `render(model, env)`, its `options` (`reach`, `textScale`, `stack`) and `window.pageModel(scene)`.** The figure, gauge, silence and pile functions are private to it. So "run as it is" means: make up scenes, render whole pages, and read the pieces out of the stand-in's tree. That is fine, and it sets two limits the plan does not state: a silence's gap comes from times of day, so every gap stays inside one day; and "the pile for 0 to 600, both ways, head and foot" is some 2,400 page renders. *Read: lines 369, 437, 976.*
3. **The "exact" pile ignores dropped messages** (`direction.js` lines 385 and 386; `NOTES.md` line 216). Exact vectors with and without dropped ones will be the same. That is the mockup, not a fault in the stand-in. The plan's section 3 still says both ways count them.
4. **`scripts/lib/cuss-list.ts` does not call the formatter:** it writes its lines by hand (`cussListModule`, lines 90 to 106). For nested data, call prettier's own `format` with the repository's `.prettierrc.json`. A bare import in `scripts/` passes the lint: `lint/workspace-imports.js` checks only extensions and absolute paths for a file outside every workspace (its header, lines 21 to 23). *Read.*
5. **"Section 3's hand numbers are found in it" cannot hold for three rows:** the bar's heights (M's rule, drawn only with `textScale`), the stand-in hashes (not in the mockup), and the silence across midnight and over 25 hours (the script cannot make either). Done means: the figure table, the five figures, the silences inside a day, the gauge and the pile.

## The six findings

### 1. The placeholders' props and the shell's measures belong to nobody

**What goes wrong.** Three things, all at G or at step 5:

- G draws each placeholder as "a labelled box of its part's size", `PageFrame` has a press area of 32 by 48, and the page keeps a greatest width. F2 refuses each of those numbers in a component. G owns no file under `apps/mobile/src/theme/parts/`: `gallery.ts` is F1b's and holds the frames. T4b has none either, for `PollsKey`.
- G writes each placeholder "with its final props", from the "Given" column of section 4's table. Nothing says how a prop follows from the contract. The first T task that needs one more value must edit `RoomPage.tsx`, which is the shared file the fourteen placeholders exist to keep closed.
- What a T builder does when the contract is short is written only as the lead's side (section 8, last row: "ordered by the lead and landed alone"). The builder is not told to stop, to go on, or what it may not touch.

**How I know.** Read: G's and T4b's rows in section 6; section 4's "Each component"; F2's rule 1.

**The smallest cure.** Three lines. G owns `apps/mobile/src/theme/parts/page.ts`, and T4b `apps/mobile/src/theme/parts/pollsKey.ts`. Section 4 says: a placed part's props are its part of the model, whole, the actions, and only the extra its row names (an element, an inset); so a field added to the contract reaches the part with no change to `RoomPage.tsx`. And "The first slice" says: a T task that finds the contract short reports the field, goes on with a stand-in value on its board, and edits neither `roomPage.ts` nor `RoomPage.tsx`.

### 2. The contract has no part for the two sheets, and does not say what `pollsPanel` is

**What goes wrong.** Point 1 lists the model's parts: the strip, the bar, the rows, the tail, the overlay, the piles, the composer, the page with no room, what is open. T4 builds two sheets from none of them. It needs, and they are not there:

- for the members sheet: each member's key, name, whether the reader, whether away, and figure number; and the values of its two header sentences;
- for the name sheet: `canAsk`, `isAsking`, the result and its tone, and the filter's choice (`isOn`, `isSaveFailed`, or not yet read).

Point 2 gives the actions for both ("ask for another name", "switch the filter") and no state to draw them from.

`pollsPanel` is "the panel as an element". Whether that is the sheet with its dim and its Close, or only what goes inside one, is not said. `Sheet.tsx` is T4's and is not one of the fourteen, so G's `RoomPage` cannot wrap anything in it. G, T4b and T6 each have to guess the same answer.

**How I know.** Read: section 4, points 1, 2 and 4; `direction.js` lines 935 to 973 for what the sheets draw.

**The smallest cure.** Point 1 adds "the members sheet's part and the name sheet's part, present whenever there is a room". Point 4 adds: `pollsPanel` is the whole sheet; `RoomPage` draws it as its top layer only while what is open is the polls; the panel's wrapper takes a way to close.

For the other four builders the nine points are enough, given finding 3. The contract agrees with the merge branch as it stands: a marker line's two codes and its key, `joined` and `mergedFrom`, the reason `merged`, the log's six kinds of line, and a carried line keeping its old room id (`messageLog.ts`, `rooms.ts`, `memberList.ts`, `useSeenNicknames.ts` and `ChatScreen.tsx` in the worktree, read whole).

### 3. The text scale and the system face have no way from the gallery to the parts

**What goes wrong.** Two tasks are told different things.

- F1b: `ThemeProvider` takes two overrides, `appearance` and `fontScale`. But `Theme` is `{ appearance, palette, fact, read }`: nothing a part can read holds a scale.
- The contract, point 7: `TopBar` takes the text scale from `useWindowDimensions().fontScale`. In the browser that is always 1 (`node_modules/react-native-web/dist/exports/Dimensions/index.js`, `fontScale: 1`).
- T1's "done" is the gallery's `scale` at 1.3, 1.6 and 2 in the browser, and section 8 leans on `font=system` on every scene. There is no override for the face at all, and nothing says what makes text larger under `scale` in a browser.

So F1b lands a provider whose scale reaches nothing, and T1 cannot show its shedding.

**How I know.** Read: F1b's section, point 7, section 5's controls, T1's row.

**The smallest cure,** in F1b's section before it is handed out. `Theme` gains `fontScale`: the system's, or the override. `ThemeProvider` takes a third override, the system face forced. `AppText` multiplies a role's size and line by the override over the system's scale when one is set. Point 7 reads "the text scale, from `useTheme()`".

Two more lines for F1b while it is open:

- **No test imports `fontAsset.ts`, directly or through a loader.** `apps/mobile/tsconfig.test.json` loads Node's types and not Expo's, so `require<number>` fails the type check there, and the test runner cannot load a font file. *Read: the three tsconfigs; `node_modules/expo/types/metro-require.d.ts` does give `require` the generic form, as the plan says.*
- **Name the boards.** F1b creates "every other board file" and its section names two. From section 6 there are thirteen: `TypeBoard`, `ShapeProbeBoard`, `PartsBoard`, `TopBarBoard`, `TranscriptBoard`, `ComposerBoard`, `SheetsBoard`, `PollsKeyBoard`, `BeforeRoomBoard`, `ReadingOlderBoard`, `ChangeBoard`, `PileBoard`, `IntroBoard`.

### 4. T4b takes the polls panel off the plain page before the new page is there

**What goes wrong.** T4b reshapes `apps/mobile/src/components/PollsSheet.tsx` ("its own show-and-hide control goes") and removes the `polls.toggle` sentence. The plain page is still `/` until T6, and it draws that component with no way of its own to open it. From T4b's landing to T6's a person on `main` cannot open the polls, or the panel lies open over the page, or T4b's builder edits `ChatScreen.tsx`, which is outside its list. Section 4 says "everything before T6 adds files and is reachable only in the gallery"; T4b is the one task that does not.

T4b's own "done" has the same gap: "asking, voting and closing a poll in two browser tabs" needs live polls, and before T6 only the plain page has them.

**How I know.** Read: `PollsSheet.tsx` holds `isShown` and the button (lines 254 to 272 in the worktree); `ChatScreen.tsx` passes `polls`, `roomId`, `seen` and `hide` only (lines 308 to 313).

**The smallest cure.** T4b leaves what `PollsSheet` does alone. It exports the panel's body (today's `ShownPolls`) for the new sheet and adds `PollsKey.tsx`. The old control and its sentence go at T6, with `ChatScreen.tsx`. T4b then touches no wording, its two-tab check runs on the plain page, and the new sheet is seen with live polls at T6.

### 5. The model is held to the mockup only after five builders have started

**What goes wrong.** MS, the test that the model of each scene equals what the mockup drew, runs "beside" T1 to T5. M's own tests are hand-made. If `transcriptRows` puts a head, a time or a silence where the mockup does not, or `standing` picks another strip, it is found while five builders build on the model. The plan's own risk row says what that costs: "a late change moves all five".

**How I know.** Read: the order table and MS's row. *Reasoned* that a mismatch is likely enough to matter: the script's rule has corners a port can miss, such as a silence after a marker being measured from the line before the marker (lines 616 to 635).

**The smallest cure.** MS becomes part of G's "done", or runs alone between G and step 5. It needs only V1b, M and G's `galleryScenes.ts`, and it is an S.

### 6. Nobody is told to draw the line through the conversation

**What goes wrong.** The room's line is in three pieces. The bar's piece is the gauge's (T1). The turn into the writing line is the composer's (T3; `direction.js` line 783). The still line the height of the conversation is the page's in the script (`e-mainline`, line 992). The plan describes it under "The shape of the page" and gives it to no file. G and T2 may both draw it, or neither.

**How I know.** Read: section 4; the rows of `Transcript.tsx` and `RoomPage.tsx`.

**The smallest cure.** One line: `Transcript` draws it as its lowest layer, with `LineSegment`.

## Lesser findings

Each is one line in the plan.

- **Not heard: the app can know it.** `client.subscribe` tells of every change and `snapshot()` holds the state and the last welcome (`socketClient.ts` lines 203 to 313). Three details for M. The client starts as `reconnecting` with no welcome, so the reducer must take a change with no server clock. "The newest fifty" turns an old dotted stretch back into a silence at the fifty-first drop, which states something false: drop a stretch only when it ends before the oldest line kept. And the app knows when it left the front and came back (`useAppReturnedToFront.ts`), which would narrow the hole the plan admits; that is a choice, not a fault. *Read; the fifty is reasoned.*
- **Lost at the switch beyond the four named:** selecting a message's text, which the plain page allows (`isSelectable`, `ChatScreen.tsx` lines 210 and 216) and the plan never mentions; and the seconds in a time. One line in T2's row: a message's text can be selected, as today.
- **"Connected to the server."** Section 0 says it is no longer read. The mockup's looking page draws it (`direction.js` lines 888 to 891) and T5 is told to draw "the connection's line". Make the two agree.
- **The debug corner fits.** The keys' row begins at x 32 (`direction.css` line 88) and nothing under the corner is pressable in any state. Order it under an open sheet, or it swallows a tap on the dim there. It is found only by being told, which T6's docs do. It opens a screen that shows real coordinates (`docs/zones/mobile.md`); that stands with the gallery on the lead's list.
- **The pile.** Section 3 says both drawings count dropped lines; the mockup's exact count now does not. The log's dropped count is needed only if the owner picks "grow". The hand row "exact, 512" is an input the app cannot have: it keeps 300.
- **W.** "Getting another nickname…" and "Another nickname" are only in the switch's paragraph, not on the "With W" list. T1 and T4 both draw the first. Put them on the list.
- **V1b.** Its fixtures need a type of their own: the dropped count and `isAsking` are on `main` at neither step 2 nor step 3. Marker keys are the log's own (`merged:<room id>`, `joined:<room id>`). In `joined-older` the lines before the marker carry the old room id and the names seen hold both ids, or the rule "the reader's room now" is exercised by nothing. The stand-in also needs `lastChild` (a text scale above 1.5, line 290) and `querySelectorAll(".e-hbar-tick")` (a silence before a join, line 559), so V1b's list gains `scripts/lib/mockup.ts`.
- **The stylesheet's line table** still holds to line 390. Two rules were added after it: line 393 is T1's (`.e-bar-row .e-ctl`), lines 395 and 396 are PL's.
- **Beside the lane.** C2 and X3 both have lines in `TopBar.tsx`: not at once.
- **`apps/mobile/app/gallery.tsx`.** "Loads it inside that test" needs a second `require` under its own disable, or an `import()`. A static import is the thing that puts the fixtures in the bundle. Say which, in F1b.
- **The five placeholders that draw nothing** take props they do not read. Say how that passes the linter's unused-variable rule. *From memory, not read in the installed preset.*
- **X2's spec** is "written meanwhile" by nobody named.

## The eight checks

### 1. Each finding of the first review

| Finding | Taken | Cured |
|---|---|---|
| 1. Tokens from the notes, components from the stylesheet | Taken: a measures file for each part | Yes, but for G and T4b (finding 1) |
| 2. `RoomPage` needed first; the callbacks | Taken differently: placeholders; point 2 | Yes, with finding 1's props rule |
| 2. Who hides words | Taken: the model, point 3 | Yes |
| 2. The polls panel | Taken: a prop, point 4 | In part (findings 2 and 4) |
| 2. What a pure model cannot hold | Taken: point 7 | Yes, but for the text scale (finding 3) |
| 2. Rows that stay the same | Taken: point 8, with a test | Yes |
| 2. The clock and the insets | Taken: points 5 and 6, `usePageClock` | Yes |
| 2. `isAsking` | Taken: M changes the hook | Yes; the plain page spreads the hook's answer and takes the extra field (read) |
| 3. Dark after F1b | Taken: the pin, in F1b | Yes for the page; see F1a, item 3 |
| 4. The fixtures' shape | Taken: V1a and V1b, the table, `--check`, the second run | Yes |
| 4. The stale hash | Taken, and stale again by 22:04 | The second run is the cure |
| 4. The format check | Taken | Yes, but it cites a file that does not do it (V1a, item 4) |
| 5. The scroll-tied pile in the first slice | Taken further: no pile | Yes |
| 5. The marker line | Taken: `MarkerRow` | Yes |
| 5. Send while down | Taken: three values, the two scenes left out | Yes |
| 5. The way to the debug screen | Taken: a corner of `PageFrame` | Yes |
| 5. "Room ended" | Taken: dropped from T5 | Yes |
| 6. Silence over time not listened to | Taken: `listening.ts` | Yes, with the fifty |
| 6. The count past 300 | Taken: in PL | Yes; needed for one drawing only |
| 6. The stand-in: which room id, mod 930, the twins as pictures | Taken | Yes; the five hashes and both rates ran right |
| Lesser, libraries: the back key, the font import, the map form first, the text scale in the browser, upright | Taken, all five | Yes |
| Lesser, the app: `serverNowMs`, the permission, the member label, T6's docs | Taken, all four | Yes |
| Lesser, the split: the gallery's list, T2 and T3, `KeySurface`, F2's registration and import ban, C4 alone, G's row | Taken, all six | Yes |
| Lesser, builders: `memberCue`, figure sizes by drawn width, a time as a time, the silence rule and its two hand cases, D by eye, the numbers that fail, the gauge against the words | Taken, all seven | Yes |
| Checks 6, 7 and 9: who reaches the gallery, Ethan, the questions and the lead's default | Taken | Yes |

### 2. The seven things not taken as written

| The author's way | Sound? |
|---|---|
| Fourteen placeholders and one gallery list | Yes. It closes the shared files. Its own gaps are finding 1, and the boards' names (finding 3) |
| No pile in the first slice | Yes. Nothing false is drawn by its absence; the types keep its place |
| The server's numbers third in the lane | Yes. A required field on a member fails every fixture's schema check and every server test; one regeneration after the switch is cheaper. The twins stay for the first slice, at one room of twelve in fourteen (ran) |
| The font by a disable and `require<number>` | Yes: the type is as the plan says. One condition, in finding 3 |
| A twin hook for the back key | Yes. It is the smaller twin, and only a `.web.ts` file touches the document |
| The pin in F1b; V1b at step 2 | Yes for both. Before F1b nothing reads a theme. V1b writes shapes M and PL define later, which the second run covers. The one thing neither order covers is F1a's app config line |
| "Room ended" out of T5 | Yes. Until C1 it reads as nobody near, which is what the plain page says today |

### 3. The split

By the plan's own lists no two tasks at once share a file, in steps 2, 3 and 5. By what each must really change:

| Pair | Meets in |
|---|---|
| T4b and the plain page | `PollsSheet.tsx` and `polls.toggle` (finding 4) |
| T4b and T1 | T4b has no measures file; the nearest is T1's |
| G and F1b | G has no measures file; the nearest is F1b's, already landed |
| Any T and `RoomPage.tsx` | Only if a prop changes (finding 1) |
| G and T2 | The line through the conversation (finding 6) |
| V1b and V1a | `scripts/lib/mockup.ts`, in turn, not at once |
| C2 and X3 | `TopBar.tsx` |
| R1 and B3; C4 and all | Said in the plan |

Given to nobody: the shell's and the polls key's measures; the still line; X2's spec. The wording holds for every T task once W's list has the two sentences. The boards hold. What a T task does when the contract is short is not written for the builder.

### 4. `main` after every landing

| Landing | The plain page | Debug, polls, filter | The gate |
|---|---|---|---|
| F1a | The same; on a dark phone the system's parts may go dark (reasoned) | All three | Not run by me |
| V1a | The same | All three | A large generated file goes through the type check and the linter: time not measured |
| F2 | The same | All three | Today's tree has no raw number in a style (the components read, the rest searched). A branch in flight must pass it when it lands |
| F1b | Restyled, in light | All three | A font file in the bundle; the gallery's route |
| P, V1b, D, MS | The same | All three | New files only |
| W | Two report sentences change, as meant | All three | |
| M | The same | All three | |
| G | The same | All three; the debug screen gains a row | Placeholders need sizes (finding 1) |
| T1 to T5 | The same | All three | The web bundle holds none of it; a missing `.web` twin fails the web type check (read: `tsconfig.web.json`) |
| T4b | **Polls not reachable, as written** | Debug and filter | |
| T6 | The new page | Debug by the corner or the address; polls by the key; the filter in the name sheet | |

### 5. The contract

Finding 2. The top bar, the conversation, the composer and the pages with no room can be built from the nine points and the types, given finding 3 for the scale. The sheets cannot.

### 6. The first slice

Nothing else is lost but the two things in the lesser list. The long press is harmless and fits. The dotted stretch is something the app can know.

### 7. The two running tasks

At the top.

### 8. What a builder would get wrong

Findings 1, 3 and 6, and the lesser list's lines on W, V1b, the gallery's route and the placeholders.

## What was read, run and left

**Read whole:** the first review; the plan; `CLAUDE.md`, `docs/PARALLEL.md`, `docs/CONVENTIONS.md`, `docs/zones/mobile.md`; the three route files, `tokens.ts`, the six components other than the polls panel, and the hooks `useAnotherNickname`, `useRoomPolls`, `useConnection`, `useCussFilter`, `useOpenDebug`, `usePositionKeeper`, `useRoomState`, `useAppReturnedToFront` on `main`; in the merge branch's worktree, `rooms.ts`, `messageLog.ts`, `useRoomMessages.ts`, `ChatScreen.tsx`, `PollsSheet.tsx`, `memberList.ts`, `useSeenNicknames.ts`; `eslint.config.js`, `lint/workspace-imports.js`, `scripts/lib/cuss-list.ts`, `apps/mobile/src/dependencies.test.ts`, the app's manifest, `app.json` and four tsconfigs, `.gitattributes`, `.prettierignore`, `vitest.config.ts`; `direction.js` as it stands at 22:04; `RULES.md`.

**Read in part:** `direction.css` (its colours, every `font`, the top bar, the conversation, the strip, the composer, the pages with no room, the sheets, the pile, and lines 347 to 396); `NOTES.md` lines 40 to 364; `polls.ts` and `socketClient.ts` (the clock, the snapshot and the subscription); F1a's commit `fe56780` (`tokens.ts` from line 72, the head of its test, the config and manifest lines). In the packages: `expo/types/metro-require.d.ts`, `expo-router`'s build for the status bar, `expo-status-bar`'s style rule, `@expo/cli`'s `autoAddConfigPlugins.js`, react-native-web's `Dimensions`.

**Ran, in memory, writing nothing:** the 26 contrast ratios from the palette; the five hashes with their figures; the bar's four heights; the twin rates for 930. Of git: `log`, `diff`, `show` and `grep`, and also `status --short` and `branch --list`, which only read but are outside the four the brief named.

**Not read:** `wording.ts` beyond six of its codes; `DebugScreen.tsx` as it now is on `main`; the rest of `apps/mobile/src/lib/`; every test file but the two named; the server; `shared\scenes.js` and `shared\model.js` beyond their globals; `words.md`; the branches `t3/add-send-rate-limit`, `t3/phone-emulator-dev-tools` and `t3/ignore-rough-location-readings`; every picture. Nothing was seen in a browser, on an emulator or on a phone.
