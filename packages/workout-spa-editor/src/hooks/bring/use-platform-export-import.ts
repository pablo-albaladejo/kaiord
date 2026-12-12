import { useState } from "react";

import {
  importPlatformExport,
  type ImportPlatformExportResult,
  type ImportProgress,
} from "../../application/bring/import-platform-export";
import type { PlatformExportReading } from "../../application/bring/platform-export-types";
import { usePersistence } from "../../contexts/persistence-context";

export type PlatformExportImportState =
  | { phase: "idle" }
  | { phase: "importing"; progress: ImportProgress }
  | { phase: "imported"; result: ImportPlatformExportResult }
  | { phase: "noAthlete" }
  | { phase: "failed" };

/**
 * Bring, Import: keeps every item of a Platform export on the device, on
 * its Day, for the active athlete, reporting progress as it goes.
 */
export function usePlatformExportImport() {
  const persistence = usePersistence();
  const [state, setState] = useState<PlatformExportImportState>({
    phase: "idle",
  });

  const importAll = async (reading: PlatformExportReading) => {
    const total = reading.items.length;
    setState({ phase: "importing", progress: { done: 0, total } });
    try {
      const profileId = await persistence.profiles.getActiveId();
      if (!profileId) return setState({ phase: "noAthlete" });
      const result = await importPlatformExport(reading, {
        persistence,
        profileId,
        onProgress: (progress) => setState({ phase: "importing", progress }),
      });
      setState({ phase: "imported", result });
    } catch {
      setState({ phase: "failed" });
    }
  };

  const reset = () => setState({ phase: "idle" });

  return { state, importAll, reset };
}
