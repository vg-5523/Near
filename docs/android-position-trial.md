# The Android position trial (partial)

The trial of `DIAG(android-position)` on `emulator-5556`, run on 2026-11-14 from 17:53 to 18:01 by this branch's builder, at the lead's order. It was cut short when the session had to stop, so it is partial. Expo Go was 58.0.5, opened at `exp://127.0.0.1:8102` through `adb reverse`. The debug screen named this worktree, slot 2 and server process 42904, the one this run started. The made-up position saved there from the earlier run was cleared on the debug screen at 17:55:10. After that the screen said "Position in use: the device's own position", and the app went on to read the device.

The position was set with `adb -s emulator-5556 emu geo fix 2.2945 48.8584`, a made-up place. At 17:55:04 `dumpsys location` showed `network provider: last location=null enabled=false allowed=false`. The gps and fused providers showed an older position, not the new fix (its numbers are left out of this record since 2026-11-23: nobody recorded where that older position came from): no app had asked for gps yet.

## What the diagnostics section showed, word for word

The same in every attempt: "Permission: granted, granted: yes, can ask again: yes; Android precise or approximate: fine", "Providers: location services on: yes; gps: yes; network: no; passive: yes; background mode: yes" and "Location services enabled: yes".

### Balanced, fresh fix (`geo fix` every 2 s from 17:56:30 to 17:57:20): attempts 3, 4 and 5

- "Asked: getCurrentPositionAsync, accuracy Balanced (the library's value 3), settings dialog may show: no. Time allowed: the app waits 10.0 s for the permission check and the reading together; the call itself is given no limit."
- "Ended after 30.1 s with an error: code ERR_CURRENT_LOCATION_IS_UNAVAILABLE, "Current location is unavailable. Make sure that location services are enabled""
- "The app's own time ran out: it stopped waiting 10.0 s after the call began, and said the device could not find its position."
- "Last known position: (the older position, numbers left out), accuracy 5.0 m, 4311.4 s old, mocked: no", the old position, not the fix.
- Screenshot: `diag-01-balanced-fresh-fix.png`.

### Balanced, from 21 s to a minute and a half after a fix: attempts 1 and 2 (21 s and 51 s after the 17:55:04 fix), 7 and 8 (17:58:25 and 17:58:55, after the 17:57:20 fix)

- The same "Ended after 30.1 s with an error: code ERR_CURRENT_LOCATION_IS_UNAVAILABLE, …" and "The app's own time ran out: it stopped waiting 10.0 s …".
- "Last known position: (the older position, numbers left out), accuracy 5.0 m, 4431.5 s old, mocked: no".
- Screenshot: `diag-02-balanced-minute-after.png`.

### High, about 3 minutes after the last fix: attempts 10, 11 and 12 (17:59:55, 18:00:25, 18:00:55)

- "Asked: getCurrentPositionAsync, accuracy High (the library's value 4), settings dialog may show: no. …"
- "Ended after 4.0 s with a reading: 48.858400, 2.294500, accuracy 5.0 m, 33 ms old, mocked: no" (attempt 10). Attempts 11 and 12 were the same, 31 ms and 26 ms old.
- No "time ran out" line.
- "Last known position: 48.858400, 2.294500, accuracy 5.0 m, 26.2 s old, mocked: no".
- Screenshot: `diag-03-high-minute-after.png`.

The screenshots are in `docs/plans/phones/`.

## What it shows so far

1. With Balanced, the library gives no answer for 30.1 s and then rejects with `ERR_CURRENT_LOCATION_IS_UNAVAILABLE`. The app stops waiting at its own 10 s and says the device could not find its position. Seen seven times: attempts 1 to 5, 7 and 8.
2. With High, the library returns the position Android was given, in 4.0 s, about 30 ms old. Seen, three times.
3. How recently the position was set made no difference to Balanced. High was seen only well after the last fix; High with a fresh fix is not seen.
4. While Balanced fails, the permission is granted and precise (`fine`), gps is on, and the network provider is off.
5. Nothing contradicts the suspicion. With the network provider off, a balanced fused request did not turn gps on, so it got nothing; a high one did. (A later case below got Balanced readings just after High ones.) The permission check is not what takes the time: Balanced still gets nothing after 30 s, three times the app's limit. That the network provider is off because of the "No thanks" answer is the brief's suspicion, not seen here.

## The fix, seen on the emulator (2026-11-14, 21:28 to 21:32, commit `aafc03e`)

The fix asks for High on Android when the provider report says network is off and gps is on. The report is read before each reading with a 1 s wait; that wait is the builder's default, chosen from the times below. The debug screen named this worktree, slot 2 and server process 20924, the one this run started. No made-up position was in use and no choice was made on the debug screen. The position was set with `geo fix 2.3522 48.8566` at 21:28:11, and the app was opened at 21:28:15.

