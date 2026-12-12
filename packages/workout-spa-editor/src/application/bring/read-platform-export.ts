import { healthFileTypes, isHealthFileType } from "@kaiord/core";

import type { KRD } from "../../types/krd";
import { classifyImportedKrd } from "../../utils/classify-imported-krd";
import { filesOf } from "./platform-export-files";
import {
  type BringKind,
  type OnReadProgress,
  type PlatformExportEntry,
  type PlatformExportReading,
  unreadableReasonOf,
} from "./platform-export-types";

export type ReadPlatformExportDeps = {
  /** Lists a ZIP's files; throws when the archive is damaged. */
  unzip: (bytes: Uint8Array) => ReadonlyArray<PlatformExportEntry>;
  /** Reads one file into KRD; throws `unreadableFileError` with the reason. */
  readFile: (entry: PlatformExportEntry) => Promise<KRD>;
};

const emptyHealthCounts = () =>
  Object.fromEntries(healthFileTypes.map((type) => [type, 0])) as Record<
    (typeof healthFileTypes)[number],
    number
  >;

const kindOf = (krd: KRD): BringKind =>
  isHealthFileType(krd.type) ? "health" : classifyImportedKrd(krd).kind;

const reasonOf = (error: unknown) =>
  unreadableReasonOf(error) ?? "importFailed";

const readFileInto = async (
  entry: PlatformExportEntry,
  deps: ReadPlatformExportDeps,
  reading: PlatformExportReading
): Promise<void> => {
  try {
    const krd = await deps.readFile(entry);
    const kind = kindOf(krd);
    reading.items.push({ name: entry.name, kind, krd });
    reading.countsByKind[kind] += 1;
    if (isHealthFileType(krd.type)) reading.countsByHealthKind[krd.type] += 1;
  } catch (error) {
    reading.unreadable.push({ name: entry.name, reason: reasonOf(error) });
  }
};

/**
 * Reads a Platform export whole: ZIPs (nested ones too) are opened, every
 * file is read into KRD and sorted by kind, and every file that cannot be
 * read is listed with the reason. `onProgress` hears how many files have
 * been read of the total. Nothing is kept anywhere.
 */
export const readPlatformExport = async (
  entries: ReadonlyArray<PlatformExportEntry>,
  deps: ReadPlatformExportDeps,
  onProgress: OnReadProgress = () => undefined
): Promise<PlatformExportReading> => {
  const reading: PlatformExportReading = {
    items: [],
    countsByKind: { workout: 0, activity: 0, health: 0 },
    countsByHealthKind: emptyHealthCounts(),
    unreadable: [],
  };
  const nested = entries.length > 1;
  const files = entries.flatMap((e) => filesOf(e, deps.unzip, reading, nested));
  onProgress({ read: 0, total: files.length });
  for (const [index, file] of files.entries()) {
    await readFileInto(file, deps, reading);
    onProgress({ read: index + 1, total: files.length });
  }
  reading.unreadable.sort((a, b) => a.name.localeCompare(b.name));
  return reading;
};
