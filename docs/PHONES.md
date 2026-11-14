# Trying the app on a phone

For the owner and teammates. How to open a checkout's app on your own Android phone or iPhone, and how to tell it is the right one. Written by a builder on 2026-11-14.

**Nothing on this page has been seen on a phone.** Where a line says "not seen", nobody has watched it happen on a phone yet; the first person to try it should tell the lead what they saw, word for word. What *has* been seen is marked "seen", and every one of those was seen on this machine only.

## What the phone needs

- **Expo Go,** from the App Store or Google Play. Open it once before you start.
- **On an iPhone: signed in, inside Expo Go, to the team's shared Expo account,** and the dev machine's Expo command line signed in to the same account. Since 2026-09-03 Expo Go on an iPhone opens a project only then; a mismatch shows an error on the phone and nothing on the dev machine (`docs/PLATFORM.md`, "Risks"). Not seen here.
- **The same network as the dev machine:** the same Wi-Fi or router, not a guest network. On an iPhone, the first time, Expo Go asks to find devices on your local network: answer **Allow**. Not seen.

## Starting it (the lead or the owner, on the dev machine)

In the checkout you want to try, after `npm run setup`:

```
npm run dev:start -- --phone
```

The `--` matters: without it npm takes `--phone` for itself and refuses (`npm error Unknown cli flag: --phone`).

It starts this checkout's server and the app's dev server on the checkout's own slot ports, served to the network, then prints (seen, on this machine):

- which address it chose and why, e.g. `served at 192.168.1.87, the address of "Ethernet" (chosen by the rule: ...)`;
- the address to open in Expo Go, `exp://<address>:<8100 + slot>`, and a QR code of it;
- the address for a phone's browser, `http://<address>:<8100 + slot>`;
- the server's `/whoami` address, and what the phone's debug screen should show.

The same text goes to `.dev/logs/phone.log` in the checkout.

**How the address is chosen.** The machine may have several network adapters, among them a VPN's. The tool takes the one IPv4 address that is in a private range (10.x, 172.16 to 31.x, 192.168.x) on an adapter whose name is not a VPN's, a tunnel's or a virtual one. If there is none, or more than one, it starts nothing and lists every address with the reason. Then give the address yourself, the one on the phone's network:

```
npm run dev:start -- --address 192.168.1.87
```

It refuses an address that is not this machine's.

Before it says the services are up, it proves that each one answered at that address from this machine and is this checkout's. **That does not prove a phone can reach it:** a firewall, or a network that keeps its devices apart, can still be in the way.

Stop with `npm run dev:stop`. Without `--phone`, `npm run dev:start` serves this machine only, and a phone cannot reach it (seen: nothing answers at the network address).

## The Windows prompt

The first time a program listens on the network, Windows may show a **Windows Security** window: "Windows Defender Firewall has blocked some features of this app", naming Node.js. Someone at the dev machine's keyboard answers it. Tick the network type it names (on this machine the Ethernet connection is **Public**) and click **Allow access**. If you click Cancel, phones cannot reach the app until a person changes the firewall rule, which the tools never do.

On this machine, both copies of Node the tools may run (`C:\Program Files\nodejs\node.exe` and `C:\Users\leofo\tools\node24\node.exe`) were already allowed inbound on Public when this was written, so no prompt is expected there (read from the firewall's rules; whether a prompt appeared during the first run could not be told from an agent's session).

## On the phone

1. Make sure the phone is on the dev machine's network.
2. **iPhone:** open the Camera, point it at the QR code, tap the banner. It opens in Expo Go. **Android:** open Expo Go and use its **Scan QR code**, or type the `exp://` address under "Enter URL manually". Not seen.
3. The first load builds the app on the dev machine and can take a minute. Later loads are faster.
4. If the phone has no Expo Go, or for a quick look, open the `http://` address in the phone's browser instead. It is the web build: no maps or secure storage, and on a plain local address the phone's real position is not available, so use the position override.

## Is it this checkout's server?

Open the app's debug screen. It shows the worktree, slot and branch the app was served for, and the server address it uses. They must match what phone mode printed: the worktree's path, its slot, its branch, and `http://<address>:<3100 + slot>`. Anything else is another checkout's app or server.

You can also open the printed `/whoami` address in the phone's browser: it names the worktree, the branch and the slot. If it opens, the phone reached that checkout's server.

