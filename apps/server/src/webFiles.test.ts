/**
 * Tests of serving the app's web export from the folder `WEB_DIR` names: the
 * rule that turns a path into segments, the content types, and the real
 * server answering files, the page for the app's routes, its own paths, and
 * nothing from outside the folder.
 */

import {
  createReadStream,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createServer as createHttpServer, request } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Readable } from "node:stream";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { WHOAMI_PATH, whoamiSchema } from "@proximity/shared/protocol";
import { createLogger } from "./log.ts";
import { createTestClock } from "./testing/testClock.ts";
import {
  TEST_START_MS,
  startTestServer,
  type TestServer,
} from "./testing/testServer.ts";
import {
  contentTypeOf,
  isMissingFile,
  segmentsOf,
  webFilesIn,
} from "./webFiles.ts";

describe("segmentsOf", () => {
  it("splits a path into its decoded segments, dropping empty ones and `.`", () => {
    expect(segmentsOf("/")).toEqual([]);
    expect(segmentsOf("//")).toEqual([]);
    expect(segmentsOf("/plain")).toEqual(["plain"]);
    expect(segmentsOf("/_expo/static/js/web/entry-1.js")).toEqual([
      "_expo",
      "static",
      "js",
      "web",
      "entry-1.js",
    ]);
    expect(segmentsOf("/./a//b/")).toEqual(["a", "b"]);
    expect(segmentsOf("/a%20b")).toEqual(["a b"]);
    expect(segmentsOf("/a%2Fb")).toEqual(["a", "b"]);
  });

  it.each([
    ["no leading slash", "plain"],
    ["a parent segment", "/../secret.txt"],
    ["a parent segment deeper in", "/a/../../secret.txt"],
    ["an encoded parent segment", "/%2e%2e/secret.txt"],
    ["an encoded parent segment in capitals", "/%2E%2E%2Fsecret.txt"],
    ["a parent segment before an encoded slash", "/..%2fsecret.txt"],
    ["a backslash", "/..%5csecret.txt"],
    ["a raw backslash", "/a\\b"],
    ["a NUL", "/index.html%00.png"],
    ["an encoding that does not decode", "/%zz"],
  ])("refuses %s", (_name, path) => {
    expect(segmentsOf(path)).toBeNull();
  });

  it("decodes once, so a doubly encoded parent is a name, not a parent", () => {
    expect(segmentsOf("/%252e%252e/secret.txt")).toEqual([
      "%2e%2e",
      "secret.txt",
    ]);
  });
});

describe("contentTypeOf", () => {
  it.each([
    ["index.html", "text/html; charset=utf-8"],
    ["entry-1.js", "text/javascript; charset=utf-8"],
    ["a.css", "text/css; charset=utf-8"],
    ["metadata.json", "application/json; charset=utf-8"],
    ["Overpass.ttf", "font/ttf"],
    ["icon.png", "image/png"],
    ["favicon.ico", "image/x-icon"],
    ["mark.svg", "image/svg+xml"],
    ["SHOUT.PNG", "image/png"],
    ["unknown.bin", "application/octet-stream"],
    ["no-type", "application/octet-stream"],
  ])("gives %s as %s", (name, type) => {
    expect(contentTypeOf(name)).toBe(type);
  });
});

interface Answer {
  readonly status: number;
  readonly type: string | null;
  readonly cache: string | null;
  readonly length: string | null;
  readonly body: string;
}

/**
 * Sends one request with `path` exactly as written, which `fetch` would
 * normalise, on a connection of its own that closes after the answer: a
 * connection kept alive after a streamed file holds the server's close for
 * about 4 s (`docs/KNOWN-ERRORS.md`).
 */
