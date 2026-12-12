import { useCallback } from "react";

import type { FullExportInput } from "../../../application/take/full-export";
import { fullExport } from "../../../application/take/full-export";
import { useSnapshotSource } from "../../../contexts/sync-context";
import { useToastContext } from "../../../contexts/ToastContext";
import { downloadArchive } from "../../../hooks/bring/download-archive";
import { useTranslate } from "../../../i18n/use-translate";

export type FullExportSelection = Pick<FullExportInput, "kinds" | "range">;

const zipName = (now: Date): string =>
  `kaiord-full-export-${now.toISOString().slice(0, 10)}.zip`;

/**
 * Takes the athlete's data as KRD in one ZIP: everything by default, or the
 * chosen kinds and Days. A Full export never holds for a Loss notice.
 */
export function useFullExport(): (
  selection?: FullExportSelection
) => Promise<void> {
  const t = useTranslate("settings");
  const { snapshotPort } = useSnapshotSource();
  const toast = useToastContext();

  return useCallback(
    async (selection = {}) => {
      try {
        const { files } = await fullExport({
          port: snapshotPort,
          ...selection,
        });
        await downloadArchive(files, zipName(new Date()));
      } catch {
        toast.error(t("fullExport.failed"));
      }
    },
    [snapshotPort, toast, t]
  );
}
