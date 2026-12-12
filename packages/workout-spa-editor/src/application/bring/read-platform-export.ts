import { healthFileTypes, isHealthFileType } from "@kaiord/core";

import type { KRD } from "../../types/krd";
import { classifyImportedKrd } from "../../utils/classify-imported-krd";
import {
  type BringKind,
  type PlatformExportEntry,
  type PlatformExportReading,
  UnreadableFileError,
} from "./platform-export-types";

export type ReadPlatformExportDeps = {
  /** Lists a ZIP's files; throws when the archive is damaged. */
  unzip: (bytes: Uint8Array) => ReadonlyArray<PlatformExportEntry>;
  /** Reads one file into KRD; throws `UnreadableFileError` with the reason. */
  readFile: (entry: PlatformExportEntry) => Promise<KRD>;
};

const emptyHealthCounts = () =>
  Object.fromEntries(healthFileTypes.map((type) => [type, 0])) as Record<
    (typeof healthFileTypes)[number],
    number
  >;

const isSkipped = (name: string) =>
  name.endsWith("/") || /(^|\/)__MACOSX\//.test(name);

const kindOf = (krd: KRD): BringKind =>
  isHealthFileType(krd.type) ? "health" : classifyImportedKrd(krd).kind;

const reasonOf = (error: unknown) =>
  error instanceof UnreadableFileError ? error.reason : "importFailed";

// A lone ZIP is the export's root; any other ZIP keeps its own path.
const expandArchive = (
  entry: PlatformExportEntry,
  deps: ReadPlatformExportDeps,
  nested: boolean
): ReadonlyArray<PlatformExportEntry> | null => {
  try {
    return deps.unzip(entry.bytes).map((inner) => ({
      ...inner,
      name: nested ? `${entry.name}/${inner.name}` : inner.name,
    }));
  } catch {
    return null;
  }
};

const readEntry = async (
  entry: PlatformExportEntry,
  deps: ReadPlatformExportDeps,
  reading: PlatformExportReading,
  nested = false
): Promise<void> => {
  if (isSkipped(entry.name)) return;
  if (entry.name.toLowerCase().endsWith(".zip")) {
    const inner = expandArchive(entry, deps, nested);
    if (!inner) {
      reading.unreadable.push({ name: entry.name, reason: "brokenArchive" });
      return;
    }
    for (const child of inner) await readEntry(child, deps, reading, true);
    return;
  }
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
 * read is listed with the reason. Nothing is kept anywhere.
 */
export const readPlatformExport = async (
  entries: ReadonlyArray<PlatformExportEntry>,
  deps: ReadPlatformExportDeps
): Promise<PlatformExportReading> => {
  const reading: PlatformExportReading = {
    items: [],
    countsByKind: { workout: 0, activity: 0, health: 0 },
    countsByHealthKind: emptyHealthCounts(),
    unreadable: [],
  };
  const nested = entries.length > 1;
  for (const entry of entries) await readEntry(entry, deps, reading, nested);
  reading.unreadable.sort((a, b) => a.name.localeCompare(b.name));
  return reading;
};