function send(url: string, path: string, method = "GET"): Promise<Answer> {
  const { hostname, port } = new URL(url);
  return new Promise((resolveAnswer, reject) => {
    const outgoing = request(
      { hostname, port, path, method, agent: false },
      (response) => {
        const chunks: Buffer[] = [];
        response.on("data", (chunk: Buffer) => chunks.push(chunk));
        response.on("end", () => {
          resolveAnswer({
            status: response.statusCode ?? 0,
            type: response.headers["content-type"] ?? null,
            cache: response.headers["cache-control"] ?? null,
            length: response.headers["content-length"] ?? null,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );
    outgoing.on("error", reject);
    outgoing.end();
  });
}

const PAGE = "<!doctype html><title>made-up page</title>";
const SECRET = "made-up secret outside the folder";

/** A made-up export: the page, a hashed script and asset, a few plain files, and a link to the folder above it. */
function makeExport(base: string): string {
  const web = join(base, "web");
  mkdirSync(join(web, "_expo", "static", "js", "web"), { recursive: true });
  mkdirSync(join(web, "assets", "fonts"), { recursive: true });
  writeFileSync(join(base, "secret.txt"), SECRET);
  writeFileSync(join(web, "index.html"), PAGE);
  writeFileSync(
    join(web, "_expo", "static", "js", "web", "entry-1a2b.js"),
    "made-up script",
  );
  writeFileSync(join(web, "assets", "fonts", "face-3c4d.ttf"), "made-up font");
  writeFileSync(join(web, "assets", "icon-5e6f.png"), "made-up picture");
  writeFileSync(join(web, "favicon.ico"), "made-up icon");
  writeFileSync(join(web, "metadata.json"), "{}");
  writeFileSync(join(web, "a.css"), "made-up style");
  writeFileSync(join(web, "mark.svg"), "<svg/>");
  // A junction on Windows, a plain link elsewhere: neither needs a privilege.
  symlinkSync(base, join(web, "out"), "junction");
  return web;
}

describe("the server with a web folder", () => {
  let base = "";
  let harness: TestServer | null = null;

  beforeEach(async () => {
    base = mkdtempSync(join(tmpdir(), "web-files-"));
    harness = await startTestServer({
      config: { webDir: makeExport(base) },
      logLevel: "error",
    });
  });

  afterEach(async () => {
    await harness?.close();
    harness = null;
    rmSync(base, { recursive: true, force: true });
  });

  function url(): string {
    if (harness === null) {
      throw new Error("The test server has not started.");
    }
    return harness.url;
  }

  it.each([
    ["/index.html", "text/html; charset=utf-8", PAGE],
    [
      "/_expo/static/js/web/entry-1a2b.js",
      "text/javascript; charset=utf-8",
      "made-up script",
    ],
    ["/assets/fonts/face-3c4d.ttf", "font/ttf", "made-up font"],
    ["/assets/icon-5e6f.png", "image/png", "made-up picture"],
    ["/favicon.ico", "image/x-icon", "made-up icon"],
    ["/metadata.json", "application/json; charset=utf-8", "{}"],
    ["/a.css", "text/css; charset=utf-8", "made-up style"],
    ["/mark.svg", "image/svg+xml", "<svg/>"],
  ])("answers %s with the file and its type", async (path, type, body) => {
    const answer = await send(url(), path);
    expect(answer).toMatchObject({ status: 200, type, body });
    expect(answer.length).toBe(String(Buffer.byteLength(body)));
  });

  it.each(["/", "/plain", "/debug", "/plain?user=made-up", "/a/b/c"])(
    "answers the app's route %s with the page",
    async (path) => {
      expect(await send(url(), path)).toMatchObject({
        status: 200,
        type: "text/html; charset=utf-8",
        cache: "no-cache",
        body: PAGE,
      });
    },
  );

  it("lets a browser keep a hashed file and asks it to check every other", async () => {
    expect(
      (await send(url(), "/_expo/static/js/web/entry-1a2b.js")).cache,
    ).toBe("public, max-age=31536000, immutable");
    expect((await send(url(), "/assets/icon-5e6f.png")).cache).toBe(
      "public, max-age=31536000, immutable",
    );
    expect((await send(url(), "/favicon.ico")).cache).toBe("no-cache");
  });

  it("answers a missing file that has a file type with 404, not the page", async () => {
    for (const path of ["/missing.js", "/_expo/static/js/web/old-9z.js"]) {
      expect(await send(url(), path)).toMatchObject({
        status: 404,
        body: "Not found",
      });
    }
  });

  it("answers HEAD with the headers and no body", async () => {
    expect(await send(url(), "/plain", "HEAD")).toMatchObject({
      status: 200,
      type: "text/html; charset=utf-8",
      length: String(Buffer.byteLength(PAGE)),
      body: "",
    });
  });

  it("answers a POST as before, with 404", async () => {
    expect((await send(url(), "/", "POST")).status).toBe(404);
  });

  it.each([
    "/../secret.txt",
    "/a/../../secret.txt",
    "/%2e%2e/secret.txt",
    "/%2E%2E%2Fsecret.txt",
    "/..%2fsecret.txt",
    "/..%5csecret.txt",
    "/%2e%2e%5csecret.txt",
    "/out/secret.txt",
    "/out/../secret.txt",
    "/index.html%00",
    "/%zz",
  ])("never answers %s from outside the folder", async (path) => {
    const answer = await send(url(), path);
    expect(answer.status).toBe(404);
    expect(answer.body).not.toContain(SECRET);
  });

  it("answers /whoami itself, as before", async () => {
    const answer = await send(url(), WHOAMI_PATH);
    expect(answer.status).toBe(200);
    expect(answer.type).toBe("application/json");
    expect(whoamiSchema.safeParse(JSON.parse(answer.body)).success).toBe(true);
  });

  it("answers HEAD /whoami as /whoami, with no body, not with the page", async () => {
    expect(await send(url(), WHOAMI_PATH, "HEAD")).toMatchObject({
      status: 200,
      type: "application/json",
      body: "",
    });
  });

  it("answers a name longer than a file system takes as missing, not as a failure", async () => {
    const long = "a".repeat(300);
    expect(await send(url(), `/${long}`)).toMatchObject({
      status: 200,
      body: PAGE,
    });
    expect(await send(url(), `/${long}.js`)).toMatchObject({
      status: 404,
      body: "Not found",
    });
    expect(
      harness?.logLines.filter((line) => line.includes("web request failed")),
    ).toEqual([]);
  });

  it("never answers socket.io's path with the page, and socket.io still connects", async () => {
    expect(await send(url(), "/socket.io")).toMatchObject({
      status: 404,
      body: "Not found",
    });
    const handshake = await send(url(), "/socket.io/?EIO=4&transport=polling");
    expect(handshake.status).toBe(200);
    expect(handshake.body).not.toContain("made-up page");
    if (harness === null) {
      throw new Error("The test server has not started.");
    }
    const client = await harness.connect("web-files-user");
    await client.settled();
  });
});

describe("isMissingFile", () => {
  it.each(["ENOENT", "ENOTDIR", "ENAMETOOLONG"])(
    "counts %s as no file",
    (code) => {
      expect(isMissingFile(Object.assign(new Error("made up"), { code }))).toBe(
        true,
      );
    },
  );

  it("counts any other failure, or something that is not an error, as a failure", () => {
    expect(
      isMissingFile(Object.assign(new Error("made up"), { code: "EACCES" })),
    ).toBe(false);
    expect(isMissingFile({ code: "ENOENT" })).toBe(false);
  });
});

describe("a download dropped mid-file", () => {
  /** Waits until `stream` has closed, or `waitMs` has passed; says which. */
  function closedWithin(stream: Readable, waitMs: number): Promise<boolean> {
    return new Promise((resolveClosed) => {
      if (stream.closed) {
        resolveClosed(true);
        return;
      }
      const timer = setTimeout(() => {
        resolveClosed(false);
      }, waitMs);
      stream.once("close", () => {
        clearTimeout(timer);
        resolveClosed(true);
      });
    });
  }

  it("closes the file when the client goes away before the file is sent", async () => {
    const base = mkdtempSync(join(tmpdir(), "web-files-drop-"));
    writeFileSync(join(base, "index.html"), PAGE);
    // Larger than what the connection's buffers take, so the server is still
    // sending when the client goes.
    writeFileSync(join(base, "large.bin"), Buffer.alloc(32 * 1024 * 1024));
    const clock = createTestClock(TEST_START_MS);
    const opened: Readable[] = [];
    const files = webFilesIn(
      base,
      createLogger({ clock, level: "error", sink: () => undefined }),
      (path) => {
        const stream = createReadStream(path);
        opened.push(stream);
        return stream;
      },
    );
    const server = createHttpServer((incoming, response) => {
      files.answer(
        (incoming.url ?? "/").split("?")[0] ?? "/",
        incoming,
        response,
      );
    });
    try {
      await new Promise<void>((resolveListening) => {
        server.listen(0, "127.0.0.1", resolveListening);
      });
      const { port } = server.address() as AddressInfo;
      await new Promise<void>((resolveDropped) => {
        const outgoing = request(
          { hostname: "127.0.0.1", port, path: "/large.bin", agent: false },
          (response) => {
            response.pause();
            setTimeout(() => {
              outgoing.destroy();
              resolveDropped();
            }, 200);
          },
        );
        outgoing.on("error", () => undefined);
        outgoing.end();
      });
      expect(opened).toHaveLength(1);
      const stream = opened[0];
      if (stream === undefined) {
        throw new Error("No file was opened.");
      }
      expect(await closedWithin(stream, 2_000)).toBe(true);
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolveClosed) => {
        server.close(() => {
          resolveClosed();
        });
      });
      rmSync(base, { recursive: true, force: true });
    }
  });
});

describe("the server without a web folder", () => {
  it("answers every path but its own with 404, as before", async () => {
    const harness = await startTestServer({ logLevel: "error" });
    try {
      for (const path of ["/", "/plain", "/index.html"]) {
        expect(await send(harness.url, path)).toMatchObject({
          status: 404,
          body: "Not found",
        });
      }
      expect((await send(harness.url, WHOAMI_PATH)).status).toBe(200);
    } finally {
      await harness.close();
    }
  });
});
