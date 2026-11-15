/**
 * Builds the app's services once, for the root layout: reads the page address,
 * the identity and the saved position, and opens the socket client.
 *
 * A start that fails is thrown from the root layout's render, so the error
 * boundary shows it, rather than leaving the loading frame on screen for ever.
 *
 * Lifecycle: the client is closed when the root layout unmounts. A build that
 * finishes after unmounting closes its own client.
 */

import { useEffect, useState } from "react";
import { readAddressParams } from "../lib/address";
import { appConfig } from "../lib/config";
import { loadIdentity } from "../lib/identity";
// DIAG(web-keyboard)
import { createKeyboardTrace } from "../lib/keyboardTrace";
import { log as rootLog } from "../lib/log";
import { DEVICE_PERMISSION } from "../lib/devicePermission";
// DIAG(web-session)
import { browserNavigationType } from "../lib/navigationType";
import { loadPositionStore } from "../lib/position";
// DIAG(web-session)
import {
  browserSessionStore,
  createSessionTrace,
  tracedSocketFactory,
} from "../lib/sessionTrace";
import { createSocketClient, socketIoFactory } from "../lib/socketClient";
import type { AppServices } from "./appServices";

const log = rootLog.child({ module: "wiring" });

/** The app's start: building, built, or failed with its error. */
export type Wiring =
  | { readonly kind: "building" }
  | { readonly kind: "built"; readonly services: AppServices }
  | { readonly kind: "failed"; readonly error: Error };

async function build(): Promise<AppServices> {
  // DIAG(web-session)
  const sessionTrace = createSessionTrace({
    now: () => Date.now(),
    store: browserSessionStore(),
    navigationType: browserNavigationType(),
  });
  const addressParams = readAddressParams();
  const [identity, positions] = await Promise.all([
    loadIdentity(addressParams.userId),
    loadPositionStore(
      addressParams,
      appConfig.maxPositionErrorM,
      DEVICE_PERMISSION,
    ),
  ]);
  const server = appConfig.server;
  const client = server.isConfigured
    ? createSocketClient({
        url: server.url,
        userId: identity.userId,
        now: () => Date.now(),
        // DIAG(web-session)
        makeSocket: tracedSocketFactory(socketIoFactory, sessionTrace),
      })
    : null;
  return {
    config: appConfig,
    identity,
    addressParams,
    positions,
    client,
    // DIAG(web-keyboard)
    keyboardTrace: createKeyboardTrace(),
    // DIAG(web-session)
    sessionTrace,
  };
}

/** The app's start, as it stands. */
export function useAppWiring(): Wiring {
  const [wiring, setWiring] = useState<Wiring>({ kind: "building" });

  useEffect(() => {
    let isCurrent = true;
    let built: AppServices | null = null;

    build()
      .then((services) => {
        built = services;
        if (isCurrent) {
          setWiring({ kind: "built", services });
        } else {
          services.client?.close();
        }
      })
      .catch((error: unknown) => {
        log.error("app start failed", { error });
        if (isCurrent) {
          setWiring({
            kind: "failed",
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      });

    return () => {
      isCurrent = false;
      built?.client?.close();
    };
  }, []);

  return wiring;
}
