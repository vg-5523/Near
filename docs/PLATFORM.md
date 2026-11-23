# Building a mobile app from Windows

**Read this as a record of the first owner's machine.** Its paths, firewall, emulators and network address are that machine's, as they stood on the date written. On another machine, start from `docs/HANDOFF.md`, and take from this page what to set up, not where things are.

How this app is built and checked with Windows machines, no Mac, and teammates' own Android phones and iPhones. Written by the lead on 2026-11-13 from a research pass made that day.

Each claim says how far it is trusted: **confirmed** means a researcher read it on a current official page that day; **reported** means a forum, vendor blog or search summary; **unverified** means nobody has checked it. None of it has been tried on this project yet. Anything relied on is tried on a real phone first.

## The recommendation

Use **Expo** (React Native, TypeScript) and run the app inside **Expo Go** on every phone. Expo Go is a ready-made app from the App Store and Google Play that loads our code from a dev server. Nothing is built or signed for iPhone, so no Mac and no paid Apple membership is needed.

A rented Mac in the cloud is **not needed** and would not solve the hard part: it cannot reach phones in the room.

A physical Mac in the room is different. With Xcode it can put a development build on an iPhone over a cable using a free Apple account, valid for seven days (confirmed in an Expo article dated 2026-11-02). That would lift the limit to libraries inside Expo Go, though not the limit on push. A friend's Mac is available to the owner from 2026-11-14 (the owner). Nothing in the plan depends on it.

The pinned SDK is newer than any agent's training. An agent reads the installed packages' own types and that version's documentation, and does not write Expo code from memory.

The stack is the lead's decision, 2026-11-13, under the owner's delegation. `docs/DECISIONS.md` lists each choice.

## What this gives up

| Limit | Why | Trust |
|---|---|---|
| No push notifications on iPhone | Remote push does not work in Expo Go, and an iPhone build that could receive it needs the paid Apple membership | confirmed |
| No push on Android in Expo Go either | It needs a one-time Android development build with a Firebase project. That build is an APK, installable without a store account | confirmed |
| Only libraries that Expo Go already contains | Any other native library forces a custom build, which iPhones cannot install without the membership | confirmed |
| No background location | Not available in Expo Go. The app does not need it | confirmed |
| No iPhone simulator on Windows | It runs only on macOS | confirmed |

On one Android emulator, with the network provider disabled and Google's location accuracy dialog offered, a reading asked at Balanced did not come in seven attempts: the library answered after about 30 s that the current location is unavailable. It came twice just after High readings, apparently from the gps fix those left behind. The app asks for High in that case only (2026-11-14, `docs/android-position-trial.md`). Seen on an Android emulator only: not run on a real Android phone, not run on an iPhone, and not run with the network provider on. Two limits of that evidence:

- The network provider was never varied. An emulator whose Google dialog was accepted asks Balanced and may still get nothing, since only gps knows a `geo fix` position; a real phone has wifi and cell positions too.
- High answered in about 4 s because the emulator's gps answers at once. A phone's time to a first gps fix with the network off can be longer than the app's 10 seconds, and the reading is then thrown away.

On one Android emulator with only approximate location allowed, a reading came with an accuracy figure of 2000.0 m and lay about 0.84 km from the gps fix Android held (2026-11-14, `docs/zones/mobile.md`). The app sets aside any reading rougher than 500 m (`docs/specs/008-rough-positions.md`), so such a person is told to allow precise location. Not run on a real phone or an iPhone.

Foreground location (with its accuracy in metres), secure storage, maps through `react-native-maps` and WebSockets all work in Expo Go on both platforms (confirmed, except WebSockets, which are part of React Native: unverified on this version).

A fallback for notifications without a membership: show a local notification when a message arrives while the app is open.

## The Apple membership

It costs 99 USD a year. Apple publishes no approval time, and recent forum reports run from two days to four weeks (reported). It will not arrive during the hackathon unless a teammate already has one. If someone does, iPhone push and custom iPhone builds become possible through Expo's cloud builds from Windows, after each iPhone is registered.

## Risks, in order

