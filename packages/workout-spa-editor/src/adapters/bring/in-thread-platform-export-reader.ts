import { isJsonNotKrd } from "../../application/bring/json-not-krd";
import type {
  PlatformExportEntry,
  PlatformExportReader,
} from "../../application/bring/platform-export-types";
import { unreadableFileError } from "../../application/bring/platform-export-types";
import { readPlatformExport } from "../../application/bring/read-platform-export";
import { ImportError, importWorkout } from "../../utils/import-workout";

const readFile = async (entry: PlatformExportEntry) => {
  if (isJsonNotKrd(entry)) throw unreadableFileError("jsonNotKrd");
  try {
    return await importWorkout(new File([entry.bytes as BlobPart], entry.name));
  } catch (error) {
    const reason =
      error instanceof ImportError
        ? (error.copy?.key ?? "unsupportedFile")
        : "importFailed";
    throw unreadableFileError(reason);
  }
};

const toEntry = async (file: File): Promise<PlatformExportEntry> => ({
  name: file.webkitRelativePath || file.name,
  bytes: new Uint8Array(await file.arrayBuffer()),
});

/**
 * Reads a Platform export on the thread it is called from: the worker runs
 * it off the main thread, and tests run it directly. The ZIP reader is
 * loaded on demand so it never weighs on the App's first load.
 */
export const createInThreadPlatformExportReader = (): PlatformExportReader => ({
  read: async (files, onProgress) => {
    const { unzipSync } = await import("fflate");
    const entries = await Promise.all(files.map(toEntry));
    const unzip = (bytes: Uint8Array) =>
      Object.entries(unzipSync(bytes)).map(([name, data]) => ({
        name,
        bytes: data,
      }));
    return readPlatformExport(entries, { unzip, readFile }, onProgress);
  },
});
