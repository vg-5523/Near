# Setting up the Android emulator on this machine

For the owner. Written by the lead on 2026-11-13 from Expo's guide for SDK 58 (`docs.expo.dev/workflow/android-studio-emulator`, as modified 2026-10-16) and Android's own pages on installing the Studio and on emulator acceleration, all read that day. **None of it has been run on this machine yet.** It takes about half an hour, most of it downloads, and one restart.

## What this machine has today (read 2026-11-14)

Steps 1 to 4 below are done (2026-11-14, by another session of the owner's, reported to the lead; the lead read the hypervisor, the SDK's folders, `adb` and the list of emulators itself the same day). **No restart was needed:** the Windows Hypervisor Platform was usable without one, so steps 6 and 7 fall away.

| Item | State |
|---|---|
| Windows Hypervisor Platform | on and usable: `emulator -accel-check` answers "WHPX(10.0.26200) is installed and usable" |
| Android Studio | 2026.2.2.9 |
| The SDK | `C:\Users\leofo\AppData\Local\Android\Sdk`: platform-tools 37.0.1 (`adb` 1.0.41), emulator 37.2.13, cmdline-tools 23.0, platforms/android-37.0, build-tools/37.0.0, system-images/android-37.0/google_apis_playstore/x86_64 |
| Emulators | none. A throwaway one booted in 37 seconds and was deleted. `emu geo fix` answered OK on it, but the position change was not confirmed, since nothing had asked for location yet |
| `ANDROID_HOME` | set for the user. A session started before that does not see it, so a tool is handed the SDK's path |
| An `adb` server | running, started by the other session's probe. It is not this project's to stop |
| Agent device access in T3 Code (step 5) | not reported |

**`sdkmanager` 23.0 is deprecated, and `sdkmanager.bat` splits a package name at its `;` and still exits 0.** Use `android --no-metrics sdk …` with `/` in the names. (From the same report; not run by the lead.)

## Before you start

**The restart ends every agent session on this machine:** this project's builders, and whatever your other projects have running. Do steps 1 to 5 whenever you like; nothing in them disturbs anyone. Before step 6, tell the lead, and wait for its answer.

## Steps

1. **Turn on the Windows Hypervisor Platform.** Open the Start menu, type **Turn Windows features on or off**, open it, tick **Windows Hypervisor Platform**, and click OK. When it offers to restart, choose not to restart yet.

2. **Install Android Studio.** Download it from `developer.android.com/studio` (the stable version on 2026-11-13 is "Rabbit 2 | 2026.2.2 Patch 1"). In the installer, leave both **Android Studio** and **Android Virtual Device** ticked. On first start choose the **Standard** install and accept every licence. It downloads the SDK, the emulator and one system image.

   Skip the JDK step in Expo's guide. A JDK is only for building native code, and this app runs inside Expo Go.

3. **Add one component.** In Android Studio: **More Actions**, **SDK Manager**, the **SDK Tools** tab. Tick **Android SDK Command-line Tools (latest)** and click Apply. While there, check that **Android Emulator** and **Android SDK Platform-Tools** are ticked.

4. **Set two things in your environment.** Open the Start menu, type **Edit environment variables for your account**, and open it.
   - New user variable: `ANDROID_HOME`, with the value `%LOCALAPPDATA%\Android\Sdk`.
   - Edit the user variable `Path` and add two entries: `%LOCALAPPDATA%\Android\Sdk\platform-tools` and `%LOCALAPPDATA%\Android\Sdk\emulator`.

5. **Let agents see devices.** In T3 Code: **Settings**, **Integrations**, **Devices**, and turn on agent device access.

6. **Tell the lead "ready to restart", and wait.** It brings the running builders to a commit and says when. Then restart the machine.

7. **After the restart,** say "back" in the lead's thread.

## What the lead does next, with your word

Say "yes, create the emulators" in the same message, or create them yourself (in Android Studio: **More Actions**, **Virtual Device Manager**, **Create virtual device**, twice, a recent Pixel with the system image already downloaded).

With your word the lead:

- checks that `emulator -accel-check` reports the Windows Hypervisor Platform as installed and usable, and that `adb --version` answers;
- creates two emulators from the downloaded system image, and starts them on fixed ports so that their serials are `emulator-5554` and `emulator-5556`;
- confirms that `adb -s <serial> emu geo fix <longitude> <latitude>` moves an emulator's position;
- opens the app in Expo Go on one of them. Expo's own tool downloads Expo Go and installs it on the emulator.

All of that writes only inside the SDK folder and the two emulators. Two emulators at once is this machine's limit for now (`docs/PARALLEL.md`).

## If something goes wrong

- **The emulator refuses to start, or says acceleration is not available.** The Windows feature is not on, or the restart has not happened. If both are done, virtualization may be switched off in the BIOS.
- **`adb` is not found in a terminal.** A program started before step 4 does not see the new variables. The restart takes care of that.
- **Anything else:** tell the lead the exact text. It goes into `docs/KNOWN-ERRORS.md`.
