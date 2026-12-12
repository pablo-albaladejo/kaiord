import type {
  PlatformExportEntry,
  PlatformExportReading,
} from "./platform-export-types";

type Unzip = (bytes: Uint8Array) => ReadonlyArray<PlatformExportEntry>;

const isSkipped = (name: string) =>
  name.endsWith("/") || /(^|\/)__MACOSX\//.test(name);

// A lone ZIP is the export's root; any other ZIP keeps its own path.
const expandArchive = (
  entry: PlatformExportEntry,
  unzip: Unzip,
  nested: boolean
): ReadonlyArray<PlatformExportEntry> | null => {
  try {
    return unzip(entry.bytes).map((inner) => ({
      ...inner,
      name: nested ? `${entry.name}/${inner.name}` : inner.name,
    }));
  } catch {
    return null;
  }
};

/** Every file of the export, ZIPs (nested ones too) opened in place. */
export const filesOf = (
  entry: PlatformExportEntry,
  unzip: Unzip,
  reading: PlatformExportReading,
  nested: boolean
): Array<PlatformExportEntry> => {
  if (isSkipped(entry.name)) return [];
  if (!entry.name.toLowerCase().endsWith(".zip")) return [entry];
  const inner = expandArchive(entry, unzip, nested);
  if (inner) return inner.flatMap((c) => filesOf(c, unzip, reading, true));
  reading.unreadable.push({ name: entry.name, reason: "brokenArchive" });
  return [];
};
