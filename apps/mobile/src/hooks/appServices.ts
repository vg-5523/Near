/**
 * The instances the root layout builds once and hands down to every screen:
 * the settings, the user's identity, the position store and the socket client.
 *
 * A screen or hook reaches them with `useAppServices`, never by importing a
 * module-level instance.
 */

import { createContext, useContext } from "react";
import type { AddressParams } from "../lib/addressParams";
import type { AppConfig } from "../lib/config";
import type { Identity } from "../lib/identity";
// DIAG(web-keyboard)
import type { KeyboardTrace } from "../lib/keyboardTrace";
import type { PositionStore } from "../lib/position";
// DIAG(web-session)
import type { SessionTrace } from "../lib/sessionTrace";
import type { SocketClient } from "../lib/socketClient";

/** What the root layout hands down. */
export interface AppServices {
  readonly config: AppConfig;
  readonly identity: Identity;
  readonly addressParams: AddressParams;
  readonly positions: PositionStore;
  /** The connection to the server. `null` when the app does not know where its server is. */
  readonly client: SocketClient | null;
  /** DIAG(web-keyboard): what the browser reported while the keyboard opened, for the debug screen. */
  readonly keyboardTrace: KeyboardTrace;
  /** DIAG(web-session): this page's loads, connects and each page's conversation events, for the debug screen. */
  readonly sessionTrace: SessionTrace;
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
