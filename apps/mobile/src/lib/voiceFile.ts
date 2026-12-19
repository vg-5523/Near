/**
 * The files a phone's recorder and player need for a voice memo, in the app's
 * cache: each lives from its recording or fetching until it has been sent,
 * discarded or can no longer be played.
 *
 * The file library's own web declarations, which the web type program reads
 * for this file too, leave out everything a phone's file can do, so the part
 * used here is spelled.
 */

import { File, Paths } from "expo-file-system";
import { log as rootLog } from "./log";

const log = rootLog.child({ module: "voiceFile" });

/** The part of a phone's file used here. */
interface PhoneFile {
  readonly uri: string;
  readonly exists: boolean;
  base64(): Promise<string>;
  write(
    content: string,
    options: { readonly encoding: "base64" },
  ): Promise<void>;
  delete(): void;
}

function phoneFile(file: unknown): PhoneFile {
  return file as PhoneFile;
}

/** The whole file at `uri` as base64. Rejects when it cannot be read. */
export function readFile(uri: string): Promise<string> {
  return phoneFile(new File(uri)).base64();
}

/** Writes `audio`, base64, as the cache file `name`, and returns its uri. Rejects when it cannot. */
export async function writeCacheFile(
  name: string,
  audio: string,
): Promise<string> {
  const file = phoneFile(new File(Paths.cache, name));
  await file.write(audio, { encoding: "base64" });
  return file.uri;
}

/** Deletes the file at `uri`, if it is there. Never throws. */
export function deleteFile(uri: string): void {
  try {
    const file = phoneFile(new File(uri));
    if (file.exists) {
      file.delete();
    }
  } catch (error: unknown) {
    log.warn("voice memo file could not be deleted", { error });
  }
}
