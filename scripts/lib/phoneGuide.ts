/**
 * What a person does next once this checkout's services are served to phones:
 * the addresses to open, a QR code, how to tell the phone reached this
 * checkout, and what this machine's own check does not prove.
 *
 * The QR code is drawn with `toqr`, the encoder Expo's own command line draws
 * its code with, loaded from where `@expo/cli` finds it, in the same half-block
 * characters. When it cannot be loaded the guide says so and goes on without
 * one: the scripts otherwise use Node's built-ins only.
 *
 * Owns: the wording of the guide.
 */

import { createRequire } from "node:module";
import { join } from "node:path";
import { adapterLabel, type Reach } from "./reach.ts";
import type { SlotEnv } from "./slots.ts";

type Encoder = (content: string) => Uint8Array;

/** `toqr`'s encoder, or null when it cannot be loaded. */
function loadEncoder(appFolder: string): Encoder | null {
  try {
    const fromApp = createRequire(join(appFolder, "package.json"));
    const fromCli = createRequire(fromApp.resolve("@expo/cli/package.json"));
    const loaded: unknown = fromCli("toqr");
    if (
      typeof loaded === "object" &&
      loaded !== null &&
      "toQR" in loaded &&
      typeof loaded.toQR === "function"
    ) {
      const toQR = loaded.toQR as (content: string) => unknown;
      return (content) => {
        const modules = toQR(content);
        if (!(modules instanceof Uint8Array)) {
          throw new TypeError("toqr gave no modules");
        }
        return modules;
      };
    }
    return null;
  } catch {
    // No @expo/cli or no toqr where it looks: the guide goes on without a code.
    return null;
  }
}

/**
 * A QR code as lines of text, two rows of modules to a line, light modules
 * drawn as blocks, with a quiet border of one module: Expo's own layout.
 */
export function drawQr(modules: Uint8Array): string[] {
  const extent = Math.floor(Math.sqrt(modules.length));
  const at = (row: number, col: number) =>
    row < extent ? (modules[row * extent + col] ?? 0) : 0;
  const lines = ["▄".repeat(extent + 2)];
  for (let row = 0; row < extent; row += 2) {
    let line = "█";
    for (let col = 0; col < extent; col += 1) {
      const pair = (at(row, col) << 1) | at(row + 1, col);
      line += ["█", "▀", "▄", " "][pair] ?? " ";
    }
    lines.push(`${line}█`);
  }
  if (extent % 2 === 0) {
    lines.push("▀".repeat(extent + 2));
  }
  return lines;
}

/** The QR code for `content`, or null when the encoder cannot be loaded or fails. */
export function qrLines(content: string, appFolder: string): string[] | null {
  const encode = loadEncoder(appFolder);
  if (encode === null) {
    return null;
  }
  try {
    return drawQr(encode(content));
  } catch {
    // An encoder that fails gives no code; the address is printed either way.
    return null;
  }
}

/** What the guide is written from. */
export interface GuideInput {
  readonly reach: Extract<Reach, { kind: "network" }>;
  readonly slot: SlotEnv;
  /** The worktree, as `/whoami` names it. */
  readonly worktree: string;
  readonly branch: string;
  /** The QR code's lines, or null when there is none. */
  readonly qr: readonly string[] | null;
  /** Where the guide is written, for a person who did not run the command. */
  readonly logPath: string;
  /** The Expo account the app's manifest names, or null when it names none. */
  readonly expoAccount: string | null;
}

/** The address Expo Go opens. */
export function expoGoUrl(address: string, slot: SlotEnv): string {
  return `exp://${address}:${String(slot.APP_PORT)}`;
}

/** What an iPhone in Expo Go should expect, by the account the app names. */
function iPhoneLines(account: string | null, app: string): string[] {
  return account === null
    ? [
        "No Expo account is signed in on this machine (the app's manifest names none), so an iPhone in Expo Go will be refused. The owner signs in, in this checkout's apps/mobile folder: npx expo login",
        `Until then, open ${app} in Safari on an iPhone: the web build, with a made-up position on its Debug screen.`,
      ]
    : [
        `Expo is online, with the Expo account ${account} signed in on this machine: every iPhone's Expo Go must be signed in to ${account}, or it shows an error and nothing appears here.`,
      ];
}

/** The guide, as lines to print and to write to the log. */
export function phoneGuide(input: GuideInput): string[] {
  const { reach, slot } = input;
  const app = `http://${reach.address}:${String(slot.APP_PORT)}`;
  const server = `http://${reach.address}:${String(slot.SERVER_PORT)}`;
  return [
    "",
    `Phone mode: served at ${reach.address}, the address of ${adapterLabel(reach.adapter, reach.adapterDescription)} (${reach.why}).`,
    "",
    `  In Expo Go:        ${expoGoUrl(reach.address, slot)}`,
    `  In a phone's browser: ${app}`,
    `  This checkout's server: ${server}/whoami`,
    "",
    ...(input.qr === null
      ? [
          "  (No QR code: the encoder Expo uses could not be loaded. Type the Expo Go address instead.)",
        ]
      : [
          "  Scan with the iPhone's camera, or with Expo Go's own scanner on Android:",
          ...input.qr.map((line) => `  ${line}`),
        ]),
    "",
    `These lines and the code are also in ${input.logPath}, for a person who did not run the command.`,
    "",
    "What was checked: the app and the server answered at that address from this machine, each proven to be this checkout's, and the app's manifest announces that address.",
    "That does not prove a phone can reach them. The phone must be on the same network, and a firewall, or a network that keeps devices apart (guest or campus Wi-Fi), can still stand in the way.",
    "",
    ...iPhoneLines(input.expoAccount, app),
    "",
    'Windows may show a "Windows Security" window the first time a program listens on the network, on the desktop of the person signed in to this machine, asking whether to allow Node.js; allowing it needs an administrator. Nobody has seen it here. Nothing here changes the firewall.',
    "",
    `In the app, the Debug button on the chat screen opens a screen that should show worktree ${input.worktree}, slot ${String(slot.SLOT)}, branch ${input.branch === "" ? "(detached)" : input.branch}, the server ${server}, and "Connected to the server". Anything else is another checkout's.`,
    "docs/PHONES.md has what the phone needs and what each failure looks like.",
    "Stop with: npm run dev:stop",
    "",
  ];
}