1. **iPhones depend entirely on the App Store's copy of Expo Go.** It supports one SDK version at a time, and versions for some earlier SDKs never reached the App Store (confirmed). The App Store copy supported SDK 58 as of 2026-10-22 (confirmed). Pin that SDK, and open a test project on every iPhone before the event.
2. **The iPhone sign-in rule.** Since 2026-09-03, Expo Go on a real iPhone opens a project only if the phone and the dev machine's Expo command line are signed in to the same Expo account (confirmed twice). A mismatch shows nothing in the terminal: the iPhone just shows an error. Expo says the rule will reach Android later. Plan one shared team account. Whether membership of one Expo organisation is enough is unverified.
3. **Where the dev machine is.** A phone reaches a dev server only on the same network. This machine is a desktop on wired Ethernet with no Wi-Fi connected (seen 2026-11-13). Where it will be during the event, relative to the phones, is an open question for the owner, and it decides whether teammates can try anything on their phones at all.
4. **The venue's Wi-Fi.** University networks often block traffic between devices, so a phone cannot reach a laptop even on the same network. The fix is a router of the team's own, or a phone hotspot. Expo's tunnel mode is not a fix by itself: it carries the app's dev server only, so the phone loads the app and still cannot reach our Node server. It also puts the dev server at a public address, so it needs the owner's word.
5. **Real positions are useless for the demo.** Everyone is in one building and indoor positions are wrong by tens of metres. The app needs a built-in position override (`docs/specs/000-foundation.md`).
6. **The iPhone fallback is the web.** The Expo web build opens in Safari on any iPhone. Keep it working. Safari gives a real position only to a secure page, so over a plain local address the web build works with the position override only (not checked here).

## How an agent sees its own work

Fastest first. A change is checked at the lowest level that can prove it, and the report says which levels ran.

1. **Tests.** The clustering calculation, and the server driven by scripted clients at chosen positions. No device.
2. **The web build in a browser,** with the app's position override. Good for flows and layout logic. Not proof of native behaviour: maps and secure storage do not run on the web (confirmed), and gestures, the keyboard and permissions differ.
3. **An Android emulator** driven through `adb`: screenshots, taps, text, and a fake position with `adb emu geo fix <longitude> <latitude>` (longitude first; confirmed). This is the nearest thing to a phone an agent can drive on Windows.
4. **A person on a real phone.** The only check of iPhone behaviour.

There is no way for an agent here to see an iPhone. Expo has a cloud iPhone simulator, but its own page calls it a limited-access preview for selected partners, not included in any plan (confirmed by the reviewer, against an earlier reading that it came with a paid plan).

A cloud build is needed only for an Android development build, which is needed only for Android push. The free build queue can wait 90 minutes or more at peak; the 19 USD a month plan has a faster one (confirmed). Either needs the owner's word.

## What a teammate's phone needs

- Expo Go installed, from the App Store or Google Play.
- On an iPhone: signed in, inside Expo Go, to the team's shared Expo account.
- The same network as the dev machine, and on an iPhone, permission for Expo Go to reach devices on the local network.

Without all three, scanning the QR code gives an error on the phone and nothing in the terminal.

How a checkout is served to phones, what a person does on the phone, and the likely failures are in `docs/PHONES.md`: `npm run dev:start -- --phone` serves it, and `npm run dev:start -- --emulator <serial>` opens it on an Android emulator. Both are built; neither has run on a phone or an emulator yet.

T3 Code has device tools that list and open Android emulators and iPhone simulators for an agent. Agent device access is switched off on this machine (seen 2026-11-13); it is turned on under Settings, Integrations, Devices. What they can do here is unverified.

## This machine, as found on 2026-11-13

