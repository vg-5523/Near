# First emulator run, 2026-11-14

Screenshots from the first run of proximity-chat anywhere but a browser. Made by the builder of branch `t3/phone-emulator-dev-tools`, slot 1, at the lead's request with the owner's word to create the emulators. Two emulators: `proximity-a` (`emulator-5554`) and `proximity-b` (`emulator-5556`), Pixel 9, Android 37 Google Play image, Expo Go 58.0.5. Positions are made up.

| File | What it shows |
|---|---|
| a-01-expo-go-opening.png | A: Expo Go's spinner after opening `exp://10.0.2.2:8101` |
| a-02-after-bundle.png | A: still loading; no bundle was requested |
| a-03.png | A: "Something went wrong" after 60 s (the 10.0.2.2 fault) |
| a-04-error-log.png | A: Expo Go's error log, "Failed to download remote update" |
| a-05-reverse-loading.png | A: through `adb reverse` and 127.0.0.1, Android's location question for Expo Go |
| a-06-after-permission.png | A: the old 10.0.2.2 error screen back on top after answering |
| a-07-loading.png | A: the home screen; a VIEW intent alone after a force-stop did not open Expo Go |
| a-08-first-screen.png | A: the app's first screen, "Connected to the server", under Expo Go's per-project location question and its developer-menu introduction |
| a-09-after-allow.png | A: after Allow |
| a-10-room.png | A: no device position ("The device could not find its position"), Expo Go's floating gear over the Debug button |
| a-11-debug.png | A: debug screen; host from `Constants.expoConfig.hostUri`, `127.0.0.1:8101`, server process 3752 |
| a-12-debug-position.png | A: the made-up position fields |
| a-13-keyboard-latitude.png | A: the latitude field above the keyboard; a letter keyboard, not numeric |
| a-14-debug-scrolled.png | A: latitude typed |
| a-15-before-save.png | A: both typed |
| a-16-saved.png | A: made-up position in use, banner partly under the gear |
| a-17-room.png | A: in a room of 2 as Spirited Bumblebee |
| a-18-keyboard-composer.png | A: composer above the keyboard with a message typed |
| a-19-sent.png | A: the message sent, marked (you) |
| a-20-reopened-by-fixed-tool.png | A: reopened by the fixed tool; no gear |
| b-01-opening.png | B: opened by the fixed tool; "Starting…" under Android's location question |
| b-02-first-screen.png | B: Google's "Location Accuracy" consent dialog, answered No thanks |
| b-03-no-thanks.png | B: no device position; no gear, no developer-menu sheet |
| b-04-debug-fields.png | B: made-up latitude typed |
| b-05-saved-top.png | B: made-up position in use, same server process 3752 |
| b-06-room.png | B: in the same room of 2 as Caring Kingfisher |
| b-07-received.png | B: the message from Spirited Bumblebee received |
| a-21-after-fix-round.png | A: after the review's fix round, opened by the tool (with the force-stop and `am start -W`), merged code with the cuss filter loaded fresh: the Debug screen names this worktree, slot 1, branch t3/phone-emulator-dev-tools, server http://127.0.0.1:3101, connected, server process 2888 (the tools' record), commit 6f0532f |

## Position diagnostics trial, 2026-11-14 (branch `t3/android-position-diagnostics`, slot 2, `emulator-5556`)

Made-up position set with `adb emu geo fix 2.2945 48.8584`. Network provider off (Location Accuracy answered "No thanks" earlier). `docs/android-position-trial.md` on that branch has the words.

| File | What it shows |
|---|---|
| diag-01-balanced-fresh-fix.png | Balanced, `geo fix` every 2 s: no answer within the app's 10 s; the library answers after 30.1 s with ERR_CURRENT_LOCATION_IS_UNAVAILABLE |
| diag-02-balanced-minute-after.png | Balanced, over a minute after the last fix: the same, 30.1 s, ERR_CURRENT_LOCATION_IS_UNAVAILABLE |
| diag-03-high-minute-after.png | High, about 3 minutes after the last fix: a reading of the set position in 4.0 s, accuracy 5.0 m, about 30 ms old |

