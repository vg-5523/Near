# Near

A chat that puts you in a room with the people physically around you. Nobody picks a room, types a name or adds a friend: open it near other people and you are talking with them. The app is called Near. Its package identifiers remain `proximity-chat` and `@proximity`.

- **Carrying on from someone else? Start with [`docs/HANDOFF.md`](docs/HANDOFF.md).** It says what exists, what is live, what is built but not landed, and what nobody has checked.
- **An agent working here reads [`CLAUDE.md`](CLAUDE.md) first.**

## What is in here

| Folder | What it is |
|---|---|
| `packages/shared` | The wire protocol, distance, and the calculation that says which rooms exist |
| `apps/server` | A small Node server on socket.io: who is where, the rooms, the chat. Everything in memory |
| `apps/mobile` | The Expo (React Native) app. Runs inside Expo Go on a phone, and as a web build |
| `apps/sandbox` | A browser page of draggable dots running the same room calculation |
| `scripts` | The gate, the dev tools, and the tools that land a branch |
| `docs` | Decisions, specs, the rules of each part of the code, and the plans (`docs/plans/`) |

## Running it

Needs Node 24.16 or later on the 24 line. It has only been run on Windows 11.

```
npm run setup        # install, make .env, claim this checkout's ports
npm run check        # the gate: types, lint, format, tests, both bundles
npm run dev:start    # the server and the app for this checkout
```

`docs/PHONES.md` says how a phone reaches a dev machine. `docs/DEPLOY.md` says how the web build is hosted.
