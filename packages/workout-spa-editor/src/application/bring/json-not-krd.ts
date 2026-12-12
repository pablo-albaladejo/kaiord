import type { PlatformExportEntry } from "./platform-export-types";

const looksLikeKrd = (data: unknown) =>
  typeof data === "object" &&
  data !== null &&
  !Array.isArray(data) &&
  "version" in data &&
  "type" in data;

/**
 * A JSON file that does not even look like KRD: a Platform's own JSON, such
 * as the health summaries Garmin keeps in JSON. Kaiord reads health records
 * from FIT files only, so these are listed as not read, with their reason.
 */
export const isJsonNotKrd = (entry: PlatformExportEntry): boolean => {
  if (!entry.name.toLowerCase().endsWith(".json")) return false;
  try {
    return !looksLikeKrd(JSON.parse(new TextDecoder().decode(entry.bytes)));
  } catch {
    return false;
  }
};
