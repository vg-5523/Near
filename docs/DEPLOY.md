# Putting Near on the internet

How the app is hosted so testers open one link in their phone's browser, on any network, with no Expo Go and no shared Wi-Fi. Written by a builder on 2026-11-15. The host, Railway, is the owner's choice of 2026-11-15; the shape below (one service for the page and the socket) is the lead's brief of the same day.

**It has run on Railway once** (the lead, 2026-11-15, 10:26 to 10:28, from a clean export of this branch). What that run showed is under "The first deploy" at the foot of this page. Elsewhere, what was seen is marked "seen", and unless it says Railway it was seen on this Windows machine. What is read from Railway's and Railpack's documentation or source is marked "read", with the day it was read.

## The shape

One Railway service, `blip`, running one Node process: the server in `apps/server`. It answers socket.io at `/socket.io/`, `/whoami`, and every other GET with the app's web export (`apps/server/src/webFiles.ts`), so the page and its socket share one address. A path the export has no file for is answered with the page, so a link or a refresh at `/plain` or `/debug` loads the app.

**Rooms live in memory.** A restart, a crash or a new deploy empties every room and every conversation. Phones reconnect by themselves and are placed again at their next report, within about 30 seconds, but nobody gets their messages back. Run **one instance only**: two would each hold half the people, and a person in one could never meet a person in the other. `railway.json` sets one replica; do not scale the service.

## Who holds what (the lead, 2026-11-23, at the handoff)

- **The link is live:** https://blip-production-c5c6d3cc.up.railway.app, running the code of `29e9b41` since the fifth deploy, 2026-11-15 at 13:33 EST. It still answered on 2026-11-23.
- **The Railway project is the first owner's:** project `blip`, environment `production`, service `blip`, on their account and their card, under a hard spending limit they set. The service has one variable of its own, `PORT=8080`, and its public domain points at that port. Everything else comes from `apps/server/hosted.env`.
- **Nobody holds a deploy token.** The lead deployed with a project token that can deploy and nothing else, kept only in a private store on the first owner's machine; it was gone by 2026-11-23. To deploy, someone who can open the project makes a new one (the project's Settings, Tokens, for the `production` environment) and gives it to the command as `RAILWAY_TOKEN`, never in a file of the repository.
- **Whoever continues needs one of two things:** an invitation to that project from the first owner, which keeps the address; or a project of their own, made as "The values it needs" says, which gets a new address. The address is written into the page at build time, so a new project needs nothing changed in the code.
- **The command line used was Railway's CLI 5.2.0,** taken from its GitHub release because the npm package's install step did not fetch it on that machine. Reports say 5.3.0 refuses project tokens; nobody here checked.

## What a public link exposes

As the app and the server are today; the choices are the owner's (the lead's list, 2026-11-15).

- **Anyone who can reach the server can stand anywhere.** The server takes any position any client sends. The hosted page has the made-up position of `?lat=&lng=` and the Debug screen's position fields, and taking them out of the page would not close this, since a script can send the same. Such a person is put in a room with anyone within reach of the point they chose, sees the members' names and everything said from then on, and reads the room's rough size in steps of 50 m.
- **Ids are free.** A user id is whatever a client says it is, so whoever knows or guesses someone's id becomes that member and knocks the other's tab off (`apps/server/src/transport.ts`, a newer connection replaces the older). The hosted server caps connections, new ids, how often a position is stored and requests for the page's files, per address and in all (under "Limits" below); nothing caps how many polls are opened. Those caps stop a script on one address or a few, not a flood from thousands. A usage limit on the host bounds the cost: the first owner set a hard one on 2026-11-15, and its amount is not recorded.
- **CORS is `*`.** With the page and the socket on one origin it is not needed, and it lets any site's page use the server.
- **The server has no gate, and the link is open.** The lead's rule was that the link stays inside the team until the server can refuse a stranger. The owner set it aside for the hackathon's judging (2026-11-15: "We'll just keep it open. No invite code."; `docs/DECISIONS.md`), and strangers did find it. Whoever continues decides again before sharing it further: a code checked by the server at the handshake was the lead's recommendation, and nothing of it is built.

## The files

