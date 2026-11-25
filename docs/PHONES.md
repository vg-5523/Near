# Trying the app on a phone

**Read this as a record of the first owner's machine.** Its paths, firewall, emulators and network address are that machine's, as they stood on the date written. On another machine, start from `docs/HANDOFF.md`, and take from this page what to set up, not where things are.

For the owner and teammates. How to open a checkout's app on your own Android phone or iPhone, and how to tell it is the right one. Written by a builder on 2026-11-14.

**Nothing on this page has been seen on a phone.** Where a line says "not seen", nobody has watched it happen on a phone yet; the first person to try it should tell the lead what they saw, word for word. What *has* been seen is marked "seen": on this machine, or on its Android emulators.

## Before you start: the Expo account, for iPhones

Expo Go on an iPhone opens a project only when the dev machine names the same Expo account the phone is signed in to (`docs/PLATFORM.md`, "Risks"). So phone mode runs Expo online, with the account signed in on this machine (the owner's decision, 2026-11-14, phone mode only); every other start stays offline.

- **Signing in is the owner's to do,** once, on the dev machine, in the checkout's `apps/mobile` folder: `npx expo login`. The tools never sign in and store no credential; Expo keeps the session in the signed-in Windows user's own `.expo` folder. `npx expo whoami` there says who is signed in.
- **Every iPhone must be signed in to that same account,** inside Expo Go.
- **Phone mode says which account the app names,** read from the app's own manifest on this machine. If it names none, it says plainly that an iPhone will be refused and what the owner runs. Seen on 2026-11-14, with nobody signed in. With an account signed in, phone mode has not run at all, on this machine or on an iPhone.
- **Once someone is signed in, phone mode needs the internet:** Expo then reaches its servers for every manifest a phone asks for, and without them it answers with an error. Phone mode says what the manifest answered and stops the app. Read in Expo's code; not seen here.
- **An `EXPO_TOKEN` in the shell is not used:** the tools empty it for the app's start, so only the account signed in with `npx expo login` is sent.
- **Without the account, on an iPhone, use the web build in Safari:** open the `http://` address phone mode prints. It needs no Expo Go and no account. Set a made-up position on its Debug screen: Safari gives no real position to a plain local address.

Read in `@expo/cli` 58.1.20, this is what phone mode's dev server sends to Expo's servers (`api.expo.dev`):

- when someone is signed in: the signed-in session (the `expo-session` header), to ask who it is, so the manifest can name the account;
- when someone is signed in, or when Expo has recorded devices for the project (it keeps their ids in the project's own `.expo` folder): a "development session" notice when the dev server starts (`development-sessions/notify-alive`), and another when it stops cleanly, holding this machine's host name, the app's name, slug and description, the dev server's local address (`exp://<address>:<port>`), and those device ids. It lists the project in Expo Go for the same account.

Nothing else: the telemetry and Expo's own dependency check are switched off, nothing is signed, since the app has no EAS project, and the shell's `EXPO_TOKEN` is not passed on. So with nobody signed in and no devices recorded, nothing is sent. No tunnel is opened and no relay is used: phones still reach this machine over the local network.

## What the phone needs

- **Expo Go,** from the App Store or Google Play, opened once before you start. Not needed for the web build.
- **The same network as the dev machine:** the same Wi-Fi or router, not a guest network, not mobile data, and no VPN on the phone. On an iPhone, the first time, Expo Go asks to find devices on your local network: answer **Allow**. Not seen.

## Starting it (the lead or the owner, on the dev machine)

In the checkout you want to try, after `npm run setup`:

```
npm run dev:start -- --phone
```

The `--` matters: without it npm takes `--phone` for itself and refuses (`npm error Unknown cli flag: --phone`).

It starts this checkout's server and the app's dev server on the checkout's own slot ports, served to the network, then prints (seen, on this machine):

- which address it chose, the adapter it belongs to by name and by device, and why, e.g. `served at 192.168.1.87, the address of "Ethernet", Realtek PCIe 2.5GbE Family Controller (chosen by the rule: ...)`;
- the address to open in Expo Go, `exp://<address>:<8100 + slot>`, and a QR code of it;
- the address for a phone's browser, `http://<address>:<8100 + slot>`;
- the server's `/whoami` address, and what the app's Debug screen should show.

**If an agent ran it, the code is not on your screen:** the same text, code included, is in `.dev/logs/phone.log` in that checkout; open it in a monospace editor, or ask the lead to show it. Without a code, type the address (below).

**How the address is chosen.** The machine may have several network adapters, among them a VPN's. The tool takes the one IPv4 address in a private range (10.x, 172.16 to 31.x, 192.168.x) on an adapter whose name and device description are not a VPN's, a tunnel's or a virtual one. If there is none, or more than one, it starts nothing and lists every address with the reason. Check the adapter it names is the one on the phone's network; if not, give the address yourself:

```
npm run dev:start -- --address 192.168.1.87
```

It refuses an address that is not this machine's. To change address, `npm run dev:stop` first: a service started for one address is refused for another (its manifest still announces the first).

Before it says the services are up, it proves that each one answered at that address from this machine and is this checkout's, and that the app announces that address to a phone. **That does not prove a phone can reach it:** a firewall, or a network that keeps its devices apart, can still be in the way.

Stop with `npm run dev:stop`. Without `--phone`, `npm run dev:start` serves this machine only, and a phone cannot reach it (seen: nothing answers at the network address).

## The Windows prompt

**Not seen.** The first time a program listens on the network, Windows may show a **Windows Security** window asking whether to allow Node.js through the firewall. It appears on the desktop of the person signed in to the dev machine, not in a terminal or an agent's session, and allowing it needs an administrator. If it is refused or never answered, phones cannot reach the app until a person changes the firewall rule, which the tools never do.

On this machine, both copies of Node the tools may run (`C:\Program Files\nodejs\node.exe` and `C:\Users\leofo\tools\node24\node.exe`) were already allowed inbound on Public when this was written (read from the firewall's rules), so no prompt is expected for them.

## On the phone

1. Make sure the phone is on the dev machine's network, with mobile data and any VPN off.
2. **Android:** open Expo Go and use **Scan QR code**, or type the `exp://` address under "Enter URL manually". **iPhone, once allowed:** point the Camera at the code and tap the banner; without a code, type the `exp://` address into Safari's address bar, which offers to open Expo Go. Not seen.
3. The first load builds the app on the dev machine and can take a minute; on the emulators it took about 2 s once the dev server was warm (seen).
4. Without Expo Go, or on an iPhone for now, open the `http://` address in the phone's browser. It is the web build: no maps or secure storage, and no real position over a plain local address, so use a made-up position.

## Is it this checkout's server?

On the chat screen, tap **Debug** at the top right (seen on an emulator). The Debug screen must show what phone mode printed: the worktree's path, its slot, its branch, the server `http://<address>:<3100 + slot>` (on an emulator opened with `--emulator`, `http://127.0.0.1:<3100 + slot>`), "Connected to the server", and under "Server says" the same process number as the printed `/whoami`. That shows the app reached this checkout's server. Anything else is another checkout's.

Opening the `/whoami` address in the phone's browser shows only that the browser reached the server, not that the app in Expo Go did.

## Location permission

The app asks for your location once, **while using the app** only, and never for background location. On the room page, the page the app opens on, the question comes after a first screen that says what the app does with your location: it comes when you press **Continue**, and not before. The first screen shows only while the phone would still ask; once you have allowed location, the app opens straight on the room page. With a made-up position (`?lat=&lng=` in the page address, or one saved on the debug screen) there is no first screen and no question. The plain page at `/plain` has no first screen: it asks as soon as it opens.

- **Android:** "Allow Expo Go to access this device's location?" with Precise or Approximate. Choose **Precise** and **While using the app**. Seen on an emulator. A second question in Expo Go's own words may follow when the same app is opened at a new address; answer **Allow**. Seen on an emulator. Google may then ask to turn on "Location Accuracy", which agrees to Google collecting wireless data; that is your choice to make.
- **iPhone:** "Allow 'Expo Go' to use your location?" Choose **Allow While Using App**, with Precise Location on. Not seen.

The question names Expo Go, not this app, because the app runs inside it. If you refuse, the app still works with a made-up position; to change your answer later, go to the phone's settings for Expo Go. On the emulators the device's own position did not reach the app at first; the cause was found and the app changed (`docs/PLATFORM.md`). Whether it reaches the app on a phone is not seen.

## The most likely failures

None of these has been seen on a phone; each is what the setup makes likely.

1. **An iPhone in Expo Go shows an error about the account or the project, and nothing appears on the dev machine.** Nobody is signed in on the dev machine (phone mode said so), or the iPhone's Expo Go is signed in to another account. **Cure:** the owner runs `npx expo login` in the checkout's `apps/mobile` folder and restarts phone mode; sign Expo Go in to the account phone mode names. Meanwhile, the web build in Safari.
2. **No code to scan and no way to type the address.** An agent ran phone mode, or the code did not draw. **Cure:** the code and the addresses are in `.dev/logs/phone.log` in that checkout; type the `exp://` address in Expo Go on Android, or into Safari on an iPhone.
3. **The phone cannot reach the dev machine.** Expo Go spins, then shows "Could not connect to development server" or a timeout, and the dev machine's log shows nothing new. The phone is on mobile data, on its own VPN, on a guest Wi-Fi, the network keeps devices apart, or the firewall blocked Node. **Cure:** Wi-Fi on, mobile data and VPN off, same network; try the `/whoami` address in the phone's browser; if that fails too, use a phone hotspot or the team's own router, and ask whoever is at the dev machine about the Windows prompt.
4. **The wrong address, or a second try at another one.** The dev machine has more than one network, or a VPN of its own. **Cure:** compare the adapter phone mode names with the phone's network; `npm run dev:stop`, then `npm run dev:start -- --address <the address on the phone's network>`. Without the stop, the tool refuses: the running app still announces the first address.
5. **Expo Go says the project's SDK is not supported.** **Cure:** update Expo Go from the store. If the store's copy has moved past the app's SDK, tell the lead; there is no fix on the phone.
6. **The app opens but says it is not connected, or the Debug screen names another worktree or server.** **Cure:** compare the Debug screen with what phone mode printed; reload the app from Expo Go; if the server address is right but unreachable, see failure 3.

## Opening the app on an Android emulator (agents and the lead)

Not for phones. With the Android SDK installed (`docs/ANDROID-SETUP.md`), an emulator running and booted, and the adb server running:

```
npm run dev:start -- --emulator emulator-5554
```

Before starting anything it finds `adb` through `ANDROID_HOME`, asks the adb server its version over TCP and refuses unless it matches this `adb` (any `adb` command would otherwise start or replace the server), and checks that the serial is a running, booted emulator with Expo Go. Then it starts this checkout's services if they are not running, reverses the slot's two ports on that emulator, and opens the app at `exp://127.0.0.1:<8100 + slot>`. It needs the app and the server together, and asks the adb server its version again just before it opens. It never starts or stops an emulator or the adb server. `npm run dev:stop` removes the slot's two reverse rules before it stops the services, since rules left pointing at closed ports keep the adb server too busy to answer anyone (`docs/KNOWN-ERRORS.md`); it leaves the app on the emulator open. An emulator is one slot's at a time, handed on only after that slot's `dev:stop` (`docs/PARALLEL.md`). If the adb server cannot be reached, the stop says so, keeps its record of the rules, and still stops the services. Then start the slot's services again with plain `npm run dev:start` (with `--emulator` it would refuse at its server check), which lets adb answer, and run `npm run dev:stop` again, which removes the rules; `npm run dev:stop -- --forget emulators` drops the record only after the rules have been removed by hand. Seen on `emulator-5554` on 2026-11-14, after the stop was made to leave the app alone: the app opened with the tool, `dev:stop` removed the slot's two rules (`reverse --list` empty for them), Expo Go stayed open, and a minute later `adb devices` answered at once and the adb server's log had no new refused line. Held by tests only, not run on an emulator: `npm run dev:stop -- --forget emulators`, the second version check before the open, a damaged record, and a removal that fails or times out. If Expo Go is not on the emulator, pass its APK with `--expo-go-apk <file>`: the file Expo's own tool downloads for this SDK is named under `sdkVersions["58.0.0"].androidClientUrl` at `https://api.expo.dev/v2/versions/latest` (on 2026-11-14, `https://github.com/expo/expo-go-releases/releases/download/Expo-Go-58.0.5/Expo-Go-58.0.5.apk`). The emulators made with `avdmanager` have the Play Store switched off.

Seen on two emulators on 2026-11-14 (screenshots in `docs/plans/phones/`): the app connected to this checkout's server, two emulators with made-up positions 3 m apart were put in one room of 2 with a nickname each, and a message from one reached the other. **The device's own position did not reach the app on an emulator** ("The device could not find its position"), though the emulator held the fix set with `adb emu geo fix`; set a made-up position on the Debug screen instead. The cause was later confirmed (the network provider was off) and the app changed to ask for High then (`docs/KNOWN-ERRORS.md`, `docs/android-position-trial.md`).
