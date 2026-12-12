import type { LossReport } from "@kaiord/core";
import { useCallback, useState } from "react";

import { csvExport } from "../../../application/take/csv/csv-export";
import type { TakeFile } from "../../../application/take/take";
import { useSnapshotSource } from "../../../contexts/sync-context";
import { useToastContext } from "../../../contexts/ToastContext";
import { downloadArchive } from "../../../hooks/bring/download-archive";
import { useTranslate } from "../../../i18n/use-translate";
import { loadCsv } from "../../../utils/load-csv";

/** An Export written but held until the athlete confirms its Loss notice. */
export type PendingCsv = {
  notice: LossReport;
  format: "csv";
  files: ReadonlyArray<TakeFile>;
};

const deliver = (files: ReadonlyArray<TakeFile>) =>
  downloadArchive(
    files,
    `kaiord-csv-${new Date().toISOString().slice(0, 10)}.zip`
  );

/**
 * Exports every kind to CSV, one file per kind in one ZIP, through the
 * Take use case. When CSV drops something, the files are held as
 * `pending` for the Loss notice and handed over only on `confirm`.
 */
export function useExportCsv() {
  const t = useTranslate("settings");
  const toast = useToastContext();
  const { snapshotPort } = useSnapshotSource();
  const [pending, setPending] = useState<PendingCsv | null>(null);

  const start = useCallback(async () => {
    try {
      const { files, lossNotice } = await csvExport({
        port: snapshotPort,
        csv: await loadCsv(),
      });
      if (lossNotice.items.length === 0) await deliver(files);
      else setPending({ notice: lossNotice, format: "csv", files });
    } catch {
      toast.error(t("data.csvFailed"));
    }
  }, [snapshotPort, toast, t]);

  const confirm = useCallback(async () => {
    setPending(null);
    if (pending) await deliver(pending.files);
  }, [pending]);

  const cancel = useCallback(() => setPending(null), []);

  return { start, pending, confirm, cancel };
}
