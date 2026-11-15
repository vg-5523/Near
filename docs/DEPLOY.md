# Putting Blip on the internet

How the app is hosted so testers open one link in their phone's browser, on any network, with no Expo Go and no shared Wi-Fi. Written by a builder on 2026-11-15. The host, Railway, is the owner's choice of 2026-11-15; the shape below (one service for the page and the socket) is the lead's brief of the same day.

**Nothing on this page has run on Railway.** What was seen is marked "seen", and it was seen on this Windows machine. What is read from Railway's and Railpack's documentation or source is marked "read", with the day it was read.

## The shape

One Railway service, `blip`, running one Node process: the server in `apps/server`. It answers socket.io at `/socket.io/`, `/whoami`, and every other GET with the app's web export (`apps/server/src/webFiles.ts`), so the page and its socket share one address. A path the export has no file for is answered with the page, so a link or a refresh at `/plain` or `/debug` loads the app.

**Rooms live in memory.** A restart, a crash or a new deploy empties every room and every conversation. Phones reconnect by themselves and are placed again at their next report, within about 30 seconds, but nobody gets their messages back. Run **one instance only**: two would each hold half the people, and a person in one could never meet a person in the other. `railway.json` sets one replica; do not scale the service.

## The files

| File | What it holds |
|---|---|
| `railway.json` | The build command, the start command, the health check, one replica, always on, restart on failure |
| `package.json` (root) | `build:hosted`, `start:hosted`, and `engines.node`, which picks Node 24 on the host |
| `apps/server/hosted.env` | `SERVER_HOST=0.0.0.0` and `WEB_DIR=apps/mobile/dist`, handed to Node's `--env-file` by `start:hosted` |
| `scripts/hosted-build.ts` | Runs the web export with the server's public address written into it |

## What the host does, in order

1. **Upload.** `railway up` sends the working tree, less what `.gitignore` names: `node_modules`, `dist` (so an old local export never ships), `.env` and `.dev`. `apps/server/hosted.env` is not ignored and goes up.
2. **Node.** Railpack, Railway's builder, takes Node's version from `engines.node` in the root `package.json`, here `24` (read, 2026-11-15, railpack.com/languages/node and `core/providers/node/node.go`). The server and the tools are TypeScript that Node 24 runs directly by stripping types, so nothing is compiled.
3. **Railpack's install.** For npm it runs `npm install` on its own, not `npm ci`; only a service variable, `RAILPACK_NODE_NPM_INSTALL`, changes that (read, 2026-11-15, Railpack's `package_manager.go`). It sets `NODE_ENV=production` while it does.
4. **The build command:** `npm ci --include=dev && npm run build:hosted`.
   - `npm ci` puts `node_modules` back exactly as the lockfile has it. It must stand in the command itself: Railpack drops its cache folder inside `node_modules` from a build step only when it sees `npm ci` there, and otherwise the removal fails with `EBUSY` (read, 2026-11-15, railpack.com/languages/node, "Cache & Removing node_modules"). `--include=dev` keeps the tools npm would leave out under `NODE_ENV=production`.
   - `npm run build:hosted` exports the app for the web into `apps/mobile/dist`, the gate's own export, with `EXPO_PUBLIC_SERVER_URL` set to `https://` and `RAILWAY_PUBLIC_DOMAIN`, which Railway sets for every build. So the page talks to the service that serves it, and its socket goes over `wss://`. An `EXPO_PUBLIC_SERVER_URL` already set wins; with neither, the build stops and says why.
5. **Start:** `npm run start:hosted`, which is `node --env-file=apps/server/hosted.env apps/server/src/main.ts`. The command uses no shell syntax. The file binds every interface and names the export; a variable already set on the service wins over a line in it, so Railway's `PORT` stands.
6. **Health check:** `GET /whoami` must answer 200 within 60 seconds of the start. It answers from memory; without git in the container its git fields are `null`.
7. **Restarts:** on a crash, up to 10 times.

## The values it needs

- **`PORT=8080`** on the service, with the public domain pointed at port 8080 (the owner sets both before the first deploy). The server takes `PORT` because `SERVER_PORT` is absent there; the dev tools always set `SERVER_PORT`, so a dev slot never reads `PORT`.
- **A public domain before the first build.** The page's server address is written into it at build time from `RAILWAY_PUBLIC_DOMAIN`. If the domain changes, build again.
- **Nothing else.** No secret, no account value. `SERVER_HOST` and `WEB_DIR` come from `apps/server/hosted.env`.

## Commands

For someone whose Railway CLI is signed in and linked to the project (read, 2026-11-15, docs.railway.com/cli):

```
railway up --service blip            # build and deploy this checkout; streams the build log
railway logs --service blip --build  # the build's log
railway logs --service blip          # the server's log: look for the "listening" line
railway down --service blip          # remove the latest deployment: the link stops answering
```

Deploy from a clean checkout of the branch that is meant to be live: what is uploaded is the working tree, uncommitted edits included.

After a deploy, check, from any network:

1. `https://<domain>/whoami` answers JSON.
2. `https://<domain>/` loads the app, and its Debug screen (long press at the page's top-left, or `/debug`) shows the server address `https://<domain>`, from `EXPO_PUBLIC_SERVER_URL`, and "Connected to the server".
3. Two phones, or two tabs with made-up positions (`/?user=a&lat=48.8584&lng=2.2945` and `/?user=b&lat=48.85842&lng=2.29453`), land in one room and exchange a message.

## What a tester gets

The web build, in their phone's browser, over HTTPS: the browser gives a real position to a secure page, which it does not over a plain local address (`docs/PLATFORM.md`). Each browser asks once for location. Maps, secure storage and anything that needs Expo Go are not in the web build. The keyboard and the browser's own position on a phone are not seen yet (`docs/zones/mobile.md`).

## Running the hosted shape on this machine

Seen on 2026-11-15, in a worktree on slot 4, with that slot's dev services stopped first:

```
EXPO_PUBLIC_SERVER_URL=http://localhost:3104 sh -c 'npm ci --include=dev && npm run build:hosted'
PORT=3104 SERVER_HOST=127.0.0.1 npm run start:hosted
```

`SERVER_HOST=127.0.0.1` keeps the server off the network here (`docs/PARALLEL.md`). Use your own slot's server port, and stop the server by the process id its `listening` line prints. The page loaded from the server at `http://localhost:3104/`, two tabs with made-up positions were put in one room and exchanged messages both ways, `/plain` and `/debug` loaded on a refresh, and the socket upgraded to a websocket at the same address.
