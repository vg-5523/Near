// Records the demo stage at 1920x1080 through Chrome's own screencast, then encodes it with Playwright's ffmpeg.
import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync, writeFileSync } from "node:fs";

const ROOT = "C:/Users/leofo/AppData/Local/Temp/claude/b6a85f85068b9fdc/d91aa7aa-884e-4aa2-90ef-2695d071f584/scratchpad/hdrec";
const CHROME = "C:/Users/leofo/AppData/Local/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-win64/chrome-headless-shell.exe";
const FFMPEG = "C:/Users/leofo/AppData/Local/ms-playwright/ffmpeg-1013/ffmpeg-win64.exe";
const URL = "http://localhost:8100/demo-stage-lineage-hd.html";
const [lat, lng, out] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const FPS = 20;

mkdirSync(ROOT + "/profile", { recursive: true });
const chrome = spawn(CHROME, [
  "--remote-debugging-pipe", "--no-first-run", "--hide-scrollbars", "--mute-audio",
  "--window-size=1920,1080", "--user-data-dir=" + ROOT + "/profile", "about:blank",
], { stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"] });
writeFileSync(ROOT + "/chrome.pid", String(chrome.pid));
console.log("chrome pid", chrome.pid);
chrome.stderr.on("data", () => {});

const toChrome = chrome.stdio[3];
const fromChrome = chrome.stdio[4];
let nextId = 1;
const waiting = new Map();
const listeners = [];
let buffer = "";
fromChrome.on("data", (chunk) => {
  buffer += chunk.toString("utf8");
  let end;
  while ((end = buffer.indexOf("\0")) >= 0) {
    const message = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (message.id && waiting.has(message.id)) {
      const { resolve, reject } = waiting.get(message.id);
      waiting.delete(message.id);
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result);
    } else {
      for (const listen of listeners) listen(message);
    }
  }
});
function send(method, params = {}, sessionId) {
  const id = nextId++;
  const message = { id, method, params };
  if (sessionId) message.sessionId = sessionId;
  toChrome.write(JSON.stringify(message) + "\0");
  return new Promise((resolve, reject) => waiting.set(id, { resolve, reject }));
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false }, sessionId);
await send("Page.enable", {}, sessionId);
await send("Page.navigate", { url: URL }, sessionId);
await pause(4000);

const frames = createWriteStream(ROOT + "/frames.mjpeg");
let latest = null;
let written = 0;
listeners.push((message) => {
  if (message.method === "Page.screencastFrame" && message.sessionId === sessionId) {
    latest = Buffer.from(message.params.data, "base64");
    send("Page.screencastFrameAck", { sessionId: message.params.sessionId }, sessionId).catch(() => {});
  }
});
await send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 }, sessionId);
await pause(800);
const started = Date.now();
const ticker = setInterval(() => {
  const due = Math.floor(((Date.now() - started) * FPS) / 1000);
  while (latest && written < due) { frames.write(latest); written++; }
}, 1000 / FPS / 2);

const tag = "v" + Date.now().toString(36);
const result = await send("Runtime.evaluate", {
  expression: `stage.run(${lat}, ${lng}, ${JSON.stringify(tag)}).then(() => JSON.stringify(stage.log))`,
  awaitPromise: true, returnByValue: true,
}, sessionId);
console.log("run done, log:", result.result && result.result.value);
await pause(1500);
clearInterval(ticker);
await send("Page.stopScreencast", {}, sessionId).catch(() => {});
await new Promise((r) => frames.end(r));
console.log("frames", written, "seconds", (written / FPS).toFixed(1));
await send("Browser.close").catch(() => {});
await pause(1000);
try { chrome.kill(); } catch {}

const encoder = spawn(FFMPEG, [
  "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", ROOT + "/frames.mjpeg",
  "-c:v", "libvpx-vp9", "-b:v", "6M", "-deadline", "realtime", "-cpu-used", "6", "-row-mt", "1", "-pix_fmt", "yuv420p", out,
], { stdio: ["ignore", "inherit", "inherit"] });
writeFileSync(ROOT + "/ffmpeg.pid", String(encoder.pid));
const code = await new Promise((r) => encoder.on("exit", r));
console.log("ffmpeg exit", code);