| File | What it holds |
|---|---|
| `railway.json` | The build command, the start command, the health check, one replica, always on, restart on failure |
| `package.json` (root) | `build:hosted` and `start:hosted`; `build` and `start`, which run those two and which Railpack falls back on; `engines.node`, which picks Node 24 on the host |
| `apps/server/hosted.env` | `SERVER_HOST=0.0.0.0` and `WEB_DIR=apps/mobile/dist`, handed to Node's `--env-file` by `start:hosted` |
| `scripts/hosted-build.ts` | Runs the web export with the server's public address written into it |
| `.railwayignore` | What `railway up` leaves out besides `.gitignore`'s list: the team's notes, the dev tools, the tests |

## Deploying

Deploy from **a clean export of the commit that is meant to be live, without `docs/`, `.claude/`, `.agents/`, `CLAUDE.md`, `GEMINI.md` and `README.md`**: they hold teammates' names and the first owner's machine's paths, and `docs/plans/` alone is 60 MB the host has no use for. `.railwayignore` is the second guard: it leaves out those and everything else the build and the start do not read, and keeps every workspace's `package.json`, which the install needs (read, 2026-11-15, docs.railway.com/cli/up: `railway up` respects `.gitignore` and `.railwayignore`, and leaves out `.git` and `node_modules`).

One way, from the repository's root, into an empty folder outside it:

```
git archive main | tar -x -C <empty folder>
```

Then delete those six in that folder, and deploy from it, with a project token in `RAILWAY_TOKEN` (then no `railway link` is needed) or after `railway link`. A clean export carries no uncommitted edit, no `node_modules`, no `.env` and no old `dist`. All five deploys of 2026-11-15 were made this way, with `railway up --service blip --ci`.

```
railway up --service blip            # build and deploy this folder; streams the build log
railway logs --service blip --build  # the build's log
railway logs --service blip          # the server's log: look for the "listening" line
railway down --service blip          # remove the latest deployment: the link stops answering
```

(Read, 2026-11-15, docs.railway.com/cli.)

## What the host does, in order