| Item | State |
|---|---|
| Node | 24.15.0, above the 22.13 the SDK needs. The gate and the tooling scripts are TypeScript that Node runs directly, which needs a Node that strips types without a flag. **This exact version crashes now and then on Windows:** its libuv (1.51.0) has a fault in connecting to a loopback address, which ends the process with exit code 3221226505. A builder confirmed it on 2026-11-14 under a debugger and with a script that loads none of this project's code. It makes `npm run check` fail a few runs in a hundred, in the server's tests. Node 24.16.0 or later has the fix; installing it is system software and the owner's to do. `docs/KNOWN-ERRORS.md` has the exact text Since 2026-11-14 a second copy, v24.22.3 (libuv 1.52.1), is in `C:\Users\leofo\tools\node24`, and the gate is run with that folder first on the path: `PATH="/c/Users/leofo/tools/node24:$PATH" npm run check` in the Bash tool. npm stays the system's. |
| Windows Firewall | `node.exe` is allowed inbound on the Public profile only, and the Ethernet connection is on the Public profile (seen 2026-11-13). On 2026-11-14 a builder read the rules: both `C:\Program Files\nodejs\node.exe` and `C:\Users\leofo\tools\node24\node.exe` are allowed inbound on Public; a third copy of Node would be asked about the first time it listens on the network. If that connection's profile changes, phones stop reaching the dev servers until a rule is added, which is a system setting and the owner's to change |
| git, npm | present |
| Android Studio, the Android SDK, `adb` | installed by the owner on 2026-11-14 at `C:\Users\leofo\AppData\Local\Android\Sdk` (platform-tools 37.0.1, `adb` 1.0.41, emulator 37.2.13, one image: android-37.0 Google Play x86_64; read by the lead). `ANDROID_HOME` is set for the user; a session started before that does not see it |
| Android emulators | `proximity-a` and `proximity-b`, Pixel 9, created 2026-11-14 with the owner's word, run as `emulator-5554` and `emulator-5556` (`docs/PHONES.md`) |
| Hypervisor | the Windows Hypervisor Platform is installed and usable (`emulator -accel-check`, read by the lead 2026-11-14; no restart was needed) |
| Memory | 32 GB, enough for two emulators beside the dev servers |

## Before the clock starts

None of this is project code: it is installs, accounts and rehearsal.

1. Ask the team whether anyone has a paid Apple Developer membership.
2. Make the shared Expo account. Sign in to it on every dev machine and every iPhone.
3. Install Expo Go on every phone, and open a blank test project on each.
4. Install Android Studio with a Google Play system image, create two emulators, and confirm `adb emu geo fix` moves the position. `docs/ANDROID-SETUP.md` has the steps for this machine.
5. Rehearse the whole path with a throwaway project: a phone shows its position and exchanges a message with a server on the laptop.
6. Decide where the dev machine will be during the event. Try the venue's network with a phone and that machine, and bring a router or plan a hotspot.
7. Decide where the server runs for the demo. It needs a secure address (`wss://`). Free hosts sleep when idle and take about a minute to wake (confirmed for one of them).
8. If Android push is wanted: a Firebase project, and one Android development build.

## The server

A small Node server holding its state in memory, speaking WebSockets, is the simplest fit: the clustering is custom logic, agents can run it locally, and tests can drive it with scripted clients. Hosted databases with realtime features add setup without helping the custom logic. Which socket library to use is a build decision for the foundation, checked on a phone.

## Found while building the foundation (2026-11-13 and 14)

Each says how it is known. None of it has run on a phone.

