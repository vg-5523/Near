/**
 * The limits on clients through the real server: a refused socket is told
 * `SERVER_BUSY`, a closed one lets the next in, a socket whose transport
 * closed before its handshake was checked is not counted, a forged header
 * neither makes one client many nor gets another client refused, a report
 * over its rate is answered and not stored, a report from an admitted socket
 * over the id limits is answered and stored, a file request over its limit is
 * answered 429, `/whoami` tells a caller its own tag only behind a proxy's
 * header, and no address reaches a log line, a client or `/whoami`.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { positionAt, type Position } from "@proximity/shared";
import {
  SERVER_BUSY_CODE,
  WHOAMI_PATH,
  whoamiSchema,
} from "@proximity/shared/protocol";
import {
  NO_LIMITS,
  STARTING_ROOM_CONFIG,
  type LimitConfig,
} from "../config.ts";
import {
  HandshakeRefusedError,
  type ConnectFrom,
  type TestClient,
} from "../testing/testClient.ts";
import { startTestServer, type TestServer } from "../testing/testServer.ts";
import { CLIENT_REFUSED } from "./clientGate.ts";

const ORIGIN: Position = { lat: 48.8584, lng: 2.2945 };
const servers: TestServer[] = [];
const folders: string[] = [];

afterEach(async () => {
  await Promise.all(servers.splice(0).map((server) => server.close()));
  for (const folder of folders.splice(0)) {
    rmSync(folder, { recursive: true, force: true });
  }
});

async function serverWith(
  limits: Partial<LimitConfig>,
  extra: { readonly webDir?: string } = {},
): Promise<TestServer> {
  const server = await startTestServer({
    config: { limits: { ...NO_LIMITS, ...limits }, ...extra },
  });
  servers.push(server);
  return server;
}

/** A long id, so a leak of it would be found by a search. */
function idOf(n: number): string {
  return `usr_limits_${String(n)}_Hq3Wd8Kp`;
}

/** The refusal code a connection was refused with, or `null` when it was admitted. */
async function refusalOf(
  server: TestServer,
  userId: string,
  from?: ConnectFrom,
): Promise<string | null> {
  try {
    await server.connect(userId, undefined, from);
    return null;
  } catch (error: unknown) {
    if (error instanceof HandshakeRefusedError) {
      return error.message;
    }
    throw error;
  }
}

function realIp(address: string): ConnectFrom {
  return { headers: { "x-real-ip": address } };
}

