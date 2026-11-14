/**
 * The server's live `/whoami` answer, for the debug screen.
 *
 * It is fetched when the screen opens and again whenever the connection comes
 * back, so it describes the server answering now. An answer that arrives after a
 * newer fetch began is dropped, and a fetch that takes longer than
 * `WHOAMI_WAIT_MS` is abandoned as failed.
 */

import { useEffect, useRef, useState } from "react";
import {
  WHOAMI_PATH,
  whoamiSchema,
  type Whoami,
} from "@proximity/shared/protocol";
import { log as rootLog } from "../lib/log";
import { useAppServices } from "./appServices";
import { useConnection } from "./useConnection";

const log = rootLog.child({ module: "whoami" });

/** The state of the `/whoami` answer. */
export type WhoamiState =
  | { readonly kind: "loading" }
  | { readonly kind: "answered"; readonly whoami: Whoami }
  | { readonly kind: "failed" }
  | { readonly kind: "notConfigured" };

/** How long the server is given to answer. */
const WHOAMI_WAIT_MS = 10_000;

async function fetchWhoami(
  url: string,
  signal: AbortSignal,
): Promise<WhoamiState> {
  const response = await fetch(`${url}${WHOAMI_PATH}`, { signal });
  const body: unknown = await response.json();
  const parsed = whoamiSchema.safeParse(body);
  return parsed.success
    ? { kind: "answered", whoami: parsed.data }
    : { kind: "failed" };
}

/** The server's `/whoami` answer, fetched again whenever the connection comes back. */
export function useWhoami(): WhoamiState {
  const { config } = useAppServices();
  const connection = useConnection();
  const server = config.server;
  const [state, setState] = useState<WhoamiState>(
    server.isConfigured ? { kind: "loading" } : { kind: "notConfigured" },
  );
  const generation = useRef(0);
  const isConnected = connection?.state === "connected";

  useEffect(() => {
    if (!server.isConfigured) {
      return;
    }
    const mine = ++generation.current;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
    }, WHOAMI_WAIT_MS);
    setState({ kind: "loading" });
    void fetchWhoami(server.url, controller.signal)
      .catch((error: unknown): WhoamiState => {
        // A fetch this hook aborted on cleanup is not a failure; its answer is dropped below.
        if (generation.current === mine) {
          log.warn("whoami fetch failed", { error });
        }
        return { kind: "failed" };
      })
      .then((next) => {
        clearTimeout(timer);
        if (generation.current === mine) {
          setState(next);
        }
      });
    return () => {
      generation.current += 1;
      clearTimeout(timer);
      controller.abort();
    };
  }, [server, isConnected]);

  return state;
}
