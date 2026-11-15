/**
 * What `npm run dev:start` decides before it starts anything, in this order:
 * whether the services asked for suit the mode, the address phones are served
 * at, and the emulator the app is opened on. A refusal at any step leaves the
 * later ones unasked: no address is chosen for services that cannot be served
 * to phones, and no `adb` command runs before the rest is settled.
 *
 * Phone mode needs the app and the server together, since its guide tells a
 * person that both answered; an emulator needs both too, since the app reaches
 * its server through a reverse rule that must not point at a closed port.
 *
 * Owns: the order of those decisions and the refusal of services that do not
 * suit the mode.
 * Delegates: the address, to `reach.ts`; the emulator, to `emulator.ts`.
 */

import type { DevService } from "../dev-services.ts";
import { servicesToStart } from "./dev.ts";
import type { PreparedEmulator } from "./emulator.ts";
import { ToolError } from "./git.ts";
import {
  chooseNetworkReach,
  MACHINE_REACH,
  type AdapterDescriptions,
  type Interfaces,
  type Reach,
} from "./reach.ts";
import type { StartArgs } from "./startArgs.ts";

/** What the decisions reach the system through, so a test can replace it. */
export interface StartPlanDeps {
  readonly services: readonly DevService[];
  readonly interfaces: () => Interfaces;
  readonly descriptions: () => AdapterDescriptions | null;
  readonly prepareEmulator: (
    serial: string,
    expoGoApk: string | null,
  ) => Promise<PreparedEmulator>;
}

/** What a start will do. */
export interface StartPlan {
  /** The services asked for; empty means those that start by default. */
  readonly names: readonly string[];
  readonly reach: Reach;
  /** The emulator to open the app on, checked, or null. */
  readonly emulator: PreparedEmulator | null;
  readonly expoGoApk: string | null;
}

function listed(names: readonly string[]): string {
  return names.length === 0 ? "none" : names.join(", ");
}

/**
 * Refuses services that do not suit the mode.
 *
 * @throws ToolError when phone mode lacks the app or the server, or an
 *   emulator lacks the app.
 */
function requireServicesForMode(
  args: StartArgs,
  services: readonly DevService[],
): void {
  const starting = servicesToStart(services, args.names).map((s) => s.name);
  const has = (name: string) => starting.includes(name);
  const missing = ["app", "server"]
    .filter((name) => !has(name))
    .map((name) => `the ${name}`)
    .join(" and ");
  if (args.phone && missing !== "") {
    throw new ToolError(
      `Phone mode serves the app and the server together; asked for ${listed(starting)}, without ${missing}. Name both, or no service. Nothing was started.`,
    );
  }
  if (args.emulator !== null && missing !== "") {
    throw new ToolError(
      `--emulator opens the app, which reaches its server through a reverse rule, so it needs the app and the server together; asked for ${listed(starting)}, without ${missing}. Name both, or no service. Nothing was started.`,
    );
  }
}

/**
 * Makes every decision a start needs before anything is started.
 *
 * @throws ToolError at the first refusal, as described above.
 */
export async function planStart(
  args: StartArgs,
  deps: StartPlanDeps,
): Promise<StartPlan> {
  requireServicesForMode(args, deps.services);
  const reach: Reach = args.phone
    ? chooseNetworkReach(args.address, deps.interfaces(), deps.descriptions())
    : MACHINE_REACH;
  const emulator =
    args.emulator === null
      ? null
      : await deps.prepareEmulator(args.emulator, args.expoGoApk);
  return { names: args.names, reach, emulator, expoGoApk: args.expoGoApk };
}
