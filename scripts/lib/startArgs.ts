/**
 * What `npm run dev:start` was asked: the services named, whether to serve
 * phones and at what address, and which emulator to open the app on.
 *
 * npm reads an option written before `--` as one of its own settings, sets it
 * as `npm_config_<name>`, and hands the script only what is left. A run that
 * shows npm took one of these options is refused, since what was meant is not
 * known.
 *
 * Owns: the option names and their rules.
 */

import { ToolError } from "./git.ts";

/** What a start was asked for. */
export interface StartArgs {
  /** The services named; empty means those that start by default. */
  readonly names: readonly string[];
  /** Whether to serve the services to the network, for phones. */
  readonly phone: boolean;
  /** The address given with `--address`, or null to choose by the rule. */
  readonly address: string | null;
  /** The serial of the emulator to open the app on, or null. */
  readonly emulator: string | null;
  /** An Expo Go APK to install on the emulator if it has none, or null. */
  readonly expoGoApk: string | null;
  /**
   * Whether phone mode may take Expo online with this machine's Expo account,
   * which an iPhone's Expo Go needs and which contacts Expo's servers.
   */
  readonly withExpoAccount: boolean;
}

/** The options that take a value, by the key they set. */
const VALUED = {
  "--address": "address",
  "--emulator": "emulator",
  "--expo-go-apk": "expoGoApk",
} as const;

type ValuedKey = (typeof VALUED)[keyof typeof VALUED];

const NPM_SETTINGS = [
  "phone",
  "address",
  "emulator",
  "expo_go_apk",
  "online_with_expo_account",
];

const USAGE =
  "Usage: npm run dev:start -- [--phone [--online-with-expo-account]] [--address <ip>] [--emulator <serial> [--expo-go-apk <file>]] [<service>...]";

function isValued(arg: string): arg is keyof typeof VALUED {
  return Object.hasOwn(VALUED, arg);
}

/**
 * Reads the arguments the script was given, and the environment npm set.
 *
 * `--address` implies `--phone`.
 *
 * @throws ToolError when npm took one of the options, an option is unknown or
 *   given twice, or one that needs a value has none.
 */
export function parseStartArgs(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>>,
): StartArgs {
  const taken = NPM_SETTINGS.filter(
    (name) => env[`npm_config_${name}`] !== undefined,
  );
  if (taken.length > 0) {
    throw new ToolError(
      `npm read --${taken.map((n) => n.replaceAll("_", "-")).join(", --")} as its own setting, so it is not known what was meant. Nothing was started. Write the options after --. ${USAGE}`,
    );
  }
  const names: string[] = [];
  const values: Partial<Record<ValuedKey, string>> = {};
  let phone = false;
  let withExpoAccount = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? "";
    if (arg === "--phone") {
      phone = true;
    } else if (arg === "--online-with-expo-account") {
      withExpoAccount = true;
    } else if (isValued(arg)) {
      const key = VALUED[arg];
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) {
        throw new ToolError(`${arg} needs a value. ${USAGE}`);
      }
      if (values[key] !== undefined) {
        throw new ToolError(`${arg} is given twice. ${USAGE}`);
      }
      values[key] = value;
      i += 1;
    } else if (arg.startsWith("-")) {
      throw new ToolError(`There is no option ${arg}. ${USAGE}`);
    } else {
      names.push(arg);
    }
  }
  if (values.expoGoApk !== undefined && values.emulator === undefined) {
    throw new ToolError(`--expo-go-apk needs --emulator <serial>. ${USAGE}`);
  }
  const isPhone = phone || values.address !== undefined;
  if (withExpoAccount && !isPhone) {
    throw new ToolError(
      `--online-with-expo-account needs --phone: it is for an iPhone's Expo Go. ${USAGE}`,
    );
  }
  return {
    names,
    phone: isPhone,
    address: values.address ?? null,
    emulator: values.emulator ?? null,
    expoGoApk: values.expoGoApk ?? null,
    withExpoAccount,
  };
}
