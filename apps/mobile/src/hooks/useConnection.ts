/**
 * The connection's state and last welcome, kept current for a screen, and the
 * words a screen shows for it.
 */

import { useCallback, useSyncExternalStore } from "react";
import type { TextVariant } from "../components/AppText";
import type { ConnectionSnapshot } from "../lib/socketClient";
import { say } from "../wording";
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

/** What a screen says about the connection, and in which text variant. */
export function connectionWords(connection: Connection): {
  readonly text: string;
  readonly variant: TextVariant;
} {
  if (connection === null) {
    return { text: say("connection.notConfigured"), variant: "danger" };
  }
  switch (connection.state) {
    case "connected":
      return { text: say("connection.connected"), variant: "body" };
    case "reconnecting":
      return { text: say("connection.reconnecting"), variant: "caption" };
    case "offline":
      return { text: say("connection.offline"), variant: "warning" };
    case "busy":
      return { text: say("connection.busy"), variant: "warning" };
    case "replaced":
      return { text: say("connection.replaced"), variant: "danger" };
    case "stopped":
      return { text: say("connection.stopped"), variant: "danger" };
  }
}
