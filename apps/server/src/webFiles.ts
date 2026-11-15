/**
 * The app's web export, served from the folder `WEB_DIR` names: a GET or HEAD
 * for a file in it is answered with the file, and one for any other path with
 * the app's page, `index.html`, so that the app's own routes (`/plain`,
 * `/debug`) load when the page is opened or refreshed at them. A path whose
 * last segment has a file type (`.js`, `.png`) and no file is answered 404,
 * so a missing script or picture is never answered with the page.
 *
 * No answer comes from outside the folder. The path is decoded once; one that
 * does not start with `/`, does not decode, or holds a `..` segment, a
 * backslash or a NUL once decoded is answered 404 before the disk is read.
 * The file's real path, links followed, must also lie inside the folder's
 * real path.
 *
 * The server's own paths never reach it: `server.ts` answers `/whoami`
 * itself and keeps `/socket.io` from it, and socket.io takes its requests
 * before the HTTP server's own listener sees them.
 *
 * A file whose name carries Expo's content hash (under `_expo/` and
 * `assets/`) may be kept by a browser for a year; every other file, the page
 * among them, is asked for again each time, so a new deploy is seen at the
 * next load.
 *
 * Owns: which file answers a path, its content type and how long it may be
 * kept.
 */

import { createReadStream, realpathSync } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import type { IncomingMessage, ServerResponse } from "node:http";
import { extname, join, sep } from "node:path";
import { WEB_INDEX_FILE } from "./config.ts";
import type { Logger } from "./log.ts";

/** The content type of each file type the web export holds, and a few it may come to hold. */
const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
};

/** The content type of a file of any other type. */
const UNKNOWN_CONTENT_TYPE = "application/octet-stream";

/** The first segments of the paths whose file names carry Expo's content hash. */
const HASHED_FOLDERS: ReadonlySet<string> = new Set(["_expo", "assets"]);

/** How long a browser may keep a file whose name carries its content hash. */
const HASHED_CACHE_CONTROL = "public, max-age=31536000, immutable";

/** Every other file, the page among them, is checked again at each load. */
const FRESH_CACHE_CONTROL = "no-cache";

/** The content type for `fileName`, by its file type, ignoring case. */
export function contentTypeOf(fileName: string): string {
  return CONTENT_TYPES[extname(fileName).toLowerCase()] ?? UNKNOWN_CONTENT_TYPE;
}

/**
 * The segments of a request's path under the folder, decoded. Returns `null`
 * when the path does not start with `/`, does not decode, or holds a `..`
 * segment, a backslash or a NUL once decoded: a path that could leave the
 * folder. Empty segments and `.` are dropped.
 */
export function segmentsOf(rawPath: string): readonly string[] | null {
  if (!rawPath.startsWith("/")) {
    return null;
  }
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }
  if (decoded.includes("\0") || decoded.includes("\\")) {
    return null;
  }
  const segments = decoded
    .split("/")
    .filter((segment) => segment !== "" && segment !== ".");
  return segments.includes("..") ? null : segments;
}

/** A file found inside the folder: its real path and size. */
interface FoundFile {
  readonly path: string;
  readonly size: number;
}

function isMissing(error: unknown): boolean {
  return (
    error instanceof Error &&
    "code" in error &&
    (error.code === "ENOENT" || error.code === "ENOTDIR")
  );
}

/**
 * The file at `candidate`, if it is a file whose real path lies inside
 * `root`. Returns `null` when there is none there, or it lies outside.
 */
async function fileInside(
  root: string,
  candidate: string,
): Promise<FoundFile | null> {
  try {
    const real = await realpath(candidate);
    if (!real.startsWith(root + sep)) {
      return null;
    }
    const info = await stat(real);
    return info.isFile() ? { path: real, size: info.size } : null;
  } catch (error: unknown) {
    if (isMissing(error)) {
      return null;
    }
    throw error;
  }
}

/** The web export served from one folder. */
export interface WebFiles {
  /** Answers a GET or HEAD whose path, without its query, is `path`. */
  answer(
    path: string,
    request: IncomingMessage,
    response: ServerResponse,
  ): void;
}

/**
 * Serves the web export in `folder`, which the config has checked holds
 * `index.html`.
 *
 * @throws Error from the file system when `folder` cannot be read at all.
 */
export function webFilesIn(folder: string, logger: Logger): WebFiles {
  const log = logger.child({ module: "webFiles" });
  const root = realpathSync(folder);

  function notFound(response: ServerResponse): void {
    response.writeHead(404, { "Content-Type": "text/plain" });
    response.end("Not found");
  }

  function send(
    file: FoundFile,
    isHashed: boolean,
    request: IncomingMessage,
    response: ServerResponse,
  ): void {
    response.writeHead(200, {
      "Content-Type": contentTypeOf(file.path),
      "Content-Length": String(file.size),
      "Cache-Control": isHashed ? HASHED_CACHE_CONTROL : FRESH_CACHE_CONTROL,
      "X-Content-Type-Options": "nosniff",
    });
    if (request.method === "HEAD") {
      response.end();
      return;
    }
    const stream = createReadStream(file.path);
    stream.on("error", (error) => {
      log.warn("web file read failed", { error });
      response.destroy();
    });
    stream.pipe(response);
  }

  async function serve(
    path: string,
    request: IncomingMessage,
    response: ServerResponse,
  ): Promise<void> {
    const segments = segmentsOf(path);
    if (segments === null) {
      notFound(response);
      return;
    }
    const file = await fileInside(root, join(root, ...segments));
    if (file !== null) {
      send(file, HASHED_FOLDERS.has(segments[0] ?? ""), request, response);
      return;
    }
    if (extname(segments.at(-1) ?? "") !== "") {
      notFound(response);
      return;
    }
    const page = await fileInside(root, join(root, WEB_INDEX_FILE));
    if (page === null) {
      notFound(response);
      return;
    }
    send(page, false, request, response);
  }

  return {
    answer(path, request, response) {
      serve(path, request, response).catch((error: unknown) => {
        log.warn("web request failed", { error });
        if (response.headersSent) {
          response.destroy();
          return;
        }
        response.writeHead(500, { "Content-Type": "text/plain" });
        response.end("Server error");
      });
    },
  };
}
