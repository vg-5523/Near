# The app

`apps/mobile` is the Expo app: it runs inside Expo Go on phones and as a web build. A feature adds a thin route file under `app/` and its hooks; the connection, identity, position, storage, theme and wording are shared.

## What it covers

Folders: `apps/mobile`.

Not here: the wire types, which are in `packages/shared/src/protocol/`. The gate's steps for the app (the web bundle, Expo's dependency check) are described in `docs/zones/gate.md`.

## Invariants and contracts

- **Nothing here has run on a phone.** Every claim about Expo Go rests on reading the installed packages. The host the app finds its server at comes from one function in `src/lib/config.ts`, and the debug screen shows the raw value and the property it came from, so the first phone settles it. Proof: none.
- **A module with a platform twin is imported without an extension,** and has no bare file: `address.native.ts` and `address.web.ts`. Metro returns an exact path before it looks for a variant, so `./address.ts` would load one file everywhere. The app's main tsconfig resolves `.native` and `tsconfig.web.json` resolves `.web`, which is what makes a missing or drifted twin fail the type check. Proof: `src/lib/address.test.ts` and the web program.
- **`window` exists on a phone, and the app's tsconfig has DOM types,** so the type check accepts web globals in code that runs natively. Only a `.web.ts` file touches `window`, `document` or the browser's storage.
- **`src/lib/config.ts` is the only reader of `process.env.EXPO_PUBLIC_*` and of Expo's constants.** Each value is read with the plain `process.env.NAME` form, which is the only one Expo replaces.
- **A user id is a secret and a position is private.** Neither is logged. A token the app makes up for a message comes from `makeToken`, never from the user id, because the room sees it.
- **The connection has five states:** connected, reconnecting, offline, replaced and stopped. In the last two the client never calls `connect()` again until the app is reloaded, or two tabs holding one stored id would take the connection from each other for ever. A lost connection is a state, never a thrown error: a request answers "not delivered" after its wait, and the server may or may not have handled it.
- **Events pushed before `on` is called are dropped.** A feature subscribes before it sends the request whose result it waits for.
- **A feature that follows rooms keeps its state by room id, from its event listener,** through `useFeatureState` and the keeper in `src/lib/featureStateKeeper.ts`: never compared against the screen's room state, which is a render late, or a state pushed right behind a room state is lost. `docs/zones/rooms.md` has the rule and the catch-up request.
- **A reply can be applied after a newer event.** Over long-polling both can arrive in one response, and the awaited reply is handled a moment after the event's listener.
- **On Android, a reading asks for High when the provider report says network location is off and gps is on, and Balanced in every other case** (`accuracyFor` in `src/lib/deviceReading.ts`). With network location off, a Balanced reading did not come in five attempts on an emulator, and came twice just after High readings (`docs/android-position-trial.md`). Not run on a real Android phone, not run on an iPhone, not run with the network provider on. The report gets a 1 s wait and never costs a reading. The debug screen's accuracy control overrides the rule (DIAG(android-position)).
- **On Android the debug control's three sharper choices are one request.** High, Highest and Best for navigation all become the library's high-accuracy priority, and differ only in the age of reading they accept (2 s, 1 s, 0.5 s). A trial on Android compares Balanced against High only.
- **The debug card shows real coordinates.** A screenshot of it from a teammate's phone gives their position away.
- **With the network off and no sky, gps can be on almost all the time the app is in front.** Each High request can run gps for up to 30 seconds, and the app asks every 30. On `main` the app used no gps there, and got nothing.
- **Reading the position without asking never prompts,** and passes the option that stops Android's own settings dialog. Only the first read, on open, asks for permission.
- **The override bar sits outside the navigator.** A native modal covers it.
- **A screen that throws unmounts the whole layout** and closes the client.
- **A dependency is added with `npx expo install`,** so its version is the SDK's, and only if Expo Go contains it. Expo's own list says what the SDK supports, not what Expo Go contains: check its page before adding a native library. `npm dedupe` afterwards, then `npm why` for one copy each of `react`, `react-dom` and `react-native`.
- **The cuss filter's choice is held once, by the chat screen.** `useCussFilter` is called once, in `ChatScreen`, and its `hide` is handed down: each call holds its own copy of the choice, which would not follow the switch. Every new place that draws text a member wrote (a poll, a shout) draws it through that `hide`, at draw time and never on what is stored or sent. Nothing enforces this: a reviewer reads for it. Two different texts can read the same once hidden, so a list of member text is keyed by place or by id, never by its text, and nothing is compared by the text shown.
- **The cuss filter's choice is kept per browser, not per user.** Two tabs with different `?user=` share it, and one learns of the other's change only on a reload.
- **`src/lib/cussList.ts` is generated** by `scripts/cuss-list.ts` from the list file `docs/specs/006-cuss-filter.md` names; never edited by hand. After the list is replaced, the counts in its test in `src/lib/cussFilter.test.ts` change with it. What an entry may hold is spelled twice, in `isUsableEntry` in `src/lib/cussFilter.ts` and in `scripts/lib/cuss-list.ts`, which may not import the app: the two change together.
- **A new invisible character goes into `isInvisible` in `src/lib/cussFilter.ts`, and only there.** Added to `isWordCharacter` directly, it would count as a visible character: it would get an asterisk and block the match.
- **A hidden word's asterisks are not its length in code units:** an invisible character inside it stays as it is. The whole text's length is unchanged.
- **If a later feature must refuse a listed word on the server,** the rule and the list move to `packages/shared` and both sides import them. Never a copy.
- **No word of the cuss list is written** in a test, a comment, a log line, a commit message, a doc or a report. The one exception is the examples in `docs/specs/006-cuss-filter.md`, which are its author's text. Tests use made-up words through a list handed in, and the test of the real list compares counts only, so a failure prints no word.
- **No ESLint config of its own, and never `expo lint`, `expo customize`, `expo prebuild` or `expo run`.** They write tracked files. After any Expo command `git status` shows nothing.
- **Read a Lineage type role as `TypeRole`, not as its literal type.** `trackingEm` exists on two roles only and `largest` on one, so code that takes a role by its literal type cannot read them on the others.
- **`FIGURE_SIZES` is keyed by the width drawn,** 14, 17, 20, 23 and 64. The mockup's script is called with 13 and 16 where it draws 14 and 17: a vector taken from it is keyed by the drawn width too.
- **The mockup's script names two gauge units `quarter` and `ten`;** `GAUGE.units` calls them `sixHours` and `tenMinutes`. Translate when comparing the two.
- **The app is light on a phone.** `app.json` sets no `userInterfaceStyle`, which by Expo's config types (`ExpoConfig.d.ts`) defaults to `light`, so the phone's own chrome stays light whatever the phone's setting. Setting it to `automatic` changes `app.json`, a hub file, and belongs to the task that switches the new look on. It does not reach the web build. Seen on an Android emulator in Expo Go 58.0.5 (2026-11-15): with the phone set to dark and no line, the page and the status bar stayed light; with `automatic` in and the root still pinned to light, the status bar's text was drawn white over the light page, near unreadable. So the line and the pin move together.
- **The root layout pins the theme to light** (`ThemeProvider appearance="light"` in `app/_layout.tsx`). A part reads its colours, faces and text scale through `useTheme()` or `themedStyles`, never `useColorScheme()`, `useWindowDimensions().fontScale` or `PALETTES`: the provider is the one reader, and the gallery's overrides reach a part only that way.
- **A nested `ThemeProvider` inherits only the font's status.** Its appearance, text scale and face come from the phone and its own props, so one nested under the pinned root follows the phone's dark setting unless it is given `appearance` again.
- **A part that sizes text itself multiplies by `textFactor`, never `fontScale`.** The platform already applies the phone's own scale to text; multiplying by `fontScale` applies it twice. At a phone scale of 1 the two are equal, so only a test at a phone scale other than 1 catches it (`src/theme/theme.test.ts`).
- **`AppButton` fills its parent's width in a column,** while the mockup's presses fit their word. A caller that wants a press to fit its word sets that on its own layout (`alignSelf`, or a row).
- **The Overpass font is one variable file, and Android draws its five weights from it.** Seen on an Android emulator in Expo Go 58.0.5 (2026-11-15): 400, 500, 600, 700 and 800 differ, loaded with the plain map form of `useFonts`. Not seen on an Android phone, below API 29 (where expo-font loads the regular face only), or on an iPhone. Nothing waits on it: until it has loaded, and after a failed load, the theme's `fact` is `undefined` and text is set in the system face.
- **No test imports `src/theme/fontAsset.ts`,** directly or through `useAppFonts` or the gallery: the test run can neither type its `require<number>` nor load a font file. `ThemeProvider` takes the font's status as a prop for the same reason.
- **The gallery (`/gallery`) is loaded by a `require` inside the route's `__DEV__` test,** and nothing else imports `src/gallery/`. A built web bundle holds none of it (searched for its sample text after the gate). Its boards, its list and its words are a developer's; they are not on the wording module.
- **Android drops a dashed style on uneven borders with a radius.** One view with only a left and a bottom border, `borderStyle: "dashed"` and one turned corner (the composer's dashed turn) is drawn solid on an Android emulator and dashed in the browser. A dashed foot or side as one view's border is drawn with longer dashes on Android than in the browser. Dashes drawn as pieces, and the L-turn drawn as one view's two solid borders with one radius, look alike in both. The gallery's shape probe board shows each.
- **The text of `line.time` is the locale's.** Its length, separator, marker and digits vary with the phone's language and region ("19:05", "7:05 PM", and others). Never parse it, compare it or size a column to five characters; compute from the epoch time.
- **A time test that passes on Node says nothing about the engine on a phone.** The tests run on Node's `Intl`; what Expo Go's engine makes of the same options is seen only on a phone or an emulator.
- **`formatAge` rounds to the nearest,** so its words run up to half a minute ahead of a count in whole minutes. Its longest text below 100 weeks is 19 characters ("10 hours 10 minutes"), 23 with `room.age`'s " old"; it has no unit above weeks, so a longer age grows by its digits.
- **The gate cannot see a wording code that nothing reads.** An unused code in `src/wording.ts` passes the type check, the lint and the tests.
- **`formatTime`, with seconds, is the chat screen's and the debug screen's; `formatShortTime` has no seconds.**

## What has gone wrong

- A subscriber that threw on "connected" stopped the subscribers after it from being told, so the screen said "Reconnecting" while connected. A list of listeners is called one by one, each under its own guard.
- The web address parameters were read with `URLSearchParams.size`, which Safari before 17 lacks: they would have been silently ignored on the phones the web build is the fallback for.
- A random id from `crypto.randomUUID` works on `localhost` and throws over plain `http` at a LAN address, which is how a phone's browser opens the web build.
- A test named for one behaviour passed with that behaviour deleted, twice. A test is seen to fail without the thing it names.

## Reuse

`ScreenFrame` and `FixedScreenFrame`, `AppText` (with `role`), `AppButton` (primary, secondary, off), `AppTextField`; `useTheme` and `themedStyles`; the gallery's boards for looking at a part; `useConnection`, `useAppReturnedToFront`, `useFeatureState`; `choosePosition` and `choosePositionWithoutAsking`; `makeToken`; the storage module and its list of keys; `src/wording.ts` for every sentence a person reads; `src/theme/tokens.ts` for every colour and size.

## How to verify

`npm run check`, which bundles the web build. Then the web build in a browser, as two users at made-up positions: `/?user=<id>&lat=<lat>&lng=<lng>`, with the debug screen naming the worktree and the server's process. The keyboard, insets, permissions and anything in Expo Go need a phone or an emulator, and are written as "not run" until one has run them.
