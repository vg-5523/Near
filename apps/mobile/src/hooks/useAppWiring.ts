/**
 * Builds the app's services once, for the root layout: reads the page address,
 * the identity and the saved position, and opens the socket client.
 *
 * Lifecycle: the client is closed when the root layout unmounts. A build that
 * finishes after unmounting closes its own client.
 */

import { useEffect, useState } from "react";
import { readAddressParams } from "../lib/address";
import { appConfig } from "../lib/config";
import { loadIdentity } from "../lib/identity";
import { log as rootLog } from "../lib/log";
import { loadPositionStore } from "../lib/position";
import { createSocketClient } from "../lib/socketClient";
import type { AppServices } from "./appServices";

const log = rootLog.child({ module: "wiring" });

/** The services, or `null` while they are being built. */
export function useAppWiring(): AppServices | null {
  const [services, setServices] = useState<AppServices | null>(null);

  useEffect(() => {
    let isCurrent = true;
    let built: AppServices | null = null;

    async function build(): Promise<void> {
      const addressParams = readAddressParams();
      const [identity, positions] = await Promise.all([
        loadIdentity(addressParams.userId),
        loadPositionStore(addressParams),
      ]);
      const server = appConfig.server;
      const client = server.isConfigured
        ? createSocketClient({
            url: server.url,
            userId: identity.userId,
            now: () => Date.now(),
          })
        : null;
      built = { config: appConfig, identity, addressParams, positions, client };
      if (isCurrent) {
        setServices(built);
      } else {
        client?.close();
      }
    }

    build().catch((error: unknown) => {
      log.error("app wiring failed", { error });
    });

    return () => {
      isCurrent = false;
      built?.client?.close();
    };
  }, []);

  return services;
}
