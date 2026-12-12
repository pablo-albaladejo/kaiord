import type { KRD } from "@kaiord/core";

import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutRecord } from "../../../types/calendar-record";
import { hasActivityTrack } from "../../../utils/gpx-take-target";
import { LossNotice } from "../LossNotice/LossNotice";
import { useExportActivityGpx } from "./use-export-activity-gpx";

export type ActivityGpxExportProps = { workout: WorkoutRecord };

/**
 * Export to GPX for an Activity with a track, behind the Loss notice; an
 * Activity with no track (no recorded KRD, or no positioned sample) has none.
 */
export function ActivityGpxExport({ workout }: ActivityGpxExportProps) {
  if (!workout.krd || !hasActivityTrack(workout.krd)) return null;
  return (
    <GpxExportControl
      krd={workout.krd}
      name={`${workout.sport}_${workout.date}`}
    />
  );
}

function GpxExportControl({ krd, name }: { krd: KRD; name: string }) {
  const t = useTranslate("coaching");
  const { exportGpx, held, failed, confirm, cancel } = useExportActivityGpx(
    krd,
    name
  );
  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={() => void exportGpx()}
        className="rounded border border-gray-300 px-3 py-1 text-sm dark:border-gray-600"
      >
        {t("executed.exportGpx")}
      </button>
      {failed && (
        <p role="alert" className="text-xs text-danger-text">
          {t("executed.exportGpxFailed")}
        </p>
      )}
      <LossNotice
        pending={held ? { notice: held.notice, format: "gpx" } : null}
        onConfirm={confirm}
        onCancel={cancel}
      />
    </div>
  );
}
