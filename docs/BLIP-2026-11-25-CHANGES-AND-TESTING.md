# Blip changes and testing guide

**Date:** November 25, 2026  
**Repository:** [vg-5523/Near](https://github.com/vg-5523/Near)

This update brings the four requested features into the app, keeps its name of that time, Near, and assigns the Expo project manifest to the Expo account `vg_55`. All new integration commits are authored and committed as Vrishin Gera using the GitHub-linked address `140307194+vg-5523@users.noreply.github.com`.

## What changed

1. **Read older messages.** Scrolling up no longer pulls the conversation back to the newest message. When new messages arrive below, a count lets you return to the latest messages. The browser keeps the conversation in that tab across reloads.
2. **Room-change cards.** Cards and quieter transcript rows explain when you join, move, merge into a room, take another nickname, or end up alone. A room-ended page explains when you no longer have a room.
3. **Ask before requesting location.** A first screen explains Blip and waits for Continue before asking the device or browser for location. On the web, a refused permission can be requested again. On a phone, Open settings takes you to the app's system permission page when the platform supports it.
4. **Retry an unsent message.** A message that was not delivered, or was refused for a reason a retry can fix, gets a Try again action. A carried message from a room you left instead says Send to this room. A retry is only sent after a tap, only once per original line, and goes to the room named on the page.

The Expo config retained the app name of that time, Near, and sets `owner` to `vg_55`, so Expo Go can use the account that previously appeared in the QR error. The code in this repository is updated; Leo's existing Railway site is a separate deployment and is not changed by this repository update.

## Try the features in the gallery

1. Install Node.js 24 and run `npm run setup` from the repository root.
2. Start the app and its local server with `npm run dev:start -- --phone`. Follow the printed QR instructions. Expo Go and the development machine must be signed in to the Expo account `vg_55` and be on the same Wi-Fi network. The tool prints the QR code and local web address.
3. Open Blip and use the Debug screen's Gallery button. The gallery uses sample states, so you can inspect the UI without other people nearby.
4. Select these scenes:
   - **Reading older:** `reading-older` and `long-conversation-older`. Scroll up, then check that new messages below do not move the list and that the new-message key returns to the bottom.
   - **Room changes:** `people-changed`, `merged-in`, `moved`, and `left-alone`. Check the card, quiet rows, and ended-room page for each sample.
   - **Location:** `before-location` and `permission-refused`. Continue from the first screen to make a real permission choice. The gallery preview itself does not ask the operating system for permission.
   - **Retry:** send a message, then briefly disconnect from the network before delivery finishes. After Blip reports it as not delivered, reconnect and tap Try again. To see Send to this room, use two devices and change rooms while an unsent line is being carried; the action should name the room currently open.

## Try web location permissions

From the same computer, run `npm run dev:start` and open the local address it prints. `localhost` is treated as a secure context by browsers, which allows location permission testing. A phone opening a plain `http://` local-network address may still have location blocked by the browser. For phone browser testing, use an HTTPS deployment.

The existing `https://blip-production-c5c6d3cc.up.railway.app/` URL points to Leo's deployment. It does not become this build just because this repository changes. A new Blip HTTPS deployment must be configured or the Railway project must be connected to this repository before the public site can show these changes.

## Run the project checks

From the repository root:

```sh
npm run check
```

This runs type checks, lint and formatting checks, the automated tests, and web and sandbox production bundles.

## GitHub identity

New commits use the GitHub-linked `vg-5523` noreply address. Git records the author and committer on each commit; GitHub associates those commits with the account when the address is linked to it. The push itself uses the GitHub credentials configured on the machine. GitHub may take some time to refresh the profile contribution graph after a push.
