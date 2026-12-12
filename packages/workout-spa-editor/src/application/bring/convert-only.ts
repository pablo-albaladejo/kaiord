import type { KRD } from "../../types/krd";
import type { WorkoutFileFormat } from "../../utils/file-format-detector";
import { getFileExtension } from "../../utils/file-format-metadata";
import type { PlatformExportReading } from "./platform-export-types";

export type ConvertedFile = { name: string; bytes: Uint8Array };

export type ConvertOnlyResult = {
  files: Array<ConvertedFile>;
  /** Items the chosen format cannot hold, by their path in the export. */
  notConverted: Array<string>;
};

export type ConvertOnlyDeps = {
  write: (krd: KRD, format: WorkoutFileFormat) => Promise<Uint8Array>;
};

const baseName = (path: string) =>
  (path.split("/").pop() ?? path).replace(/\.[^.]*$/, "") || "item";

const uniqueName = (taken: Set<string>, base: string, ext: string) => {
  let name = `${base}.${ext}`;
  for (let n = 2; taken.has(name); n += 1) name = `${base}-${n}.${ext}`;
  taken.add(name);
  return name;
};

/**
 * Convert only: every item read from a Platform export comes out as a file
 * of the chosen format, and nothing is kept. An item the format cannot hold
 * is listed instead of failing the run.
 */
export const convertOnly = async (
  reading: PlatformExportReading,
  format: WorkoutFileFormat,
  deps: ConvertOnlyDeps
): Promise<ConvertOnlyResult> => {
  const result: ConvertOnlyResult = { files: [], notConverted: [] };
  const taken = new Set<string>();
  const ext = getFileExtension(format);
  for (const item of reading.items) {
    try {
      const bytes = await deps.write(item.krd, format);
      result.files.push({
        name: uniqueName(taken, baseName(item.name), ext),
        bytes,
      });
    } catch {
      result.notConverted.push(item.name);
    }
  }
  return result;
};
