# Inventory sources

For builders and checkers, never for designers: this file names code. It says, for each numbered entry of `docs/plans/ui/phase1/inventory.md`, the files and lines the entry comes from.

Written 2026-11-14 by the research agent that wrote the inventory, from `C:\Users\leofo\IdeaProjects\proximity-chat` on `main` at commit `a5b93f4`. Line numbers are of that commit. Nothing was run: no test, no server, no app. Every entry is a reading.

Cross-checked 2026-11-14 by a review agent, on the same commit; again nothing was run. Where a line below says **review**, the entry was corrected or added then, and the sources after that word are the review's.

## Short names

Every path below is under `C:\Users\leofo\IdeaProjects\proximity-chat\`.

| Short name | Path |
|---|---|
| `spec000` … `spec004` | `docs/specs/000-foundation.md`, `001-room-clustering.md`, `002-core-loop.md`, `003-room-welcome.md`, `004-room-names.md` |
| `brief` | `docs/TEAM-BRIEF.md` |
| `decisions` | `docs/DECISIONS.md` |
| `platform` | `docs/PLATFORM.md` |
| `zone-rooms`, `zone-mobile`, `zone-server` | `docs/zones/rooms.md`, `mobile.md`, `server.md` |
| `proto/` | `packages/shared/src/protocol/` |
| `shared/` | `packages/shared/src/` |
| `server/` | `apps/server/src/` |
| `app/` | `apps/mobile/src/` |
| `routes/` | `apps/mobile/app/` |
| `wording` | `apps/mobile/src/wording.ts` |
| `ChatScreen`, `DebugScreen` | `apps/mobile/src/screens/ChatScreen.tsx`, `DebugScreen.tsx` |
| `lib-client/` | `node_modules/socket.io-client/build/cjs/` (version 4.8.4) |
| `lib-server/` | `node_modules/socket.io/dist/` (version 4.8.4) |
| `lib-engine/` | `node_modules/engine.io/build/` |
| `lib-engine-client/` | `node_modules/engine.io-client/build/cjs/` |
| `lib-router/` | `node_modules/expo-router/build/` |
| `lib-location/` | `node_modules/expo-location/build/` |

## What was read

All of: the four specs and spec 000, the brief, the decisions, the platform notes, the three zone notes named above; every file in `proto/` except the tests; `shared/room-step.ts`, `reach.ts`, `eligibility.ts`, and the starting values in `groups.ts`; `server/config.ts`, `transport.ts`, `server.ts`, `main.ts`, `handlers/index.ts`, `handlers/rooms.ts`, every non-test file in `server/rooms/`, and `server/handlers/rooms.returning.test.ts`; `wording`, both screens, both route files and the root layout, every hook in `app/hooks/` except `appServices.ts` and `useLogFailure.ts`, and in `app/lib/` everything except `log.ts`, `randomString.ts`, `storedValue.ts` and the tests; the components `AppText`, `AppButton`, `AppTextField`, `OverrideBar`, `ScreenFrame`; `apps/mobile/app.json`.

Not read: `docs/PARALLEL.md`, `CONVENTIONS.md`, `REVIEW.md`, `KNOWN-ERRORS.md` (searched for location and background only, no match), the sandbox's code, the theme tokens, and the test files other than the one named.

The review of 2026-11-14 read besides: every file of `proto/` again, one at a time, and every code of `wording`; `shared/code-points.ts` and the whole of `shared/groups.ts`; `server/feature.ts`; `app/hooks/appServices.ts` and `useLogFailure.ts`; `app/lib/storedValue.ts` and `random.ts`; and, in `node_modules`, the parts of the libraries cited under the `lib-` short names. It did not read the sandbox, the theme tokens, spec 000, `zone-server`, or any test but `server/handlers/rooms.returning.test.ts`.

## A. Opening the app

- **1.** `routes/_layout.tsx`:51-64; `app/hooks/useAppWiring.ts`:29-50, 53-86; `wording`:42.
- **2.** `routes/_layout.tsx`:53-55, 77-95; `app/hooks/useAppWiring.ts`:69-77; `wording`:43-44; `zone-mobile`:23.
- **2a.** **review:** `routes/_layout.tsx`:51-55, 78-95; `app/hooks/useAppWiring.ts`:79-82 (the connection is closed when the layout goes); `zone-mobile`:23; `app/lib/positionKeeper.ts`:166-174 (each start asks); `app/hooks/useAnotherNickname.ts`:39-43.
- **2b.** **review:** `lib-router/getRoutesCore.js`:578-594 (the library adds its own not-found page and page list when the app defines none); `lib-router/views/Unmatched.js`:84, 93, 136-142, 159, 169-170, 195.
- **3.** `routes/index.tsx`:8-10; `routes/_layout.tsx`:65-74 (two routes, nothing before them); `app/lib/identity.ts`:34-46; `brief`:9, 56; `spec002`:9.
- **4.** `ChatScreen`:214-238, 252-273; `app/lib/socketClient.ts`:203-206 (starts as `reconnecting`); `app/hooks/usePositionKeeper.ts`:29-31 (starts as `starting`); `app/hooks/useConnection.ts`:29-48; `wording`:47, 73, 132.
- **5.** `app/lib/positionKeeper.ts`:1-10, 138-150 (nothing asked with no server or a stopped connection), 166-174 (`open` alone asks; the interval does not); `app/lib/positionSource.ts`:103-114 (a made-up position comes first; the deadline), 116-128, 142-149; `app/lib/position.ts`:49-62 (the foreground permission only); `decisions`:74; `zone-mobile`:21; `zone-rooms`:46; `apps/mobile/app.json`:1-14 (no permission text of the app's own). **Review** (the unanswered question's two tellings): as 9.
- **6.** `app/lib/positionSource.ts`:116-128; `app/lib/position.ts`:58-76 (`mayShowUserSettingsDialog` true on the asking read only); `app/lib/positionKeeper.ts`:110-136; `server/handlers/rooms.ts`:106-116. **Review** (the accuracy asked for): `app/lib/position.ts`:64-70; `lib-location/Location.types.d.ts`:14-17.
- **7.** `spec002`:30 (rule 3), 96, 98 (cases 1, 3); `server/handlers/rooms.ts`:106-116; `zone-rooms`:15; `wording`:76-77; `server/config.ts`:61.
- **8.** `app/lib/positionSource.ts`:120-122, 157-164; `app/lib/positionKeeper.ts`:117-119, 171-173, 175-188; `ChatScreen`:61-62, 78-84, 235-238; `wording`:74-75, 137-138; `spec002`:29 (rule 2), 99 (case 4). **Review** (still a member if reported in the last 30 minutes): as 14a and 29a.
- **9.** `app/lib/positionSource.ts`:17, 75-95, 111-113, 123-126; `app/lib/positionKeeper.ts`:152-156 (a thrown failure ends as `unavailable`); `ChatScreen`:63-64, 78-84; `wording`:139-140. **Review** (an unanswered question told as no position, then as refused; every read given the same wait): `app/lib/positionKeeper.ts`:166-174; `app/lib/positionSource.ts`:103-114, 157-164; `app/lib/position.ts`:50-53.
- **10.** `app/lib/socketClient.ts`:44, 47, 141-156, 203-206, 243-252, 304; `app/lib/positionKeeper.ts`:128-130; `ChatScreen`:65-66, 78-84 (`notDelivered` counts as "a room state may come"), 235-238; `wording`:47-49, 73, 135-136.
- **11.** `app/lib/serverAddress.ts`:77-109; `app/lib/config.ts`:78-89; `app/hooks/useAppWiring.ts`:35-42 (no client is built); `app/lib/positionKeeper.ts`:142-146; `app/hooks/usePositionKeeper.ts`:29-31; `app/hooks/useConnection.ts`:33-35; `ChatScreen`:69-70, 235-238; `wording`:54-55, 141-142.
- **12.** `app/lib/positionKeeper.ts`:131-133; `app/hooks/usePositionKeeper.ts`:52-57; `ChatScreen`:67-68; `wording`:133-134; `proto/common.ts`:27-31; `proto/position.ts`:22-27 (no codes of its own); `zone-rooms`:79.
- **13.** `app/lib/positionSource.ts`:1-12, 58-69, 103-110; `app/lib/position.ts`:117-142; `app/components/OverrideBar.tsx`:14-24; `spec000`:38.
- **14.** `server/handlers/rooms.ts`:106-116; `spec002`:77 (rule 15); `server/rooms/roomStore.ts`:18-21; `server/rooms/nicknameStore.ts`:141-156 (no change, no new name); `app/lib/messageLog.ts`:103-108; `app/hooks/useRoomMessages.ts`:39-42 (the log starts empty with the screen).
- **14a.** **review:** `server/handlers/rooms.ts`:71-80, 150-152 (pushes and deliveries go to every connected member); `app/hooks/useRoomState.ts`:38-41; `app/lib/messageLog.ts`:149-151; `ChatScreen`:78-84, 235-238; `shared/room-step.ts`:187-200, 521-526.

## B. Reporting the position

- **15.** `spec002`:28 (rule 1); `app/lib/positionKeeper.ts`:1-10, 138-150, 166-188; `app/hooks/usePositionKeeper.ts`:45-51, 63-69, 77-79; `proto/position.ts`:16; `app/hooks/useAppReturnedToFront.ts`:15-34; `zone-rooms`:41.
- **16.** `spec002`:30, 35 (rules 3, 5); `server/handlers/rooms.ts`:8-13, 98-116; `zone-rooms`:15.
- **17.** `ChatScreen`:55-75, 225, 257-261; `app/lib/positionKeeper.ts`:38-46; `app/lib/socketClient.ts`:44; `zone-rooms`:42. **Review** (told at once on a drop, and for an answer that cannot be read): `lib-client/socket.js`:466-491; `app/lib/socketClient.ts`:150-161.
- **18.** `spec002`:31 (rule 4), 135 (case 24), 151; `proto/rooms.ts`:1-10; `brief`:57; `zone-rooms`:35.
- **18a.** **review:** `proto/privacy.ts`:14-23; `server/handlers/rooms.ts`:21-23; `zone-mobile`:17.

## C. Where a person stands with the server

- **19.** `app/lib/socketClient.ts`:47, 50-58, 203-206, 264-277; `app/hooks/useConnection.ts`:39-40; `wording`:47.
- **20.** `app/lib/socketClient.ts`:243-252; `app/hooks/useConnection.ts`:41-42; `wording`:48-49. **Review** (the pace of trying again): `lib-client/manager.js`:63-66.
- **21.** `app/lib/socketClient.ts`:260-263; `app/hooks/useConnection.ts`:37-38; `wording`:46.
- **22.** `proto/connection.ts`:21-28; `server/transport.ts`:254-272; `app/lib/socketClient.ts`:12-17, 254-258, 300-303, 314-318; `app/hooks/useConnection.ts`:43-44; `wording`:50-51; `zone-mobile`:18; `zone-server`:17; `spec002`:20, 130 (case 22).
- **23.** `app/lib/socketClient.ts`:264-272, 278-286; `server/transport.ts`:228-237; `proto/connection.ts`:42-43; `app/hooks/useConnection.ts`:45-46; `wording`:52-53. **Review** (which events lead here): as D6.
- **24.** `app/lib/sendChoice.ts`:25-49; `app/lib/nicknameChoice.ts`:79-93; `app/lib/positionKeeper.ts`:138-150; `app/lib/socketClient.ts`:60-63, 86-97 (a request waits for its reply, and one still unsent when the wait ends is dropped), 314-318; `ChatScreen`:226-234; `zone-mobile`:18. The composer has no disabled state in `ChatScreen`:293-302, which is why "write a message" is yes in every row.
- **24a.** **review:** `app/lib/socketClient.ts`:157-161 (a reply that fails its checks is told as not delivered), 173-179 (a pushed event that fails its checks is dropped).
- **24b.** **review:** `app/hooks/useConnection.ts`:29-48; `ChatScreen`:109, 192-203, 258; `app/lib/nicknameChoice.ts`:149-153; `app/components/OverrideBar.tsx`:21.
- **25.** `app/lib/positionKeeper.ts`:175-185; `app/hooks/usePositionKeeper.ts`:63-68; `app/lib/messageLog.ts`:177-186; `spec002`:130 (case 22); `server/handlers/rooms.returning.test.ts`:103-146. **Review** (what was held goes out first): `lib-client/socket.js`:270-282, 609-618; as D10.
- **26.** `app/lib/identity.ts`:1-11, 34-46; `app/lib/storage.ts`:18-21; `app/lib/address.web.ts`:1-11; `zone-rooms`:79 ("Two tabs with no `?user=` share one stored id"); `zone-mobile`:18.
- **27.** `app/hooks/useAppReturnedToFront.ts`:1-34; `app/lib/positionKeeper.ts`:186-188; `app/hooks/usePositionKeeper.ts`:77-79; `zone-rooms`:81.
- **28.** `spec002`:16-17; `app/lib/identity.ts`:34-46; `app/lib/userId.ts`:13-32; `app/lib/storage.ts`:18-21; `proto/common.ts`:46-52; `DebugScreen`:112-117; `zone-mobile`:17.
- **29.** `spec002`:77 (rule 15), 124 (case 20), 129 (case 21); `shared/room-step.ts`:187-200, 521-526; `server/handlers/rooms.returning.test.ts`:37-101. **Review** (closed or cut off only): as 29a.
- **29a.** **review:** `server/handlers/rooms.ts`:118-122, 150-152 (a member may send, and every connected member is delivered to); `shared/room-step.ts`:187-200, 521-526 (live and member are counted from the last report alone); `app/lib/positionKeeper.ts`:117-119.
- **30.** `spec002`:39 (step 6a), 112 (case 11); `shared/room-step.ts`:438-443, 521-526; `server/rooms/roomStore.ts`:116-126; `server/rooms/nicknameStore.ts`:1-12, 122-125, 141-184; `spec004`:10, 21, 32.
- **31.** `spec002`:60 (rule 7), 78 (rule 16), 131 (case 23); `server/rooms/roomStore.ts`:18-21; `server/handlers/rooms.returning.test.ts`:148-174. **Review** (the app connects again by itself): as D6.
- **32.** `spec002`:147; `ChatScreen`:129-163 (shows whatever state is held); `app/hooks/useRoomState.ts`:31-49. **Review** (marked as today's plain screen): `spec002`:147.

## D. Having no room, getting one, losing one, being moved

- **33.** `ChatScreen`:78-84, 129-131, 226-238; `wording`:73-75.
- **34.** `ChatScreen`:133-135, 228-234; `app/lib/sendChoice.ts`:32-38; `app/lib/nicknameChoice.ts`:79-93; `server/rooms/nicknameStore.ts`:117-120; `wording`:76-77; `brief`:39, 70; `spec002`:159; `spec001`:152; `decisions`:171.
- **35.** `spec001`:22-28, 46-53, 73-86; `brief`:19-23; `shared/groups.ts`:41-46; `shared/room-step.ts`:51-56; `server/config.ts`:199, 205-226.
- **36.** `spec002`:48, 52 (step 6e), 96-97 (cases 1, 2); `shared/room-step.ts`:438-443, 468-491; `server/handlers/rooms.ts`:55-101; `server/config.ts`:61.
- **37.** `spec002`:143.
- **38.** `server/rooms/roomView.ts`:155-169, 177-178; `server/rooms/nicknameStore.ts`:157-174; `app/lib/messageLog.ts`:177-185; `spec002`:97 (case 2).
- **39.** `spec002`:47-54 (step 6e), 86, 142; `shared/room-step.ts`:54, 445-466; `decisions`:45; `brief`:23. The "about 35 seconds" is this inventory's own sum of `proto/position.ts`:16 and `server/config.ts`:61. That the phone is told nothing during a hold: `proto/rooms.ts`:103-113 has no field for it, and `shared/room-step.ts`:580-642 makes no change for a held user.
- **40.** `spec002`:64-66 (rules 8 to 10), 117-119 (cases 13 to 15); `app/lib/messageLog.ts`:177-185; `server/rooms/nicknameStore.ts`:141-174; `server/rooms/roomView.ts`:177-178; `ChatScreen`:222 (the draft is the screen's own state, and nothing clears it at a change of room).
- **41.** `spec002`:50-51, 113 (case 12); `shared/room-step.ts`:460-461, 610-612; `server/rooms/roomView.ts`:175-176; `ChatScreen`:133-135; `app/lib/messageLog.ts`:177-185.
- **42.** `spec002`:112-113 (cases 11, 12); `shared/reach.ts`:149-151; `server/rooms/roomView.ts`:115-128; `proto/reach.ts`:21-25; `wording`:28-31, 78-83.
- **43.** `spec002`:43 (step 6c), 117, 123, 124 (cases 13, 19, 20), 141; `shared/room-step.ts`:313-359; `decisions`:44, 46.
- **44.** `spec002`:118 (case 14), 144.
- **45.** `spec002`:43, 119, 121, 122 (cases 15, 17, 18), 165; `shared/room-step.ts`:338-358.
- **46.** `spec002`:124-125 (cases 20, 20a), 145; `shared/room-step.ts`:320-336.
- **47.** `spec002`:146.
- **48.** `spec002`:144.
- **49.** `spec002`:77 (rule 15), 110 (case 9), 129 (case 21); `shared/room-step.ts`:445-461, 521-526.

## E. The room: what a person is told

- **50.** `wording`:23-36, 78-83; `ChatScreen`:138-144; `spec003`:7. **Review** (reworded so that the one sentence is not a requirement): `decisions`:66.
- **51.** `spec003`:9; `proto/rooms.ts`:62-69; `ChatScreen`:141; `brief`:40.
- **52.** `proto/rooms.ts`:50-57 (a member is a key, a name and live or not); `server/rooms/roomView.ts`:79-98; `spec002`:31; `brief`:57.
- **52a.** **review:** `proto/rooms.ts`:62-69 (members in member-key order); `server/rooms/roomStore.ts`:66-69 (a key is numbered at a person's first report); `server/rooms/roomView.ts`:62-65, 90; `app/lib/memberList.ts`:35-45 (shown as sent); `zone-rooms`:20.
- **53.** `spec002`:19, 87, 129 (case 21); `shared/room-step.ts`:195-200, 623-626; `app/lib/memberList.ts`:35-45; `wording`:84-89; `brief`:40; `server/handlers/rooms.returning.test.ts`:48-72.
- **54.** `spec002`:137 (case 26); `app/lib/memberList.ts`:1-10, 35-52; `ChatScreen`:86-91, 145, 149-159, 174-184, 336; `wording`:38-39, 84-97, 113-114; `spec004`:26; `zone-rooms`:34. **Review** (reworded so that today's arrangement is not a requirement): `decisions`:66.
- **55.** `proto/rooms.ts`:62-69; `app/lib/format.ts`:25-28; `wording`:83; `shared/room-step.ts`:482-486; `spec002`:15.
- **56.** `spec003`:7, 26-28; `shared/reach.ts`:34, 127-133, 144-160; `proto/reach.ts`:14-25; `wording`:28-36; `app/lib/format.ts`:18-23.
- **57.** `spec003`:8, 14-16, 18, 29-31; `decisions`:60, 124; `shared/reach.ts`:1-18, 104-118, 144-160; `server/rooms/roomView.ts`:110-128; `zone-rooms`:35-38; `spec001`:142; `brief`:57. "About 120 m" is spec 003's "about that plus one step": 70 m and one 50 m step.
- **58.** `spec003`:18; `zone-rooms`:37, 39; `server/rooms/roomStore.ts`:97-103, 130-135; `decisions`:129. **Review** (about 35 seconds, not 30): `server/rooms/roomView.ts`:115-128; `server/handlers/rooms.ts`:106-116.
- **59.** `spec002`:58 (step 6g); `server/handlers/rooms.ts`:55-96; `server/rooms/nicknameChange.ts`:39-71; `shared/room-step.ts`:580-642; `zone-rooms`:39.

## F. Told to the phone, shown to nobody

For 60 to 63 the "not shown" half is a search: in `apps/mobile`, outside test files, nothing reads a room state's `reason`, `arrived`, `left` or `roomsEndedInto`. `ChatScreen`:132 takes `room`, `you` and `reachM` only; `app/lib/messageLog.ts`:117-123 takes the room id and `you` only.

- **60.** `proto/rooms.ts`:74-89, 103-113; `spec002`:64 (rule 8); `app/hooks/useRoomState.ts`:38-49.
- **61.** `proto/rooms.ts`:97-110; `spec002`:65 (rule 9); `server/rooms/roomView.ts`:179-189; `brief`:41, 72.
- **62.** As 61.
- **63.** `proto/rooms.ts`:97-111; `shared/room-step.ts`:588-601, 622; `spec002`:65, 119 (case 15); `brief`:41.
- **64.** `server/rooms/roomView.ts`:155-169, 175-178 (an `entered` state carries empty lists and zero); `shared/room-step.ts`:614-616; `server/rooms/nicknameChange.ts`:51-55 (a change of name is sent as a plain `members` state).
- **65.** `spec004`:33; `decisions`:167; `server/rooms/roomStore.ts`:18-21, 59-70; `proto/rooms.ts`:44-45; `zone-rooms`:28.
- **66.** `spec002`:60 (rule 7), 66 (rule 10); `proto/rooms.ts`:47-48; `app/lib/messageLog.ts`:177-185.
- **67.** `proto/rooms.ts`:62-66; `proto/messages.ts`:80-81; `app/lib/format.ts`:25-28.
- **68.** `proto/connection.ts`:12-19; `app/lib/socketClient.ts`:289-299; `DebugScreen`:102-109.
- **69.** `proto/rooms.ts`:55; `app/lib/memberList.ts`:37-43; `zone-rooms`:34.
- **70.** `proto/messages.ts`:84; `app/lib/memberList.ts`:54-70; `spec004`:25.

## G. Names

- **71.** `spec004`:7, 21-24; `server/rooms/nicknameStore.ts`:70-98; `server/rooms/nicknameWords.ts`:1-27, 30-124 (93 words, counted), 127-231 (103 words, counted); `proto/rooms.ts`:17-18; `server/config.ts`:63-64; `decisions`:130; `brief`:11.
- **72.** `spec004`:7, 13, 15, 80; `proto/position.ts`:7-8; `server/rooms/nicknameStore.ts`:117-120.
- **73.** `spec004`:8; `server/rooms/nicknameStore.ts`:1-12, 166-172, 203-206; `zone-rooms`:17.
- **74.** `spec004`:9, 21; `server/rooms/nicknameRefusal.ts`:13-33; `server/rooms/nicknameStore.ts`:122-125, 194-210; `proto/nicknames.ts`:16-30 (the reply carries nothing, so no count); `server/config.ts`:63, 89.
- **75.** `spec004`:27; `app/lib/nicknameChoice.ts`:1-19, 79-93, 116-120; `app/hooks/useAnotherNickname.ts`:39-43 (the memory lives with the screen), 57-84.
- **76.** `app/lib/nicknameChoice.ts`:34-41, 100-153; `app/hooks/useAnotherNickname.ts`:57-94; `ChatScreen`:93-117; `wording`:115-128; `server/rooms/nicknameChange.ts`:82-109; `spec004`:27, 35; `zone-rooms`:48. **Review** ((c) and (d) seen only by someone cut off; (e) at once on a drop): as D10, D5 and 86.
- **77.** `spec004`:28; `server/rooms/nicknameChange.ts`:1-12, 39-71; `app/lib/memberList.ts`:54-70, 91-103; `app/hooks/useSeenNicknames.ts`:16-27; `zone-rooms`:19, 79.
- **78.** `spec004`:10, 32; `server/rooms/nicknameStore.ts`:127-140, 157-174.
- **79.** `spec004`:25; `app/lib/memberList.ts`:11-17, 54-70, 85-103; `ChatScreen`:178-184; `zone-rooms`:28.
- **80.** `spec004`:11, 58; `server/rooms/nicknameChange.ts`:46-56.
- **81.** `spec004`:13; `decisions`:59, 65, 130, 161; `brief`:74.

## H. Messages

- **82.** `ChatScreen`:222, 243-248, 293-302; `app/components/AppTextField.tsx`:35-36, 56-64; `app/lib/sendChoice.ts`:25-44.
- **83.** `spec002`:70 (rule 11), 88, 104 (case 6), 147; `server/rooms/messageRefusal.ts`:28-40; `proto/messages.ts`:26-41; `ChatScreen`:298; `app/components/AppTextField.tsx`:40-45; `server/config.ts`:62; `zone-rooms`:25, 44. **Review** (how an emoji counts; today's plain screen marked as such): `shared/code-points.ts`:11-14; `server/rooms/messageRefusal.ts`:32-37; `spec002`:147.
- **84.** `app/lib/sendChoice.ts`:25-49; `ChatScreen`:228-234, 304-309.
- **85.** `ChatScreen`:243-248; `app/hooks/useRoomMessages.ts`:74-90; `app/lib/messageLog.ts`:189-203; `wording`:98.
- **86.** `app/lib/messageLog.ts`:1-25, 46-64, 148-169, 204-222; `app/hooks/useRoomMessages.ts`:95-109; `ChatScreen`:166-206; `wording`:92-101; `server/handlers/rooms.ts`:149-166 (the delivery goes out before the reply); `zone-rooms`:50; `app/lib/socketClient.ts`:44. That a late delivered copy replaces a "may or may not" line: `app/lib/messageLog.ts`:160-168, which removes every line of that token that is not a delivered one. **Review** (told at once on a drop): `lib-client/socket.js`:466-491; `app/lib/socketClient.ts`:150-156.
- **87.** `spec002`:71 (rule 12), 104 (case 6), 120 (case 16); `proto/messages.ts`:52-70; `server/handlers/rooms.ts`:117-132; `server/rooms/messageRefusal.ts`:20-40; `proto/common.ts`:19-31; `wording`:102-112; `app/hooks/useRoomMessages.ts`:91-94. **Review** (which refusals a person can meet): as D10 and D11.
- **88.** `spec002`:147; `ChatScreen`:189-205, 243-248; `app/hooks/useRoomMessages.ts`:95-109 (nothing sends again). **Review** (marked as today's plain screen): `spec002`:147.
- **89.** `spec002`:72 (rule 13), 77; `server/handlers/rooms.ts`:140-166; `proto/messages.ts`:68 (the reply carries nothing); `zone-server`:21. **Review** (the 45 seconds): `lib-engine/server.js`:48-49.
- **90.** `spec002`:72-73; `proto/messages.ts`:75-89; `ChatScreen`:174-187; `wording`:92-97; `app/components/AppText.tsx`:17-18, 30.
- **90a.** **review:** `app/components/AppText.tsx`:22-34 (text wraps and is never cut); `ChatScreen`:185; `proto/messages.ts`:59-70 (any character, up to the bound); `proto/rooms.ts`:26-42 (what a name may not hold); `app/hooks/useRoomMessages.ts`:95-96 (sent as written).
- **91.** `spec002`:66 (rule 10), 103, 105 (cases 5, 7), 152; `app/lib/messageLog.ts`:148-157.
- **92.** `app/lib/messageLog.ts`:158-168, 196-201; `ChatScreen`:274-279 (the lines are shown as held, unsorted); `server/handlers/rooms.ts`:140-142.
- **93.** `spec002`:147; `ChatScreen`:239-241, 286-287.
- **94.** `spec002`:73 (rule 14), 78; `app/lib/messageLog.ts`:33-34, 125-130, 177-185; `app/hooks/useRoomMessages.ts`:39-42; `zone-rooms`:47.
- **95.** `spec002`:73, 158; `ChatScreen`:280-284; `wording`:90-91; `brief`:42.
- **96.** `spec002`:77, 129 (case 21); `server/handlers/rooms.returning.test.ts`:74-85.
- **97.** `spec002`:66, 117-119, 153; `app/lib/messageLog.ts`:177-185; `app/hooks/useRoomMessages.ts`:53-72. **Review** (a message sent around a change): as D10.
- **98.** `ChatScreen`:280-284; `app/lib/sendChoice.ts`:32-38.

## I. What the app never does

- **99.** `spec002`:73, 158; `spec003`:110; `brief`:42, 56, 71.
- **100.** `brief`:9, 56, 83, 100; `spec004`:115.
- **101.** `brief`:19, 55, 80-81; `spec001`:150; `spec002`:160; `platform`:23-26.
- **102.** `brief`:57; `spec002`:31, 151; `decisions`:174; `spec003`:75, 111.
- **103.** `brief`:9, 23.
- **104.** `brief`:97-104; `spec002`:7, 70.
- **105.** `spec004`:13; `decisions`:59; `brief`:74.
- **106.** `spec003`:20; `decisions`:58; `brief`:84.
- **107.** `spec003`:10.
- **108.** `spec002`:161; `decisions`:47.
- **109.** `spec001`:53, 151; `brief`:73; `decisions`:172.
- **110.** `proto/index.ts`:18-24; `proto/position.ts`:22-27; `proto/messages.ts`:59-70; `proto/nicknames.ts`:23-30; `server/handlers/rooms.ts`:103-181; `server/handlers/index.ts`:13 (one feature).
- **110a.** **review:** `server/handlers/rooms.ts`:117-167 (a message is checked for its room and its length, and for nothing else); `server/transport.ts`:390-406 (nothing paces requests).

## J. The developer's tools

- **111.** `DebugScreen`:1-8, 51-63; `ChatScreen`:263-267; `app/hooks/useOpenDebug.ts`:9-14; `spec000`:50; `decisions`:166.
- **112.** `DebugScreen`:64-143; `app/hooks/useWhoami.ts`:45-87; `proto/whoami.ts`:13-26; `server/server.ts`:42-56.
- **113.** `app/hooks/useSavedPositionEditor.ts`:27-62; `app/lib/position.ts`:101-135; `app/lib/addressParams.ts`:43-49; `app/lib/storage.ts`:18-21; `DebugScreen`:144-177; `wording`:171-176. That a save triggers no report: `app/lib/position.ts`:110-130 tells only its subscribers, and the keeper's occasions are `app/lib/positionKeeper.ts`:166-188.
- **113a.** **review:** `app/lib/positionKeeper.ts`:166-174 (only the first read of an opening asks); `app/lib/positionSource.ts`:103-110, 157-164; `app/lib/position.ts`:50-53, 131-135.
- **114.** `app/lib/address.web.ts`:1-11, 43-64; `app/lib/addressParams.ts`:1-9, 52-82; `app/lib/positionSource.ts`:58-69; `app/lib/identity.ts`:37-39; `spec000`:38.
- **115.** `app/components/OverrideBar.tsx`:1-24; `routes/_layout.tsx`:68; `wording`:65-69.
- **116.** `wording`:137-140; `platform`:44.
- **117.** `decisions`:123, 165-166.
- **118.** `spec001`:155-159; the project's `CLAUDE.md`, the stack table's row for `apps/sandbox`.

## Appendix S. Sentences

All in `wording`, by line, unless said.

| Sentences | Lines | Shown by |
|---|---|---|
| S1 to S3 | 42-44 | `routes/_layout.tsx`:60, 82, 87 |
| S4 | 71 | `ChatScreen`:251 |
| S5 to S10 | 46-55 | `app/hooks/useConnection.ts`:29-48 |
| S11 to S14 | 57-63 | `DebugScreen`:70-77 |
| S15 to S20 | 132-142 | `ChatScreen`:55-75 |
| S21, S22 | 65-69 | `app/components/OverrideBar.tsx`:21 |
| S23, S24 | 73-75 | `ChatScreen`:235-238 |
| S25 | 76-77 | `ChatScreen`:134 |
| S26 to S28 | 23-36, 78-83 | `ChatScreen`:138-144 |
| S29 to S31 | 38-39, 84-89 | `ChatScreen`:155-157 |
| S32 | 113-114 | `ChatScreen`:87-91 |
| S33 | 115 | `ChatScreen`:101-106 |
| S34 to S40 | 116-128 | `ChatScreen`:107-114 |
| S41 | 90-91 | `ChatScreen`:280-284 |
| S42, S43 | 92-97 | `ChatScreen`:178-184 |
| S44 to S46 | 98-101 | `ChatScreen`:192-200 |
| S47 to S53 | 102-112 | `ChatScreen`:201-203 |
| S54, S55 | 129-130 | `ChatScreen`:294, 305 |
| S56 | 72 | `ChatScreen`:263-267 |
| S57 | 144 | `DebugScreen`:61 |
| S58 | 177 | `DebugScreen`:62 |
| S59 | 145-148 | `DebugScreen`:64, 69, 112, 119 |
| S60 | 149-151 | `DebugScreen`:65-67 |
| S61 | 152-155 | `DebugScreen`:70-97 |
| S62 | 160 | `DebugScreen`:98-101 |
| S63, S64 | 159, 180-181 | `DebugScreen`:102-109 |
| S65 to S68 | 156-158, 178-179 | `DebugScreen`:33-44, 110 |
| S69 | 161-162 | `DebugScreen`:113-117 |
| S70 | 208-210 | `DebugScreen`:116 |
| S71 | 211-212 | `DebugScreen`:82-86 |
| S72 to S75 | 163, 182-185 | `DebugScreen`:120-123 |
| S76 to S78 | 164, 186-196 | `DebugScreen`:124-127 |
| S79 to S81 | 165, 197-203 | `DebugScreen`:128-135 |
| S82, S83 | 166, 204-205 | `DebugScreen`:136-143 |
| S84 | 167-168 | `DebugScreen`:144-157 |
| S85, S86 | 169-170 | `DebugScreen`:167-177 |
| S87 to S89 | 171-176 | `DebugScreen`:158-166 |
| S90 | 206 | `DebugScreen`:28 |

Not from the wording module:

- **S91.** `server/rooms/nicknameStore.ts`:70-98; `server/rooms/nicknameWords.ts`; `ChatScreen`:8-10; `spec004`:15.
- **S92.** `ChatScreen`:185, 191.
- **S93.** `routes/_layout.tsx`:83-85 (`error.message`).
- **S94.** `app/lib/position.ts`:54-57; `apps/mobile/app.json`:1-14; `platform`:9 (the app runs inside Expo Go).
- **S95.** `app/lib/position.ts`:58-61.
- **S96.** `apps/mobile/app.json`:3.
- **S97.** `app/lib/format.ts`:25-28.
- **S98.** `app/lib/format.ts`:15-23.
- **S99.** `app/lib/format.ts`:7-13.
- **S100.** `DebugScreen`:65-117.
- **S101.** **review:** `lib-router/views/Unmatched.js`:84, 93, 159, 195; `lib-router/getRoutesCore.js`:578-594.

Rows the review changed in "When it shows": S2 (`wording`:43), S4 (`wording`:71), S42 and S43 (`wording`:92-97), as entries 50 and 54, so that today's wording is not read as a requirement; S17, S40 and S46, as entries 86 and 24a; S18, as entries 9 and 113a.

The marks "P", "D" and "P\*" are this inventory's own reading of each sentence. No document assigns them.

## Appendix T. Settings

- **T1.** `proto/position.ts`:16; `spec002`:84.
- **T2.** `server/config.ts`:61, 183-187, 239-251; `spec002`:85.
- **T3.** `shared/room-step.ts`:54; `server/config.ts`:204; `spec002`:86.
- **T4.** `shared/room-step.ts`:53; `server/config.ts`:203, 299-304; `spec002`:87.
- **T5.** `shared/room-step.ts`:52; `server/config.ts`:199; `spec001`:48.
- **T6 to T9.** `shared/groups.ts`:41-46; `server/config.ts`:205-226; `spec001`:49-52, 77.
- **T10.** `server/config.ts`:62, 188-192, 252-261; `spec002`:88. **Review** (the unit): as 83.
- **T11.** `proto/messages.ts`:26-41; `ChatScreen`:298. **Review** (the writing place counts in other units): `app/components/AppTextField.tsx`:40-45; `zone-rooms`:25.
- **T12.** `server/config.ts`:63, 89, 193-197, 262-274; `spec004`:21.
- **T13.** `server/config.ts`:64, 95, 198, 275-284; `spec004`:22.
- **T14.** `proto/rooms.ts`:17-18.
- **T15.** `shared/reach.ts`:34; `server/config.ts`:200; `spec003`:26.
- **T16.** `shared/reach.ts`:37; `server/config.ts`:201; `spec003`:27; `decisions`:124.
- **T17.** `proto/reach.ts`:14-19; `server/config.ts`:202, 285-289; `spec003`:28.
- **T18.** `app/lib/socketClient.ts`:43-44.
- **T19.** `app/lib/socketClient.ts`:46-47.
- **T20.** `app/lib/positionSource.ts`:16-17. **Review** (every read, not only the first): `app/lib/positionSource.ts`:103-114.
- **T21.** `app/lib/messageLog.ts`:33-34.
- **T22.** `server/rooms/nicknameWords.ts`:30-124, 127-231.
- **T23.** **review:** `app/lib/position.ts`:64-70; `lib-location/Location.types.d.ts`:14-17 ("Accurate to within one hundred meters"). The name LOCATION_ACCURACY is the inventory's; the code names no constant.
- **T24.** **review:** `lib-client/manager.js`:63-66; `app/lib/socketClient.ts`:122-123 (the app sets none of them). The name RECONNECT_DELAY is the inventory's.
- **T25.** **review:** `lib-engine/server.js`:48-49; `lib-engine-client/socket.js`:427-432 (the phone gives up after the two times together); `server/transport.ts`:222-226 (the server sets neither). The name PING is the inventory's.

Three limits in the code are left out of appendix T as not felt by a person: the largest frame a connection may send (`server/transport.ts`:52), the debug screen's own wait (`app/hooks/useWhoami.ts`:30), and the lengths of the random identity and token (`app/lib/userId.ts`:13, `app/lib/random.ts`:19).

## N. Shown nowhere

- **N1 to N10.** The sources of entries 60, 61, 62, 63, 65, 66, 67, 68, 69 and 70, in that order.
- **N11.** `app/lib/positionKeeper.ts`:131-133; `ChatScreen`:67-68; `proto/common.ts`:27-31.
- **N12.** `server/transport.ts`:228-237; `proto/connection.ts`:42-43; `app/lib/socketClient.ts`:278-286.
- **N13.** `shared/room-step.ts`:85-98 (holds are in the step's state); `proto/rooms.ts`:103-113 (no field carries one).
- **N14.** `server/config.ts`:62; no field or event in `proto/` carries it; `app/lib/sendChoice.ts`:39-43 compares with the transport bound only.
- **N15.** `server/rooms/nicknameStore.ts`:122-125; `proto/nicknames.ts`:28.
- **N16.** `server/handlers/rooms.ts`:149-166 (the counts are logged; the reply is empty).
- **N17.** `server/rooms/roomStore.ts`:59-65; `proto/rooms.ts`:50-57. **Review** (when a member arrived is recorded nowhere): `shared/room-step.ts`:70-77; `server/rooms/roomStore.ts`:40-48.
- **N18.** `spec001`:95-97, 157; nothing in `proto/` carries them.
- **N19.** `shared/room-step.ts`:407-409; nothing in `proto/` carries them.
- **N20.** `server/config.ts`:59-68. The app imports three constants of the protocol and no setting: `app/hooks/usePositionKeeper.ts`:11, `wording`:18, `app/lib/sendChoice.ts`:10.
- **N21.** `proto/whoami.ts`:13-26; `DebugScreen`:110; `spec002`:161.
- **N22, N23.** **review:** `proto/messages.ts`:46-50, 76-89; `app/lib/messageLog.ts`:152-157; `zone-rooms`:31.

## D. Doubts

- **D1.** `decisions`:17, 46; `spec002`:141; `brief`:23.
- **D2.** `spec003`:18; `decisions`:129. **Review** (settled, reading one): `server/rooms/roomStore.ts`:97-103, 130-135; `server/rooms/roomView.ts`:115-128; `server/handlers/rooms.ts`:106-116.
- **D3.** `brief`:23, 39; `spec002`:142. **Review** (settled, both): `shared/room-step.ts`:438-443 (placed at once from no room), 445-466 (the hold), 468-491 (a new room), 521-526 (timed out, no hold); `server/handlers/rooms.ts`:71-80 (told at once).
- **D4.** `decisions`:21; `brief`:19; `spec001`:34; `spec002`:29; `shared/eligibility.ts`:36-66. **Review** (settled, reading two): `shared/eligibility.ts`:58; `app/lib/positionKeeper.ts`:117-119.
- **D5.** `zone-rooms`:63; `spec004`:27; `app/lib/sendChoice.ts`:25-44; `app/lib/nicknameChoice.ts`:79-93; `app/lib/socketClient.ts`:60-63. **Review** (settled, reading two): `app/lib/sendChoice.ts`:32-38; `app/lib/nicknameChoice.ts`:86-92; `lib-client/socket.js`:270-282 (held while not connected), 297-307 (dropped unsent when the wait ends), 466-491 (failed at once on a drop); `app/lib/socketClient.ts`:314-318.
- **D6.** `spec002`:78, 131; `app/lib/socketClient.ts`:264-288; `server/transport.ts`:268-272, 280-288; `server/handlers/rooms.returning.test.ts`:128-130. **Review** (settled; the test's line corrected): that test shows the close of a connection replaced by a newer one, which the app has already been told as "open somewhere else" (`server/transport.ts`:268-272; `app/lib/socketClient.ts`:300-303), so it is no evidence for "closed by the server". Traced instead:
  - the server has no orderly shutdown (`server/main.ts`:46-52), and only tests close it (`server/testing/testServer.ts`:105, `server/testing/roomScene.ts`:422, `server/testing/harness.test.ts`:43);
  - an orderly close sends no disconnect packet (`lib-server/index.js`:510-517);
  - a disconnect packet is sent only through `lib-server/socket.js`:588-598 and `lib-server/client.js`:121-127, which the server calls at `server/transport.ts`:241-243 and 268-272;
  - the handshake's refusal is `server/transport.ts`:228-237;
  - the app stops only on a disconnect packet or a refused handshake (`lib-client/socket.js`:180-182, 519-527, 638-642), and otherwise tries again for ever (`lib-client/manager.js`:63-66);
  - the app checks its identity against the same pattern before using it (`app/lib/userId.ts`:24-32; `app/lib/addressParams.ts`:57-64);
  - a drop the phone has not noticed is noticed after the two ping times (`lib-engine-client/socket.js`:427-432).
- **D7.** `brief`:19, 55; `spec002`:19; `zone-rooms`:81; `zone-mobile`:13; `platform`:26. **Review** (settled in part): `app/hooks/useAppReturnedToFront.ts`:21-33 (the app's only handling of the background); `lib-engine-client/socket.js`:511-523 and `lib-client/socket.js`:270-282 (a stale connection is noticed as something is sent).
- **D8.** `apps/mobile/app.json`:1-14; `app/lib/position.ts`:50-57; `zone-rooms`:81; `decisions`:74.
- **D9.** `platform`:44.
- **D10.** `spec002`:120 (case 16); `app/lib/messageLog.ts`:133-146, 177-185, 210-216; `app/hooks/useRoomMessages.ts`:62-64, 95-109; `app/lib/nicknameChoice.ts`:129-146; `wording`:103-104, 117-118; `server/handlers/rooms.ts`:8-10 (a calculation's room states go out before any message that follows). The reading: a pushed room state empties the log before the refusal's reply is applied, and `replacePending` then finds no pending line. **Review** (settled, three cases):
  - cases 1 and 2: `server/handlers/rooms.ts`:8-13, 55-96, 118-132; `app/lib/replyOrder.ts`:4-7; the draft cleared at send, `ChatScreen`:243-248; a line never added when the room has already moved on, `app/lib/messageLog.ts`:189-192;
  - case 3: `server/handlers/rooms.ts`:72-74 (no push to someone not connected); `lib-client/socket.js`:609-618 (what was held goes out before the app is told it is connected);
  - names: `app/lib/nicknameChoice.ts`:129-146.
- **D11.** `spec002`:70; `server/rooms/messageRefusal.ts`:32-35; `app/lib/sendChoice.ts`:39-42; `proto/rooms.ts`:34-42; `ChatScreen`:243-248, 304-309. **Review** (settled): the same lines, and `app/hooks/useRoomMessages.ts`:81-88, 95-96 (nothing trims).
- **D12.** `zone-mobile`:21; `zone-rooms`:46; `app/lib/positionKeeper.ts`:166-174. **Review** (settled in part): `app/lib/positionKeeper.ts`:186-188 (a return never asks); `app/hooks/usePositionKeeper.ts`:34-75 (one start per mount).
- **D13.** `brief`:41, 72; `proto/rooms.ts`:92-102; `server/rooms/roomView.ts`:155-191; `shared/room-step.ts`:580-642. **Review** (settled, reading two): the same lines.
- **D14.** `spec004`:8, 13, 52; `server/rooms/nicknameStore.ts`:194-210. **Review** (settled, reading two): the same lines.
- **D15.** `spec002`:73; `wording`:90-91; `app/lib/messageLog.ts`:33-34, 103-108; `app/hooks/useRoomMessages.ts`:39-42. **Review** (settled, reading two; its last line corrected): `app/lib/messageLog.ts`:125-130, 177-185; `ChatScreen`:280-284 (the sentence shows only while the list is empty).
- **D16.** `brief`:63-66; `decisions`:158; `spec002`:157; `spec001`:142-143.
- **D17.** `spec002`:165; `decisions`:156; `shared/room-step.ts`:347-354.
- **D18.** `wording`:71; `apps/mobile/app.json`:3; the project's `CLAUDE.md`, first paragraph; `decisions`:85, 155.
- **D19.** `spec003`:10, 41, 49. **Review** (settled, reading two): `server/rooms/roomView.ts`:177-178; `app/hooks/useRoomState.ts`:38-41.

## U. Suspected, not confirmed

Added by the review. Each is a suspicion; what would confirm it is in the inventory.

- **U1.** As T23; `shared/groups.ts`:41-46.
- **U2.** `apps/mobile/app.json`:5 (the app's scheme); as 2b. Not traced on a phone.
- **U3.** `apps/mobile/app.json`:3. Not traced.
- **U4.** As 9.
- **U5.** As D10, case 3.
- **U6.** `app/hooks/useAppReturnedToFront.ts`:1-34; `app/hooks/usePositionKeeper.ts`:45-51.