- Expo resolves npm workspaces with no Metro workspace setting. Seen: the web bundle builds from `packages/shared` as source.
- Metro keeps its cache in one folder in the system temp directory, shared by every worktree. The app's Metro config moves it to a folder of its own. Seen in use.
- With `--port` and no terminal attached, the dev server fails when its port is taken instead of asking. Read in the installed command line's source; not run.
- `CI=1` turns the dev server's reloading off. It is set only for the dependency check.
- The dev server answers `/status` with the header `X-React-Native-Project-Root`, holding the app's folder percent-encoded. Seen.
- `expo start` writes nothing into the worktree as the app is configured (typed routes off, the TypeScript set-up switched off). Seen: `git status` stays empty.
- `expo install --check` runs with no network, against the list inside the installed `expo` package. That list says what the SDK supports, not what Expo Go contains.
- A random id from `crypto.randomUUID` fails on a page served over plain `http` at a LAN address, which is how a phone's browser opens the web build. The app uses `getRandomValues`.
- In a phone's browser the web build's keyboard handling does nothing, so a field pinned to the bottom may sit under the keyboard. Read in the installed web library's source. The room page gives up nothing for the keyboard in a browser, so the browser does whatever it does by itself: keeping the page above the keyboard through `window.visualViewport` collapsed the page on an iPhone's Safari, for a cause not confirmed, and is taken out (`docs/KNOWN-ERRORS.md`, `docs/zones/mobile.md`).
- The dev server binds every interface unless it is started with `--localhost`, which binds `127.0.0.1`; `EXPO_OFFLINE` leaves the host type at "lan". Read in `@expo/cli` 58.1.20 (`resolveOptions`, `MetroBundlerDevServer`), and seen: before `dev:start` passed `--localhost`, slot 1's dev server listened on `::` and answered at the machine's network address, while its log said `Waiting on http://localhost:8101`.
- The manifest's `hostUri` comes from a request's `Forwarded` or `X-Forwarded-Host` header first, then `EXPO_PACKAGER_PROXY_URL`, then `REACT_NATIVE_PACKAGER_HOSTNAME`, then the host the request came in on. Offline (`EXPO_OFFLINE`), the manifest names no Expo account. `Constants.expoConfig` is the manifest's `extra.expoClient`. Read in `UrlCreator`, `ManifestMiddleware` and `expo-constants`; seen from this machine: asked the way Expo Go asks, phone mode's manifest gave `192.168.1.87:8101`, and with `Host: 10.0.2.2:8101` and no override it gave `10.0.2.2:8101`.
- Expo's own open on Android runs `adb reverse` on every attached device, and its Expo Go installer, run without a terminal, uninstalls a copy of another version without asking, then downloads one from Expo's servers. Read in `adbReverse.js` and `ExpoGoInstaller.js`. The emulator command uses neither.

## Seen on an Android emulator (2026-11-14)

The first run anywhere but a browser: two emulators of a Pixel 9 with Android 37 (Google APIs and Play Store image), Expo Go 58.0.5, this machine's slot 1. Screenshots are in `docs/plans/phones/`. Nothing here is a phone.

- Expo Go reads the dev server's host from `Constants.expoConfig.hostUri`: the debug screen showed it, `127.0.0.1:8101`. Seen.
- socket.io connects from inside Expo Go: "Connected to the server", and the debug screen named this checkout's server process. Seen.
- `10.0.2.2` does not reach this machine from Expo Go, though it does from `adb shell`; `adb reverse` with `127.0.0.1` does (`docs/zones/tools.md`). Seen.
- Android asks for location for **Expo Go**, not the app, with Precise or Approximate and "While using the app". Opening the same project at a new address asks again, through Expo Go's own dialog, worded "coarse location". Seen.
- The first position read raised Google's "Location Accuracy" dialog, whose "Turn on" agrees to Google processing wireless data: it was answered No thanks. After that the device's position never reached the app ("The device could not find its position"), though Android's location service held the fix set with `adb emu geo fix` (`gps 45.500998,-73.566998`). The cause was confirmed later the same day: the network provider was off, and a Balanced reading does not come then; the app now asks for High in that case (above, and `docs/android-position-trial.md`).
- Two emulators with made-up positions 3 m apart were put in one room of 2 within one recalculation, each with a nickname, and a message reached the other at once. Seen.
- Unlike the web build: with the keyboard open, the composer and the focused Debug field sit just above the keyboard, fully visible. The latitude and longitude fields open a letter keyboard, not a numeric one. Expo Go adds a floating developer button over the top-right corner, covering the end of the made-up position banner, and a developer-menu introduction sheet on first open; the emulator command's launch parameters keep both off. Nothing was cut off at 1080 by 2424 in the screens seen (main, room, debug); text sizes were not compared side by side with the web build. Seen.

## Not confirmed

- Whether the newest Expo Go on Google Play supports the pinned SDK.
- Which tunnel `expo start --tunnel` uses on this SDK, and how well it holds on a restrictive network.
- Faking an iPhone's position from Windows over USB. Tools exist (reported), but the in-app override makes them unnecessary.
- Prices and minimum terms for rented Macs, which matter only if the recommendation above is rejected.
