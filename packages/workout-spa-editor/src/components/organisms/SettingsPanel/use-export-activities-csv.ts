import type { LossReport } from "@kaiord/core";
import { useCallback, useState } from "react";

import { selectActivities } from "../../../application/take/select-activities";
import { take, type TakeFile } from "../../../application/take/take";
import { usePersistence } from "../../../contexts/persistence-context";
import { useToastContext } from "../../../contexts/ToastContext";
import { useActiveProfileLive } from "../../../hooks/use-active-profile-live";
import { useTranslate } from "../../../i18n/use-translate";
import { activitiesCsvTakeTarget } from "../../../utils/activities-csv-take-target";
import { triggerDownload } from "../../../utils/save-workout.helpers";

/** An Export written but held until the athlete confirms its Loss notice. */
export type PendingCsv = { notice: LossReport; format: "csv"; file: TakeFile };

const deliver = (file: TakeFile) =>
  triggerDownload(new TextDecoder().decode(file.bytes), file.name, {
    type: "text/csv",
  });

/**
 * Exports the active profile's Activities to CSV through the Take use
 * case. When CSV drops something, the file is held as `pending` for the
 * Loss notice and handed over only on `confirm`.
 */
export function useExportActivitiesCsv() {
  const t = useTranslate("settings");
  const toast = useToastContext();
  const persistence = usePersistence();
  const profileId = useActiveProfileLive()?.id ?? null;
  const [pending, setPending] = useState<PendingCsv | null>(null);

  const start = useCallback(async () => {
    if (!profileId) return;
    try {
      const selection = await selectActivities(
        persistence.activities,
        profileId
      );
      const { files, lossNotice } = await take(
        selection,
        await activitiesCsvTakeTarget()
      );
      const [file] = files;
      if (!file) return;
      if (lossNotice.items.length === 0) deliver(file);
      else setPending({ notice: lossNotice, format: "csv", file });
    } catch {
      toast.error(t("data.activitiesCsvFailed"));
    }
  }, [profileId, persistence, toast, t]);

  const confirm = useCallback(() => {
    if (pending) deliver(pending.file);
    setPending(null);
  }, [pending]);

  const cancel = useCallback(() => setPending(null), []);

  return { start, pending, confirm, cancel, ready: profileId !== null };
}
