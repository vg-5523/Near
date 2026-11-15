# The server and the protocol

`apps/server` is a small Node server on socket.io that holds its state in memory. `packages/shared/src/protocol/` is the contract both it and the app compile against. A feature adds one protocol file, one handler file and a line in each index.

## What it covers

Folders: `apps/server`, `packages/shared/src/protocol`.

Not here: the room calculations, which are pure code in `packages/shared`. The app's side of the connection is in `apps/mobile/src/lib/socketClient.ts`.

## Invariants and contracts

- **A reply is sent exactly once, by the wrapper.** A handler returns its reply and never sees the acknowledgement. socket.io's own acknowledgement ignores a second call, so no test can observe a double reply: this holds by construction. Proof: none possible; the harness tests cover each path that replies.
- **A refusal with its own code is decided in the handler, never in the payload's schema.** A payload that fails its schema is answered `INVALID_PAYLOAD` before the handler runs, so a rule written into the schema makes its own code unreachable. Proof: none.
- **Everything the server sends is parsed through its schema first,** replies and events alike, so an undeclared field is stripped. That is what keeps a user id out of a payload built by spreading a record. A payload that fails its schema makes `sendToUser` throw: a loop that sends to many users guards each send, or one failure leaves the rest untold. Proof: the "strips an undeclared field" tests in `apps/server/src/testing/harness.test.ts`.
- **A user id is a secret.** It is never sent to another user and never in a log line or an error's message. A log line names a connection by the server's own connection id. The logger drops a list of field names, but only by name: an id carried as a value under another key, or as an object's key, would print. Never log a payload or a piece of state that holds ids. Proof: the log tests, for the names only.
- **One connection per user id.** A newer connection replaces the older, which is sent `connection:replaced` and closed. No connect or disconnect hook fires for a replacement. Proof: harness tests.
- **A feature is made by a factory, once per server.** Nothing that changes lives at module level, or two servers in one test file would share it. Proof: the test that two servers share no state.
- **The time comes from the clock that is handed in, and a timer from the scheduler.** Nothing reads the time or sets a timer any other way, or a test cannot drive it. A recurring task never overlaps itself. Proof: `apps/server/src/clock.test.ts` and the harness tests.
- **A one-off task is `scheduler.after(delayMs, task)`,** from 0 ms to the longest a Node timer waits; any other delay throws `RangeError`. Its cancel leaves the guarded scheduler's set once the task has started or been cancelled, so a feature that sets one per move does not grow it. Once closing has begun, `after` sets nothing. Proof: `apps/server/src/clock.test.ts`, `apps/server/src/testing/testClock.test.ts` and rooms offer cases 10 and 10a.
- **A feature reaches the rooms only through `start.rooms`,** a getter on its start object that throws `FeatureWiringError` until a feature listed earlier has offered them (`Feature.rooms`, which only the rooms feature sets). A feature listed before the rooms feature that reads it stops the server from being built; a second offer is refused. Nothing spreads a start object before the rooms are offered: spreading it reads the getter. `docs/zones/rooms.md` has what a feature may do with the rooms. Proof: rooms offer case 11.
- **Only the rooms feature imports from `apps/server/src/rooms/` or calls `sendToUser`.** Two lint rules hold it (`docs/CONVENTIONS.md`, section 1): the first checks static imports only, and the second covers every server file but the rooms feature's, the transport, `feature.ts` and `testing/`. Proof: each seen to fail on a planted import or call, and to pass on the exempt files.
- **A hook must settle.** One user's hooks run one after another, so a hook that never finishes stalls that user for good and keeps `close()` from returning. Proof: none; a warning is logged for a slow one.
- **`sendToUser` answering true does not mean delivered.** A phone that has gone is noticed up to 45 seconds late.
- **`DEBUG=socket.io*` prints every user id, position and message.** Do not set it where a log is kept.
- **With `WEB_DIR` set, every GET and HEAD that is not `/whoami` or under `/socket.io` is the web folder's** (`webFiles.ts`): a file, the page for a path with no file type, 404 for a missing file that has one. A new path of the server's own is answered in `server.ts` before the folder is asked, or the folder answers it with the page. socket.io takes `/socket.io/` before the HTTP listener sees it; `/socket.io` with no slash reaches the listener and is kept from the folder there. Without `WEB_DIR` every other request is 404, as the dev slots and the tests have it. Proof: `apps/server/src/webFiles.test.ts`, whose escape cases were seen to fail with the `..` check removed (the unit cases) and with the real-path check removed (the link case).
- **A web file is sent with `pipeline`, never `pipe`:** `pipe` leaves the file open for good when the client goes away mid-file, and a script that opens and drops downloads would run the server out of handles. Proof: the dropped-download test in `apps/server/src/webFiles.test.ts`, seen to fail with `pipe`. A name longer than the file system takes is a missing file (`isMissingFile`), as on Windows it already is.
- **No answer leaves the web folder by two checks, each tested alone:** the decoded path's segments (`segmentsOf`), and the real path, links followed, inside the folder's real path. `path.join` alone would fold `..` back into the folder's parent.
- **The limits on clients live in `apps/server/src/limits/`, and the transport and `server.ts` only ask them** (`ClientGate`). Every limit is a config value that limits nothing when unset, so the tests, the slots and a LAN run as before. A socket is counted from its admission in the handshake check to its `disconnect`, or its transport's `close` when it never connects: socket.io drops a socket whose transport closes before it connects without a `disconnect`. A report is stored only when `context.admitReport()` says so, asked once per report by the rooms feature. `docs/DEPLOY.md`, "Limits", has the numbers and what each refusal looks like. Proof: `apps/server/src/limits/*.test.ts`, each rule seen to fail a test when planted broken.
- **A client's address is read only to count it.** It stays in the limits' memory: never in a log line (a refusal carries `addressTag`, a hash salted at each start), never in a message to a client, never in `/whoami`. The salt comes from `main.ts` through `createServer`, never from the server's `Random`, whose draws the nickname cases lay out by position. Proof: the address test in `apps/server/src/limits/limits.harness.test.ts`, seen to fail with the address logged in place of its tag.
- **The port is `SERVER_PORT`, or the host's `PORT` when `SERVER_PORT` is absent** (`docs/DEPLOY.md`). The dev tools always set `SERVER_PORT`; a hand-started server in a shell that has `PORT` now starts on it instead of refusing.