How the app finds its server was checked on this machine only (seen): asked the way Expo Go asks, the dev server answered with the host `<address>:<8100 + slot>`, and the app's bundle carries the slot's server port, so the app talks to `http://<address>:<3100 + slot>`. Whether Expo Go on a phone reads that same value is not seen (`docs/PLATFORM.md`, "Not confirmed").

## Location permission

When the app opens it asks for your location once, **while using the app** only. It never asks for background location. Not seen on a phone.

- **iPhone:** "Allow 'Expo Go' to use your location?" Choose **Allow While Using App**. Precise location gives the accuracy in metres the app needs.
- **Android:** "Allow Expo Go to access this device's location?" Choose **While using the app**, and **Precise**.

The prompt names Expo Go, not this app, because the app runs inside it. If you refuse, the app still works with the position override; to change your answer later, go to the phone's settings for Expo Go.

## The five most likely failures

None of these has been seen on a phone; each is what the setup makes likely.

1. **The phone cannot reach the dev machine.** Expo Go spins, then shows "Could not connect to development server" or a timeout, and the dev machine's log shows nothing new. The phone is on another network (mobile data, a guest Wi-Fi), the network keeps devices apart, or the firewall blocked Node. **Cure:** put the phone on the same network; try the `/whoami` address in the phone's browser; if that fails too, try a phone hotspot or the team's own router, and check the Windows prompt was answered **Allow**.
2. **The wrong address was chosen or given.** As above, but the dev machine has more than one network (Wi-Fi and Ethernet, or a VPN connected). **Cure:** `npm run dev:stop`, then `npm run dev:start -- --address <the address on the phone's network>`. A VPN on the dev machine can also block the local network; disconnect it.
3. **On an iPhone, Expo Go shows an error about the account or the project, and nothing appears on the dev machine.** Expo Go or the dev machine is not signed in to the team's shared Expo account. **Cure:** sign both in to the same account (`docs/PLATFORM.md`). On an iPhone that refused local network access, the error looks like failure 1: allow it in Settings, Privacy, Local Network, Expo Go.
4. **Expo Go says the project's SDK is not supported.** The phone's Expo Go is older or newer than the app's SDK. **Cure:** update Expo Go from the store. If the store's copy has moved past the app's SDK, tell the lead; there is no fix on the phone.
5. **The app opens but says it is not connected, or the debug screen names another worktree or server.** The app loaded but cannot reach its server, or the phone is attached to another checkout's dev server. **Cure:** compare the debug screen with what phone mode printed; open the printed `/whoami` address in the phone's browser; shake the phone and reload. If the server address is right but unreachable, the server's port is blocked: see failure 1.

## Opening the app on an Android emulator (agents and the lead)

Not for phones. With the Android SDK installed (`docs/ANDROID-SETUP.md`) and an emulator running:

```
npm run dev:start -- --emulator emulator-5554
```

It finds `adb` through `ANDROID_HOME`, checks the emulator is running and ready, starts this checkout's services if they are not running, reverses the slot's two ports on that emulator (`adb -s <serial> reverse`), and opens the app in Expo Go at `exp://127.0.0.1:<8100 + slot>`. It never starts or stops an emulator, and refuses a serial that is not a running emulator. If Expo Go is not on the emulator, pass its APK with `--expo-go-apk <file>`: the file Expo's own tool downloads for this SDK is named under `sdkVersions["58.0.0"].androidClientUrl` at `https://api.expo.dev/v2/versions/latest` (on 2026-11-14, `https://github.com/expo/expo-go-releases/releases/download/Expo-Go-58.0.5/Expo-Go-58.0.5.apk`). The emulators made with `avdmanager` have the Play Store switched off.

Seen on two emulators on 2026-11-14 (screenshots in `C:\Users\leofo\plans\proximity-chat\phones\`): the bundle built in about 2 s, Android asked for location for Expo Go, the app connected to this checkout's server, two emulators with made-up positions 3 m apart were put in one room of 2 with a nickname each, and a message from one reached the other. **The device's own position did not reach the app on an emulator** ("The device could not find its position"), though the emulator held the fix set with `adb emu geo fix`; set a made-up position on the Debug screen instead. Why is not confirmed: the app asks for a Balanced-accuracy fix, the first ask raised Google's "Location Accuracy" consent dialog, which was answered No thanks, and Balanced fixes come from that network location service rather than GPS.
