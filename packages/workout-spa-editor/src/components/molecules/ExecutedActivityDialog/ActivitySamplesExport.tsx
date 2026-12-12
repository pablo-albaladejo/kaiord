import type { KRD } from "@kaiord/core";

import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutRecord } from "../../../types/calendar-record";
import {
  hasActivitySamples,
  samplesCsvTakeTarget,
} from "../../../utils/samples-csv-take-target";
import { sanitizeFilename } from "../../../utils/save-workout.helpers";
import { LossNotice } from "../LossNotice/LossNotice";
import { useExportActivityFile } from "./use-export-activity-file";

export type ActivitySamplesExportProps = { workout: WorkoutRecord };

/**
 * Export an Activity's per-second samples to CSV, behind the Loss notice;
 * an Activity with no samples (summary only) has none.
 */
export function ActivitySamplesExport({ workout }: ActivitySamplesExportProps) {
  if (!workout.krd || !hasActivitySamples(workout.krd)) return null;
  return (
    <SamplesExportControl
      krd={workout.krd}
      name={`${workout.sport}_${workout.date}`}
    />
  );
}

function SamplesExportControl({ krd, name }: { krd: KRD; name: string }) {
  const t = useTranslate("coaching");
  const { exportFile, held, failed, confirm, cancel } = useExportActivityFile(
    krd,
    {
      target: samplesCsvTakeTarget,
      fileName: `${sanitizeFilename(name)}-samples.csv`,
      mime: "text/csv",
      failure: "export-samples-csv",
    }
  );
  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => void exportFile()}
        className="rounded border border-gray-300 px-3 py-1 text-sm dark:border-gray-600"
      >
        {t("executed.exportSamplesCsv")}
      </button>
      {failed && (
        <p role="alert" className="text-xs text-danger-text">
          {t("executed.exportSamplesCsvFailed")}
        </p>
      )}
      <LossNotice
        pending={held ? { notice: held.notice, format: "csv" } : null}
        onConfirm={confirm}
        onCancel={cancel}
      />
    </div>
  );
}