## What has gone wrong

- One request, `GET //`, stopped the whole server: `new URL` throws on it, inside a listener nothing guards. A path taken from a request is never given to a parser that can throw.
- The test client's transcript recorded a reply after an event that had arrived later, because the reply was noted in a promise continuation. An order that a test asserts is recorded where the message is received.
- A test of hook order passed without the code it tested, because it let the hook finish before the server had seen the disconnect. A test of an order is seen to fail with the order broken.
- The gate failed a few runs in a hundred with a worker dying natively. The cause was Node 24.15.0 itself (`docs/KNOWN-ERRORS.md`), found by running the tests under a debugger. A crash with no text is taken to a debugger, not guessed at.

## Reuse

- `apps/server/src/testing/`: `startTestServer` (with config values and features a test passes), and a scripted client with `request`, `next`, `settled()`, `transcript()`, `discard()`, `closed()` and `disconnect()`.
- `packages/shared/src/protocol/lookup.ts` for a message's definition by its name at run time.
- `apps/server/src/testing/roomProbe.ts`: a feature that follows rooms, keeps what it was told, can send from inside a listener, and answers `probe:ask`. A test-only event cannot be sent, since events are found in the protocol alone, so it marks with `connection:welcome`.

## How to verify

`npm run check`. To assert that nothing arrived, `await client.settled()` first. On a client that was replaced, use `closed()`. For "nothing sent to anyone holds another user's id or a position", read every client's `transcript()`. Only a real run under Node catches a relative import without `.ts`; `apps/server/src/testing/main.test.ts` is that run.