1. **Upload:** the folder, less what `.gitignore` and `.railwayignore` name. `apps/server/hosted.env` is named by neither and goes up.
2. **Node.** Railpack, Railway's builder, takes Node's version from `engines.node` in the root `package.json`, here `24` (read, 2026-11-15, railpack.com/languages/node and `core/providers/node/node.go`). The server and the tools are TypeScript that Node 24 runs directly by stripping types, so nothing is compiled.
3. **Railpack's install.** For npm it runs `npm install` on its own, not `npm ci`; only a service variable, `RAILPACK_NODE_NPM_INSTALL`, changes that (read, 2026-11-15, Railpack's `package_manager.go`). It sets `NODE_ENV=production` and `NPM_CONFIG_PRODUCTION=false` while it does, and npm takes the second to mean "keep the dev dependencies" (read in npm 11.12.1's `@npmcli/config`, `buildOmitList`).
4. **The build,** one of two ways:
   - **With `railway.json` read:** `npm ci --include=dev && npm run build:hosted`. `npm ci` puts `node_modules` back exactly as the lockfile has it. It must stand in the command itself: Railpack drops its cache folder inside `node_modules` from a build step only when it sees `npm ci` there, and otherwise the removal fails with `EBUSY` (read, 2026-11-15, railpack.com/languages/node, "Cache & Removing node_modules"). `--include=dev` keeps the tools npm would leave out under `NODE_ENV=production`.
   - **Without it:** Railpack runs the root `build` script after its own install, which runs `build:hosted`.

   Either way, `build:hosted` exports the app for the web into `apps/mobile/dist`, the gate's own export, with `EXPO_PUBLIC_SERVER_URL` set to `https://` and `RAILWAY_PUBLIC_DOMAIN`, which Railway sets for every build. So the page talks to the service that serves it, and its socket goes over `wss://`. An `EXPO_PUBLIC_SERVER_URL` already set wins; with neither, the build stops and says why.
5. **Start:** `npm run start:hosted` from `railway.json`, or the root `start` script, which runs it, when the file is not read. Both are `node --env-file=apps/server/hosted.env apps/server/src/main.ts`, with no shell syntax. The file binds every interface and names the export; a variable already set on the service wins over a line in it, so Railway's `PORT` stands.
6. **Health check:** `GET /whoami` must answer 200 within 60 seconds of the start. It answers from memory; without git in the container its git fields are `null`. Without `railway.json` no health check is set unless the dashboard sets one.
7. **Restarts:** on a crash, up to 10 times; without `railway.json`, whatever the dashboard says.

**Whether Railway reads `railway.json` at all is not confirmed.** It was reported, from search summaries of Railway's documentation and not from its pages, that config as code is deprecated and that services in new projects may not use it. The root `build` and `start` scripts are there so the deploy works either way.

**If the first build fails with `EBUSY`, or in `npm ci`,** try the plain fallback scripts: remove the `build` section from `railway.json` in the export, keeping `deploy`, so that Railpack runs its own install and then `npm run build`.

## The values it needs

- **`PORT=8080`** on the service, with the public domain pointed at port 8080 (on the first owner's project the lead set both with the deploy token on 2026-11-15, before the first deploy; on a new project, set both before its first build). The server takes `PORT` because `SERVER_PORT` is absent there; the dev tools always set `SERVER_PORT`, so a dev slot never reads `PORT`.
- **A public domain before the first build.** The page's server address is written into it at build time from `RAILWAY_PUBLIC_DOMAIN`. If the domain changes, build again.
- **`VOICE_NOTES` is left unset,** and then the server takes no voice memos and the app shows no Record key. `VOICE_NOTES=on` on the service switches them on. Before that, the control that silences one person has to exist (`docs/DECISIONS.md`, "Open"), and the machine needs 100 MB of memory to spare for the audio, the most the server holds at once.
- **`SHOUTS` is left unset,** and then the server takes no shouts and the app shows no megaphone. `SHOUTS=on` on the service switches them on (`docs/specs/012-shout.md`). Whether to is open in `docs/DECISIONS.md`.
- **`LIGHT_UP` is left unset,** and then no room can be asked to light up and the app shows no key for it. `LIGHT_UP=on` on the service switches it on (`docs/specs/018-light-up.md`). Whether to is open in `docs/DECISIONS.md`.
- **Nothing else.** No secret, no account value. `SERVER_HOST`, `WEB_DIR` and the limits come from `apps/server/hosted.env`.

## Limits

What keeps one client, or a few, from knocking the server over. Built by a builder on 2026-11-15 from the lead's brief of that day, which answered the owner's concern of the same day ("I guarantee some nerd is gonna try to ddos"). The numbers are the lead's starting values (2026-11-15), open to tuning. The code is in `apps/server/src/limits/`.

**Each limit is a variable, and one unset or `off` limits nothing.** The dev slots, the tests and the team's phones on a LAN set none, so they behave as before. The hosted values are lines in `apps/server/hosted.env`. To change one on Railway without a new build, set the same name as a service variable: a variable on the service wins over the file's line. To switch one off there, set it to `off`, since a variable left unset on the service leaves the file's line in force; `CLIENT_ADDRESS_HEADER=off` reads the socket's own address. **Never set that alone on Railway:** behind the edge the socket's own address is the edge's, so every client would share one address's limits and one script could keep everyone at "busy". When the header cannot be trusted, set the four per-address limits to `off` as well (`MAX_SOCKETS_PER_ADDRESS`, `MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE`, `MAX_IDS_PER_ADDRESS` and `MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE`) and keep the whole-server ones (the lead's, 2026-11-15, from the re-check). A change takes effect at the next start. The numbers in `hosted.env` are the lead's (2026-11-15); `MAX_IDS_PER_ADDRESS` was raised from 60 to 400 the same day, by the lead, after the review.

| Variable | Hosted value | What it caps | What a person sees at it |
|---|---|---|---|
| `MAX_SOCKETS` | 800 | Sockets open on the whole server | A new tab or phone shows "Near is busy right now. It will keep trying." Those already in are untouched. |
| `MAX_SOCKETS_PER_ADDRESS` | 80 | Sockets open from one address | The same sentence, for a newcomer on that address |
| `MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE` | 120 | Sockets one address may open in a minute; only admitted ones count | The same sentence, until the minute that began with the address's first counted socket ends |
| `MAX_IDS_PER_ADDRESS` | 400 | Different user ids present from one address. An id is present for 30 minutes (`ACTIVE_WINDOW`) after its last report, whether or not its socket is still open, so a browser that came and went holds a place for half an hour. | The same sentence for an id not present, for up to 30 minutes, until enough of the address's ids have gone 30 minutes without a report; an id already present gets in |
| `MAX_IDS` | 3000 | Different user ids present on the whole server, each for 30 minutes after its last report, as above | The same, for any newcomer on any address, until enough ids have gone 30 minutes without a report |
| `MIN_REPORT_INTERVAL_MS` | 3000 | How often one socket's position report is stored; a socket's first report always is | Nothing is said: a report sooner than that is answered like a stored one, with the room state of the last calculation, and is not stored. So a made-up position changed within 3 seconds of a stored report is ignored until the next report, up to 30 seconds later. The app reports every 30 seconds. |
| `MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE` | 600 | Requests for the page's files from one address in a minute; every request counts. About 65 fresh loads of the page. | The page does not load: the browser shows a bare "Too many requests" page, answered `429` with `Retry-After` in seconds. `/whoami` and the socket are not counted. |
| `CLIENT_ADDRESS_HEADER` | `x-real-ip` | Which header names the client; unset, the socket's own address is read | (none) |

- **What a refused app does.** A socket refused by any limit but the report's is told one code, `SERVER_BUSY` (`packages/shared/src/protocol/connection.ts`), which names no limit and no number. The app's connection state is `busy`, it shows the sentence above, and it asks again by itself: after 1 second, then 2, 4 and at most 5, each moved by up to half either way at random, as socket.io's own reconnection waits. It is let in as soon as a place is free. A try that then fails for another reason, such as a server that cannot be reached, shows the usual "Connecting…" and then "No connection" lines. A tab still running a page from before this change treats `SERVER_BUSY` as a refusal for good, says "The server closed the connection. Reload the app to connect again.", and stops trying until it is reloaded.
- **Ids are refused at the handshake only.** A socket whose id is not present is refused while its address, or the server, is full of ids; every report of a socket once admitted is stored. So the ids present can pass a limit by the sockets admitted before it filled, at most by the sockets open.
- **A member who reconnects at a full address** is refused until the server notices that their old socket has gone, up to 45 seconds, since the check runs before the new socket replaces the old one.
- **A socket whose transport closed before its handshake was checked is not counted**, as one long-polling request carrying the connect and the close does.
- **Connections that never ask for a socket.** A script can open socket.io's lower connection and never join. Those are counted too, and refused without a code once an address holds twice its socket limit of them, or the server twice its own. The margin lets the refusal that tells the app why come first.
- **Windows are fixed, not sliding.** A minute begins at an address's first counted request, so a client can make up to twice a per-minute limit across the edge of two minutes, never more.
- **The limiter's own memory is bounded.** Open counts last as long as what they count; the per-minute windows keep at most 20,000 addresses, pushing out the oldest; present ids are at most `MAX_IDS` plus the sockets open. Nothing is kept for an unset limit but the counts of open connections and sockets.
- **Member keys pile up for the life of the server.** The server keeps a member key for every id that has ever had a report stored, and never forgets one (`apps/server/src/rooms/roomStore.ts`). The id limits bound how fast new ids arrive, not how many are kept: at the hosted values, at most about 3,000 new ids every 30 minutes reach the room store, and a restart empties it.

**What they do not stop.** A flood from thousands of addresses: each stays under its own limits, and only the caps on the whole server hold, which then keep newcomers out while the flood lasts. Traffic that never reaches Node: Railway's edge has its own limits (10,000 connections, about 11,000 requests a second per domain) and protects below the HTTP layer only (read, 2026-11-15, docs.railway.com/networking/public-networking/specs-and-limits, "Rate limits" and "DDoS protection"). One person using many ids from many addresses. A socket message's size (16 KB) and the send limit (spec 007) were in place before and are unchanged.

**A room behind one address.** Judges and a venue's Wi-Fi often share one public address. 80 sockets, 400 ids and 120 new sockets a minute leave room for a crowded room of real people. One fresh load of the page asks for about 9 files (seen on this machine, 2026-11-15, from the hosted shape with the hosted limits: the page, five scripts, the icon and the font, asked twice), so 600 a minute is about 65 fresh loads a minute from one address.

**Seen on this machine** (2026-11-15, by the builder): a server started by hand with `MAX_SOCKETS_PER_ADDRESS=3` and four browser tabs, each with its own `?user=`: the fourth showed "Blip is busy right now. It will keep trying.", the log showed `client refused` with `addressSockets` and one tag and no address, and once the first tab closed the fourth got in by itself and was put in the room. Then the hosted start, with `hosted.env`'s values, served the page, and its socket opened. Again after the review's fixes, the same day: the same tabs did the same with `MAX_SOCKETS=off` and `MAX_IDS_PER_ADDRESS=off` set, which the start line showed as no limit; with `CLIENT_ADDRESS_HEADER=x-real-ip`, `/whoami` from this machine answered one tag twice, the one the refusal was logged with, and another with a forged `X-Real-IP`; and the hosted start with `CLIENT_ADDRESS_HEADER=off` and `MAX_SOCKETS=off` in its environment ran with those two off and the rest of `hosted.env`, answered `/whoami` with no tag, and served the page. Not seen on Railway. If a venue's crowd is turned away, raise the per-address values first.

### The client's address

Behind Railway the socket's own address is Railway's edge, so the server reads the client's address from the header `CLIENT_ADDRESS_HEADER` names, and only when it names one.

- **What was read** (2026-11-15): Railway's documentation lists `X-Real-IP` "for identifying client's remote IP" among the request headers its edge sets, and says nothing of `X-Forwarded-For` (docs.railway.com/networking/public-networking/specs-and-limits, "Technical specifications"). A Railway staff answer on its forum (station.railway.com, "Need authoritative client-IP / proxy trust contract for secure rate limiting", known only through a search summary, since the page did not render as text) says the edge overwrites a caller's `X-Real-IP` and `X-Forwarded-For` on every request, as current behaviour and not a promise; that traffic over Railway's private network skips the edge and its overwrite; and that `X-Real-IP` is not confirmed when a CDN stands in front. Older staff answers there contradict each other about `X-Forwarded-For`, so it is never read.
- **A forged header.** Off Railway, with the variable unset, a client's `X-Real-IP` is never read: one client cannot pose as many, nor name another's address. On Railway the edge is said to overwrite it; what was seen there is in the last point of this list. A header that is missing, sent twice or not one address falls back to the socket's own address, so an odd header chooses no key: at most it puts the client in the edge's own key, which no real client shares. An IPv6 address is counted by its first 64 bits, the block one home or phone is given, so walking one's own block does not make one client many.
- **If something sits in front of Railway** (Cloudflare, another proxy), `X-Real-IP` may name that proxy, and every client would share one address. Set the four per-address limits to `off` on the service then (`MAX_SOCKETS_PER_ADDRESS`, `MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE`, `MAX_IDS_PER_ADDRESS` and `MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE`), with or without `CLIENT_ADDRESS_HEADER=off`; the whole-server limits still hold.
- **Half seen on Railway** (the lead, 2026-11-15, straight after the fifth deploy). From one machine, `/whoami` gave the same `addressTag` with no header, with a forged `X-Real-IP`, and with a forged `X-Forwarded-For` beside it. That fits the edge overwriting a forged header, and it would also fit every client sharing one key. The request from a second network, described below, was never made, so which of the two it is is not known. While `CLIENT_ADDRESS_HEADER` is set, `/whoami` also answers `addressTag`, the caller's own tag, the one its refusals would be logged with, and nothing else of the address (`DIAG(client-address)`, `docs/diagnostics.md`). To check after a deploy, from one machine: `curl https://<domain>/whoami`, then `curl -H "X-Real-IP: 203.0.113.9" https://<domain>/whoami`. The same tag twice: the edge overwrote the forged header, and it can be trusted. Two different tags: a caller chooses its own address, so set the four per-address limits to `off` on the service (`MAX_SOCKETS_PER_ADDRESS`, `MAX_NEW_SOCKETS_PER_ADDRESS_PER_MINUTE`, `MAX_IDS_PER_ADDRESS` and `MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE`), which leaves the whole-server limits. Use `curl -4` for both requests: a machine with both kinds of address may reach the edge over IPv4 for one and IPv6 for the other, and show two tags though the edge overwrote the header. Then the same from another network, such as a phone off Wi-Fi: a third tag means two addresses are two keys; the same tag as the first machine's means every client shares one key (the edge's or a proxy's), so set it `off` too. Seen on this machine against its own server only, where no edge stands in front, so a forged header gave another tag, as it should.

### Addresses and the log

The server reads a client's address only to count it (the owner's concern and the lead's rule, 2026-11-15). An address is held in memory by the limits and nowhere else: never in a log line, never in any message to a client, never in `/whoami`. A refusal is logged as `client refused` with the limit's name, how many that limit has refused since the start, and `addressTag`: a short hash of the address salted with a value drawn at each start, so a tag tells two clients apart within one run, names nobody, and changes at a restart. Each refusal is logged at `debug`, and at `warn` only a limit's first refusal, each power of ten and each thousand, so a flood does not flood the log. A test holds that no log line, no client message and `/whoami` holds the addresses its clients connected from (`apps/server/src/limits/limits.harness.test.ts`).

## After a deploy, a check

From any network:

1. `https://<domain>/whoami` answers JSON.
2. `https://<domain>/` loads the app, and its Debug screen (long press at the page's top-left, or `/debug`) shows the server address `https://<domain>`, from `EXPO_PUBLIC_SERVER_URL`, and "Connected to the server".
3. Two people land in one room and exchange a message: two phones next to each other, or two different browsers, opened at `https://<domain>/` with **no `?user=`**. Each browser makes its own id and keeps it. A made-up position, `?lat=48.8584&lng=2.2945` in one and `?lat=48.85842&lng=2.29453` in the other, puts them 3 m apart without asking for location.
4. For two tabs of one browser, which share an id, give each a long random id of its own, such as a fresh UUID (`node -e "console.log(crypto.randomUUID())"`), as `?user=<that id>`. **Never share a link that holds `?user=`:** whoever opens it becomes that member and knocks the other tab off.

## What a tester gets

The web build, in their phone's browser, over HTTPS: the browser gives a real position to a secure page, which it does not over a plain local address (`docs/PLATFORM.md`). Each browser asks once for location. Maps, secure storage and anything that needs Expo Go are not in the web build. The keyboard and the browser's own position on a phone are not seen yet (`docs/zones/mobile.md`).

## Running the hosted shape on this machine

Seen on 2026-11-15, in a worktree on slot 4, with that slot's dev services stopped first, and again from a clean export of the branch with `.railwayignore`'s list taken out, the fallback scripts too:

```
EXPO_PUBLIC_SERVER_URL=http://localhost:3104 sh -c 'npm ci --include=dev && npm run build:hosted'
PORT=3104 SERVER_HOST=127.0.0.1 npm run start:hosted
```

`SERVER_HOST=127.0.0.1` keeps the server off the network here (`docs/PARALLEL.md`). Use your own slot's server port, and stop the server by the process id its `listening` line prints. On this machine's own server, short `?user=` ids in two tabs are fine; on the hosted one they are not (above). The page loaded from the server at `http://localhost:3104/`, two tabs with made-up positions were put in one room and exchanged messages both ways, `/plain` and `/debug` loaded on a refresh, and the socket upgraded to a websocket at the same address.

## The first deploy

Seen on Railway on 2026-11-15, by the lead, with `railway up --service blip --ci` (CLI 5.2.0, a deploy-only project token) from a `git archive` export without `docs/`, `.claude/` and `CLAUDE.md`:

- **`railway.json` was not read.** The builder (Railpack 0.43.0) ran `npm install`, then `npm run build`, and the service started with `npm run start`: the root `build` and `start` scripts. So the file's build command, health check, restart policy and replica count are not in force; the service has Railway's defaults. Treat the file as a record of intent until Railway is seen to read it.
- Node was 24.22.2, picked from `engines.node`.
- The build took about two minutes and the export was written with `https://<the service's domain>` in it, from `RAILWAY_PUBLIC_DOMAIN`.
- The server's log said `listening port=8080 host="0.0.0.0" webDir="/app/apps/mobile/dist"`.
- From outside: `/whoami` answered 200 with null git fields; `/` and `/plain` answered the page; a missing `.js` and an encoded path out of the folder answered 404; a path with no file and no known type, such as `/.env`, answered the page.
- In a real browser, two people with made-up positions and long random ids were put in one room, and a typed message was delivered.
- The project token could set the service's `PORT` variable and make its public domain (`railway variables --set`, `railway domain --port 8080`). It could not create the service.
- Not seen: a phone's browser, a real position, a redeploy.