### The fix on `emulator-5556`, 21:28 to 21:32 (commit `aafc03e`)

The app asks for High on Android when the network provider is off and gps is on. The position was set with `geo fix 2.3522 48.8566` at 21:28:11, then `geo fix 2.2945 48.8584` every 2 s from 21:29:51 to 21:30:31.

| File | What it shows |
|---|---|
| diag-04-open-location-accuracy-dialog.png | On opening, the first read: Google's "Location Accuracy" dialog, answered No thanks |
| diag-05-chat-no-room-after-fix.png | The chat screen after it: "You are not in a room", in place of "could not find its position" |
| diag-06-rule-high-reading.png | Attempts 3 and 2: High by the app's rule, a reading in 4.4 s and 4.1 s; the provider report took 16 and 44 ms |
| diag-07-open-first-read-settings-unsatisfied.png | Attempt 1, the first read: ERR_LOCATION_SETTINGS_UNSATISFIED after 16.8 s, after No thanks |
| diag-08-rule-high-fresh-fix.png | Attempts 7, 6 and 5 with fresh fixes: High, readings in 4.3 s, about 50 ms old; reports 5 and 24 ms |
| diag-09-control-balanced-overrides.png | Balanced chosen on the debug screen: "chosen by the choice on this screen", a reading in 4.3 s, accuracy 89 m |

### After the review round, 21:56 to 21:57 (commit `4d1ec7c`)

| File | What it shows |
|---|---|
| diag-10-rule-reading-after-review.png | Attempts 3 and 2: High chosen by the app's rule, readings in 4.2 s and 4.6 s; provider report 18 and 123 ms |
| diag-11-bar-line-while-choice-set.png | The chat screen's bar while High is chosen on the debug screen: "Diagnostic: the debug screen has the app ask the phone for High accuracy, in place of its own rule." |

## Rough positions (spec 008), 2026-11-14, 22:23 to 22:35 (commit `fde6d06`, branch `t3/ignore-rough-location-readings`, slot 2, server process 2688)

Web build in a headless browser; emulator `emulator-5556`, Expo Go 58.0.5. All positions are made up.

| File | What it shows |
|---|---|
| rough-01-web-made-up-800m-too-rough.png | Web, user `rough-alpha`, saved made-up position with a made-up figure of 800 m: "Your phone's position is too rough to place you in a room. The app tries again by itself." No room |
| rough-02-web-other-placed-alone.png | Web, user `rough-bravo` about 15 m away, no figure: reported, and alone ("You are not in a room"), since Alpha's position was not reported |
| rough-03-web-debug-made-up-figure.png | Web debug screen: this worktree, slot 2, and the bar naming the made-up figure of 800 m |
| rough-04-web-made-up-30m-placed.png | Web, Alpha with the figure lowered to 30 m: "In a room of 2", with Bravo |
| rough-05-emulator-debug-saved-800m.png | Emulator debug screen: saved made-up position with "made-up accuracy 800 m" |
| rough-06-emulator-made-up-800m-too-rough.png | Emulator chat screen, figure 800 m: told the position is too rough |
| rough-07-emulator-made-up-30m-placed.png | Emulator, figure 30 m, with a web user `rough-charlie` beside it: "In a room of 2" |
| rough-08-emulator-permission-dialog.png | Android's own dialog after Expo Go's location permissions were revoked: Precise or Approximate |
| rough-09-emulator-approximate-chosen.png | Approximate chosen in that dialog |
| rough-10-emulator-approximate-chat.png | With approximate only: "The app needs precise location to place you in a room. Your phone gives it only an approximate position: allow precise location in the phone's settings." |
| rough-11-emulator-debug-card-set-aside.png | The debug card: a High reading that came in 394 ms with accuracy 2000.0 m, about 0.84 km from the gps fix Android still held from an earlier trial (48.860598, 2.337600; the `geo fix` sent at 22:32 came after the last gps request and was never taken up), permission "coarse", and "Set aside as too rough: … the app needs precise location". Its coordinates are made up (from `geo fix`) |
