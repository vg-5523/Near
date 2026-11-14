# Diagnostics register

Every `DIAG(<id>)` marker in the code belongs to one row below. A family of diagnostic code is kept on purpose, for the reason given, and is deleted whole when its removal condition is met: the marker, the code it guards, the setting that switches it on, and whatever reads its output.

A marker with no row, and a row with no marker, are both mistakes. Run `git grep "DIAG("` before a demo.

| id | what it traces | where | removal condition |
|---|---|---|---|
| android-position | Each attempt to read the device's position: what was asked (call, accuracy, dialog, the app's wait), how it ended (reading with accuracy and age, the library's error code and message, or the app no longer waiting), and the permission, providers, location services and last known position beside it; the last 8 on the debug screen, and log lines without coordinates. Also the debug screen's control for the accuracy asked for, held in memory only. | `apps/mobile/src/lib/positionDiagnostics.ts` and its test, `apps/mobile/src/lib/positionDiagnosticsDevice.ts`, `apps/mobile/src/hooks/usePositionDiagnostics.ts`, `apps/mobile/src/components/PositionDiagnosticsCard.tsx`; marked blocks in `apps/mobile/src/lib/position.ts`, `apps/mobile/src/wording.ts` and `apps/mobile/src/screens/DebugScreen.tsx` | The cause of the app not receiving the position Android reports on the emulators (`docs/ANDROID-SETUP.md`, "The emulators") is confirmed on an emulator and its fix has landed. Deleting it restores `readLocation`'s request to `{ accuracy: Location.Accuracy.Balanced, mayShowUserSettingsDialog }`. (Added by the builder of this diagnosis, 2026-11-14, at the lead's order.) |