- **The first read, on opening (attempt 1, 21:28:23).** "Asked: getCurrentPositionAsync, accuracy High (the library's value 4), chosen by the app's rule: network location off and gps on, settings dialog may show: yes." Google's "Location Accuracy" dialog appeared (`diag-04-open-location-accuracy-dialog.png`) and was answered No thanks at 21:28:40. "Ended after 16.8 s with an error: code ERR_LOCATION_SETTINGS_UNSATISFIED, "Location request failed due to unsatisfied device settings"" (`diag-07-open-first-read-settings-unsatisfied.png`). The library raises that dialog whatever the accuracy, whenever the network provider is off and the dialog is allowed (`LocationModule.kt:493-507`), so the first read on opening goes the same way on `main`. No "time ran out" line showed, although the call ended after the app's 10 s. The reason is in React Native, read by the fix's reviewer in `node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/modules/core/JavaTimerManager.kt`: JavaScript timers stop while the activity is paused (`onHostPause`, and `doFrame` returning while paused), and a system dialog pauses it. A timer's due time is absolute, so the app's 10-second wait was overdue the moment the dialog closed. The library's rejection reached the app first, and the choice ended on that. `docs/KNOWN-ERRORS.md` has what this means for a person who takes more than 10 seconds over a dialog.
- **The read when the app came back to the front (attempt 2, 21:28:41).** High by the rule. "Provider report before the reading: took 44 ms; network: no; gps: yes". "Ended after 4.1 s with a reading: 48.856600, 2.352198, accuracy 5.0 m, 116 ms old, mocked: no". The chat screen then said "You are not in a room. A room forms when someone else with the app is near you." (`diag-05-chat-no-room-after-fix.png`).
- **High about a minute after the fix (attempt 3, about 21:29:11).** The report took 16 ms. "Ended after 4.4 s with a reading: 48.856600, 2.352198, accuracy 5.0 m, 120 ms old" (`diag-06-rule-high-reading.png`).
- **High straight after fresh fixes** (`geo fix 2.2945 48.8584` every 2 s from 21:29:51 to 21:30:31; attempts 5 and 6, and 7 just after). Reports of 24 and 5 ms. "Ended after 4.3 s with a reading: 48.858400, 2.294500, accuracy 5.0 m, 62 ms old" (attempt 6), and 51 ms old (attempt 7) (`diag-08-rule-high-fresh-fix.png`).
- **The control overrides the rule.** Balanced was chosen on the debug screen at 21:31:38. Attempts 9 and 10 said "chosen by the choice on this screen", and each "Ended after 4.3 s with a reading: 48.858400, 2.294500, accuracy 89.0 m, 23 ms old" (`diag-09-control-balanced-overrides.png`). **This differs from the first trial,** where Balanced did not get a reading in seven attempts. The fix's reviewer reasoned, and it is not confirmed: the reading had High's coordinates at 89 m against High's 5 m, which looks like Google's provider answering from the gps fix it still held. So Balanced answers for a while after something else has used gps. The control was set back to the rule afterwards.

The provider report took 5 to 67 ms in the seven reports seen (67, 44, 16, 24, 5, 13 and 12 ms), well inside its 1 s wait.

## After the review round, on the emulator (2026-11-14, 21:56 to 21:57, commit `4d1ec7c`)

- With no made-up position and no choice, after `geo fix 2.3376 48.8606`, attempts 2 and 3 asked "accuracy High (the library's value 4), chosen by the app's rule: network location off and gps on", and each "Ended … with a reading: 48.860598, 2.337600, accuracy 5.0 m" in 4.6 s and 4.2 s; the provider report took 123 and 18 ms. The app's log had the rule's line, `device reading accuracy chosen {"accuracy": "high", "reason": "networkOff", "report": "read", "reportTookMs": 53}`, and the chat screen said "You are not in a room" (`diag-10-rule-reading-after-review.png`). The first read on opening raised Google's dialog again and, after "No thanks", logged `device position failed {"code": "ERR_LOCATION_SETTINGS_UNSATISFIED", …}`.
- With High chosen on the debug screen, the chat screen's bar said "Diagnostic: the debug screen has the app ask the phone for High accuracy, in place of its own rule." (`diag-11-bar-line-while-choice-set.png`).

## Where it ran, and the limits of the evidence

Seen on one Android emulator only: not run on a real Android phone, not run on an iPhone, not run with the network provider on.

- **The network provider was never varied.** An emulator whose Google dialog was accepted asks Balanced, and may still get nothing, since only gps knows a `geo fix` position. A real phone has wifi and cell positions too.
- **4 seconds is the emulator's gps answering at once.** It is not a phone's time to a first fix. With the network off that can be longer than the app's 10 seconds, and the reading is then thrown away.

## What is left

- Whether Balanced works with the network provider on. Turning it on means agreeing to Google's dialog, which is the owner's to do.
- Whether Balanced fails again after a long time with no High reading, which the last case above suggests.
- Real phones, indoors and outdoors: how long High takes with gps alone, against the app's 10 s.
