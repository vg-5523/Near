/**
 * The recording trial's readout figures: the exact text of a failure, a clip's
 * extension read from its address, and its bytes per second
 * (DIAG(audio-trial)).
 *
 * Pure, so the figures the owner reports from a phone can be trusted to mean
 * what the screen says they mean.
 */

/**
 * The exact text of a failure: its code and message when it has a code, as an
 * Expo library's error does, its message otherwise, and the value itself when
 * it is not an error.
 */
export function failureText(error: unknown): string {
  if (error instanceof Error) {
    const code: unknown = (error as Error & { readonly code?: unknown }).code;
    return typeof code === "string" && code !== ""
      ? `${code}: ${error.message}`
      : error.message;
  }
  return String(error);
}

/**
 * The extension of the file an address names, with its dot, such as `.m4a`;
 * null when its last path segment has none.
 */
export function extensionOf(uri: string): string | null {
  const path = uri.split(/[?#]/u)[0] ?? "";
  const lastSegment = path.slice(path.lastIndexOf("/") + 1);
  const dot = lastSegment.lastIndexOf(".");
  return dot <= 0 ? null : lastSegment.slice(dot);
}

/** The bytes per second a bit rate comes to, rounded to a whole byte. */
export function bytesPerSecondAt(bitsPerSecond: number): number {
  return Math.round(bitsPerSecond / 8);
}

/**
 * A clip's size per second of a length, rounded to a whole byte; null when its
 * size or the length is unknown or not above zero.
 */
export function bytesPerSecond(
  sizeBytes: number | null,
  durationMs: number | null,
): number | null {
  if (
    sizeBytes === null ||
    durationMs === null ||
    sizeBytes <= 0 ||
    durationMs <= 0
  ) {
    return null;
  }
  return Math.round(sizeBytes / (durationMs / 1000));
}
