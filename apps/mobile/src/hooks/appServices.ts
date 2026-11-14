/**
 * The instances the root layout builds once and hands down to every screen:
 * the settings, the user's identity and nickname, the position store and the
 * socket client.
 *
 * A screen or hook reaches them with `useAppServices`, never by importing a
 * module-level instance.
 */

import { createContext, useContext } from "react";
import type { AddressParams } from "../lib/addressParams";
import type { AppConfig } from "../lib/config";
import type { Identity } from "../lib/identity";
import type { PositionStore } from "../lib/position";
import type { SocketClient } from "../lib/socketClient";

/** What the root layout hands down. */
export interface AppServices {
  readonly config: AppConfig;
  readonly identity: Identity;
  /** The nickname every report carries. */
  readonly nickname: string;
  readonly addressParams: AddressParams;
  readonly positions: PositionStore;
  /** The connection to the server. `null` when the app does not know where its server is. */
  readonly client: SocketClient | null;
}

/** Carries the app's services from the root layout down. */
export const AppServicesContext = createContext<AppServices | null>(null);

/** A screen rendered outside the root layout, which provides the services. */
export class MissingServicesError extends Error {
  override name = "MissingServicesError";
}

/**
 * The app's services.
 *
 * @throws MissingServicesError when called outside the root layout's provider.
 */
export function useAppServices(): AppServices {
  const services = useContext(AppServicesContext);
  if (services === null) {
    throw new MissingServicesError(
      "useAppServices was called outside the root layout, which provides the app's services.",
    );
  }
  return services;
}
