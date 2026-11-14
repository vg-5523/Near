/**
 * The connection's state and last welcome, kept current for a screen.
 */

import { useCallback, useSyncExternalStore } from "react";
import type { ConnectionSnapshot } from "../lib/socketClient";
import { useAppServices } from "./appServices";

/** The connection as a screen sees it: `null` when the app has no server to connect to. */
export type Connection = ConnectionSnapshot | null;

/** The connection now. Returns `null` when the app has no server to connect to. */
export function useConnection(): Connection {
  const { client } = useAppServices();
  const subscribe = useCallback(
    (listener: () => void) =>
      client === null ? () => undefined : client.subscribe(listener),
    [client],
  );
  return useSyncExternalStore(subscribe, () =>
    client === null ? null : client.snapshot(),
  );
}