/** Answers a GET of `path` on a connection of its own, with `headers`. */
function get(
  url: string,
  path: string,
  headers: Record<string, string> = {},
): Promise<{ status: number; retryAfter: string | null; body: string }> {
  const { hostname, port } = new URL(url);
  return new Promise((resolve, reject) => {
    const outgoing = request(
      { hostname, port, path, headers, agent: false },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("end", () => {
          const retryAfter = response.headers["retry-after"];
          resolve({
            status: response.statusCode ?? 0,
            retryAfter: typeof retryAfter === "string" ? retryAfter : null,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );
    outgoing.on("error", reject);
    outgoing.end();
  });
}

function webFolder(): string {
  const folder = mkdtempSync(join(tmpdir(), "limits-web-"));
  folders.push(folder);
  writeFileSync(join(folder, "index.html"), "<p>page</p>");
  return folder;
}

describe("with no limit set", () => {
  it("admits many sockets from one address and stores every report", async () => {
    const server = await serverWith({});
    const clients: TestClient[] = [];
    for (let i = 0; i < 25; i += 1) {
      clients.push(await server.connect(idOf(i)));
    }
    for (const client of clients) {
      const reply = await client.request("position:report", {
        position: ORIGIN,
      });
      expect(reply.ok).toBe(true);
    }
    await server.clock.advance(STARTING_ROOM_CONFIG.recalcIntervalMs);
    const state = await clients[0]?.next("room:state");
    expect(state?.room?.members.length).toBe(25);
  });
});

describe("open sockets from one address", () => {
  it("refuses the socket over the limit with SERVER_BUSY, and admits it once another closes", async () => {
    const server = await serverWith({ maxSocketsPerAddress: 3 });
    const open = [
      await server.connect(idOf(1)),
      await server.connect(idOf(2)),
      await server.connect(idOf(3)),
    ];
    expect(await refusalOf(server, idOf(4))).toBe(SERVER_BUSY_CODE);
    await open[0]?.disconnect();
    expect(await refusalOf(server, idOf(4))).toBeNull();
  });

  it("counts a client that forges X-Real-IP under its own address when no header is configured, so it cannot pose as many", async () => {
    const server = await serverWith({ maxSocketsPerAddress: 3 });
    for (let i = 1; i <= 3; i += 1) {
      expect(
        await refusalOf(server, idOf(i), realIp(`203.0.113.${String(i)}`)),
      ).toBeNull();
    }
    expect(await refusalOf(server, idOf(4), realIp("203.0.113.4"))).toBe(
      SERVER_BUSY_CODE,
    );
  });

  it("does not let a client that names another's address in X-Real-IP get that one refused, when no header is configured", async () => {
    const server = await serverWith({ maxSocketsPerAddress: 2 });
    // The forger connects from 127.0.0.2 and names 127.0.0.1, the victim's address.
    const forger: ConnectFrom = {
      localAddress: "127.0.0.2",
      headers: { "x-real-ip": "127.0.0.1" },
    };
    expect(await refusalOf(server, idOf(1), forger)).toBeNull();
    expect(await refusalOf(server, idOf(2), forger)).toBeNull();
    expect(await refusalOf(server, idOf(3), forger)).toBe(SERVER_BUSY_CODE);
    expect(await refusalOf(server, idOf(4))).toBeNull();
    expect(await refusalOf(server, idOf(5))).toBeNull();
  });

  it("counts by the configured header behind a proxy, one address apart from another", async () => {
    const server = await serverWith({
      maxSocketsPerAddress: 2,
      clientAddressHeader: "x-real-ip",
    });
    expect(await refusalOf(server, idOf(1), realIp("203.0.113.1"))).toBeNull();
    expect(await refusalOf(server, idOf(2), realIp("203.0.113.1"))).toBeNull();
    expect(await refusalOf(server, idOf(3), realIp("203.0.113.1"))).toBe(
      SERVER_BUSY_CODE,
    );
    expect(await refusalOf(server, idOf(4), realIp("203.0.113.2"))).toBeNull();
    // A proxy's own address, with no header, is a key of its own.
    expect(await refusalOf(server, idOf(5))).toBeNull();
  });

  it("puts a header that is a list, or not an address, under the socket's own address behind a proxy", async () => {
    const server = await serverWith({
      maxSocketsPerAddress: 2,
      clientAddressHeader: "x-real-ip",
    });
    expect(
      await refusalOf(server, idOf(1), realIp("203.0.113.1, 203.0.113.2")),
    ).toBeNull();
    expect(await refusalOf(server, idOf(2), realIp("anyone"))).toBeNull();
    expect(
      await refusalOf(server, idOf(3), realIp("203.0.113.3, 203.0.113.4")),
    ).toBe(SERVER_BUSY_CODE);
    expect(await refusalOf(server, idOf(4))).toBe(SERVER_BUSY_CODE);
  });
});

describe("open sockets on the whole server", () => {
  it("refuses the socket over the limit from any address", async () => {
    const server = await serverWith({
      maxSockets: 2,
      clientAddressHeader: "x-real-ip",
    });
    expect(await refusalOf(server, idOf(1), realIp("203.0.113.1"))).toBeNull();
    expect(await refusalOf(server, idOf(2), realIp("203.0.113.2"))).toBeNull();
    expect(await refusalOf(server, idOf(3), realIp("203.0.113.3"))).toBe(
      SERVER_BUSY_CODE,
    );
  });
});

describe("new sockets from one address in a minute", () => {
  it("refuses the socket over the limit until the minute ends", async () => {
    const server = await serverWith({ maxNewSocketsPerAddressPerMinute: 2 });
    await (await server.connect(idOf(1))).disconnect();
    await (await server.connect(idOf(2))).disconnect();
    expect(await refusalOf(server, idOf(3))).toBe(SERVER_BUSY_CODE);
    await server.clock.advance(60_000);
    expect(await refusalOf(server, idOf(3))).toBeNull();
  });
});

describe("ids present from one address", () => {
  it("refuses a new id once the address has as many present as it may, and lets a present one reconnect", async () => {
    const server = await serverWith({ maxIdsPerAddress: 1 });
    const first = await server.connect(idOf(1));
    await first.request("position:report", { position: ORIGIN });
    expect(await refusalOf(server, idOf(2))).toBe(SERVER_BUSY_CODE);
    await first.disconnect();
    expect(await refusalOf(server, idOf(1))).toBeNull();
  });
});

describe("ids over their limits, from sockets admitted before the limits filled", () => {
  it("are answered as any report and stored, with no failure logged", async () => {
    const server = await serverWith({ maxIdsPerAddress: 1, maxIds: 1 });
    const first = await server.connect(idOf(1));
    const second = await server.connect(idOf(2));
    expect(
      (await first.request("position:report", { position: ORIGIN })).ok,
    ).toBe(true);
    const over = await second.request("position:report", {
      position: positionAt(ORIGIN, 10, 0),
    });
    expect(over.ok).toBe(true);
    expect(
      server.logLines.filter((line) => line.includes("request handler failed")),
    ).toEqual([]);
    await server.clock.advance(STARTING_ROOM_CONFIG.recalcIntervalMs);
    const met = await second.next("room:state");
    expect(met.room?.members.length).toBe(2);
    // A third id is refused at the handshake.
    expect(await refusalOf(server, idOf(3))).toBe(SERVER_BUSY_CODE);
  });
});

/** The record separator engine.io puts between the packets of one long-polling body. */
const RECORD_SEPARATOR = String.fromCharCode(0x1e);

/** Opens an engine.io long-polling session and returns its id. */
async function pollingSession(url: string): Promise<string> {
  const opened = await fetch(`${url}/socket.io/?EIO=4&transport=polling`);
  const body = await opened.text();
  const sid = /"sid":"([^"]+)"/u.exec(body)?.[1];
  if (sid === undefined) {
    throw new Error("The polling handshake gave no session id.");
  }
  return sid;
}

/** Waits until the event loop has run the server's pending work. */
async function settle(server: TestServer): Promise<void> {
  for (let i = 0; i < 5; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  await server.clock.advance(0);
}

describe("a socket whose transport closes before its handshake is checked", () => {
  it("is not counted when one long-polling request carries the connect and the close", async () => {
    const server = await serverWith({ maxSocketsPerAddress: 1 });
    for (let i = 0; i < 5; i += 1) {
      const sid = await pollingSession(server.url);
      await fetch(
        `${server.url}/socket.io/?EIO=4&transport=polling&sid=${sid}`,
        {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: `40${JSON.stringify({ userId: idOf(i) })}${RECORD_SEPARATOR}1`,
        },
      );
    }
    await settle(server);
    expect(await refusalOf(server, idOf(9))).toBeNull();
  });

  it("is not counted when a websocket sends the connect and closes at once", async () => {
    const server = await serverWith({ maxSocketsPerAddress: 1 });
    for (let i = 0; i < 5; i += 1) {
      const socket = new WebSocket(
        `${server.url.replace("http", "ws")}/socket.io/?EIO=4&transport=websocket`,
      );
      await new Promise<void>((resolve, reject) => {
        socket.addEventListener("open", () => {
          socket.send(`40${JSON.stringify({ userId: idOf(i) })}`);
          socket.close();
        });
        socket.addEventListener("close", () => {
          resolve();
        });
        socket.addEventListener("error", () => {
          reject(new Error("The websocket failed."));
        });
      });
    }
    await settle(server);
    expect(await refusalOf(server, idOf(9))).toBeNull();
  });
});

describe("/whoami's tag for the caller", () => {
  it("is absent when the server reads the socket's own address", async () => {
    const server = await serverWith({ maxSocketsPerAddress: 2 });
    const answer = await get(server.url, WHOAMI_PATH, {
      "x-real-ip": "203.0.113.5",
    });
    expect(answer.body).not.toContain("addressTag");
    expect(whoamiSchema.parse(JSON.parse(answer.body))).not.toHaveProperty(
      "addressTag",
    );
  });

  it("is the caller's own tag behind a proxy's header: one per address, the one its refusals are logged with", async () => {
    const server = await serverWith({
      maxSocketsPerAddress: 1,
      clientAddressHeader: "x-real-ip",
    });
    const tagFor = async (
      headers: Record<string, string>,
    ): Promise<string | undefined> =>
      whoamiSchema.parse(
        JSON.parse((await get(server.url, WHOAMI_PATH, headers)).body),
      ).addressTag;
    const first = await tagFor({ "x-real-ip": "203.0.113.5" });
    expect(first).toMatch(/^[0-9a-f]{8}$/u);
    expect(await tagFor({ "x-real-ip": "203.0.113.5" })).toBe(first);
    expect(await tagFor({ "x-real-ip": "203.0.113.6" })).not.toBe(first);
    expect(await tagFor({})).not.toBe(first);

    await server.connect(idOf(1), undefined, realIp("203.0.113.5"));
    expect(await refusalOf(server, idOf(2), realIp("203.0.113.5"))).toBe(
      SERVER_BUSY_CODE,
    );
    const refusal = server.logLines.find((line) =>
      line.includes(CLIENT_REFUSED),
    );
    expect(refusal).toContain(`"addressTag":"${first ?? ""}"`);
  });
});

describe("reports from one socket", () => {
  it("answers a report sooner than the interval as any other, without storing it", async () => {
    const server = await serverWith({ minReportIntervalMs: 3_000 });
    const ada = await server.connect(idOf(1));
    const ben = await server.connect(idOf(2));
    const far = positionAt(ORIGIN, 5_000, 0);
    expect((await ada.request("position:report", { position: far })).ok).toBe(
      true,
    );
    await ben.request("position:report", { position: ORIGIN });
    // Ada's next report, at Ben's side, comes too soon: answered, not stored.
    const tooSoon = await ada.request("position:report", {
      position: positionAt(ORIGIN, 10, 0),
    });
    expect(tooSoon.ok).toBe(true);
    await server.clock.advance(STARTING_ROOM_CONFIG.recalcIntervalMs);
    await ada.settled();
    expect(ada.countReceived("room:state")).toBe(0);
    // One sent after the interval is stored, and the two of them meet.
    await ada.request("position:report", {
      position: positionAt(ORIGIN, 10, 0),
    });
    await server.clock.advance(STARTING_ROOM_CONFIG.recalcIntervalMs);
    const met = await ada.next("room:state");
    expect(met.room?.members.length).toBe(2);
  });
});

describe("requests for the page's files", () => {
  it("answers 429 with Retry-After over the limit from one address, and answers again once the minute ends", async () => {
    const server = await serverWith(
      { maxFileRequestsPerAddressPerMinute: 3 },
      { webDir: webFolder() },
    );
    for (let i = 0; i < 3; i += 1) {
      expect((await get(server.url, "/")).status).toBe(200);
    }
    const refused = await get(server.url, "/plain");
    expect(refused.status).toBe(429);
    expect(refused.retryAfter).toBe("60");
    expect((await get(server.url, WHOAMI_PATH)).status).toBe(200);
    await server.clock.advance(60_000);
    expect((await get(server.url, "/")).status).toBe(200);
  });

  it("answers every request with no limit set", async () => {
    const server = await serverWith({}, { webDir: webFolder() });
    for (let i = 0; i < 50; i += 1) {
      expect((await get(server.url, "/")).status).toBe(200);
    }
  });
});

describe("a client's address", () => {
  it("reaches no log line, no message to any client and not /whoami", async () => {
    const server = await serverWith(
      {
        maxSocketsPerAddress: 2,
        maxIdsPerAddress: 2,
        maxFileRequestsPerAddressPerMinute: 1,
        minReportIntervalMs: 3_000,
        clientAddressHeader: "x-real-ip",
      },
      { webDir: webFolder() },
    );
    const forged = ["203.0.113.77", "2001:db8:77::1"];
    const clients = [
      await server.connect(idOf(1), undefined, realIp(forged[0] ?? "")),
      await server.connect(idOf(2), undefined, realIp(forged[0] ?? "")),
      await server.connect(idOf(3), undefined, realIp(forged[1] ?? "")),
      await server.connect(idOf(4), undefined, { localAddress: "127.0.0.2" }),
    ];
    expect(await refusalOf(server, idOf(5), realIp(forged[0] ?? ""))).toBe(
      SERVER_BUSY_CODE,
    );
    for (const client of clients) {
      await client.request("position:report", { position: ORIGIN });
      await client.request("position:report", { position: ORIGIN });
    }
    await server.clock.advance(STARTING_ROOM_CONFIG.recalcIntervalMs);
    await get(server.url, "/", { "x-real-ip": forged[0] ?? "" });
    await get(server.url, "/", { "x-real-ip": forged[0] ?? "" });
    const whoami = await get(server.url, WHOAMI_PATH);
    for (const client of clients) {
      await client.settled();
    }

    expect(
      server.logLines.filter((line) => line.includes(CLIENT_REFUSED)).length,
    ).toBeGreaterThan(1);
    const addresses = [
      ...forged,
      "203.0.113",
      "2001:db8:77",
      "127.0.0.1",
      "127.0.0.2",
    ];
    const seen = [
      ...server.logLines,
      ...clients.flatMap((client) =>
        client.transcript().map((entry) => JSON.stringify(entry)),
      ),
      whoami.body,
    ];
    const leaks = seen.flatMap((text) =>
      addresses.filter((address) => text.includes(address)),
    );
    expect(leaks).toEqual([]);
    expect(whoamiSchema.parse(JSON.parse(whoami.body)).addressTag).toMatch(
      /^[0-9a-f]{8}$/u,
    );
    const tagsSent = clients.flatMap((client) =>
      client
        .transcript()
        .map((entry) => JSON.stringify(entry))
        .filter((text) => text.includes("addressTag")),
    );
    expect(tagsSent).toEqual([]);
  });
});
