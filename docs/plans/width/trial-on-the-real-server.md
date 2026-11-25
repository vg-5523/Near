# The room width limit on the real server: what was seen

2026-11-15, by the builder of branch `t3/limit-room-width` at commit `c042894`, in its own worktree (slot 4: server 3104, app 8104), the web build in a headless Chromaphore browser, each person a tab whose made-up position came from the page address. `/whoami` answered with that worktree, branch and commit, clean, and a start time after the last change to the server. Times are the server log's, UTC. Places are metres due east of a made-up origin at 48.8566, 2.3522.

## 1 and 2: the starting limit (1 km, margin 100 m), the hold shortened to 15 s

Started as `ROOM_HOLD_MS=15000 LOG_LEVEL=debug npm run dev:start`.

- Ada at 0, Ben at 10, Cy at 880 m: one room of three at 09:21:44.358 (`1a`, `1b`).
- Cy reloaded at 1,005 m just after 09:22:04. The calculation at 09:22:09.405 started Cy's hold: still a member (`1c`). At 09:22:24.429, 15 s later, 3 changes: Cy `left`, Ada and Ben `members` with one left (`1d`, `1e`).
- Cy, now with no room, reloaded at 905 m from Ada (895 m from Ben): every calculation from 09:23:09 to 09:23:59 changed nothing, and Cy's screen said no room (`2a`, `2b`). Reloaded at 880 m: taken at 09:24:04.596, 3 changes (`2c`).

## 3: the open-apps rule on a street, at limit 120 m and margin 15 m

Restarted as `ROOM_HOLD_MS=15000 ROOM_WIDTH_LIMIT_M=120 ROOM_WIDTH_MARGIN_M=15 LOG_LEVEL=debug npm run dev:start`, so that the street fits in eight tabs.

- Ada at 0, Pip at 2, Pat at 4, Qia at 30, Quin at 60, Quill at 90, Eli at 95, Eve at 98: one room of eight at 09:25:07 (`3a`).
- Pip, Pat, Qia, Quin and Quill closed their tabs; their apps showed as away by 09:26:07.
- Eli and Eve reloaded at 126 and 129 m together, both reports before the calculation at 09:27:02.355, which started the holds. Open apps: Ada at the west end, Eli and Eve at the east: the east holds two of three.
- At 09:27:17.384, 15 s later, 8 changes and 2 rooms: Ada, Pip and Pat, who had not moved, in a new room under new names (`3b`); Eli and Eve keep the room, with Qia, Quin and Quill between, its start unchanged (`3c`).

Not run on an Android phone, an iPhone or an emulator.
