import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button";
import { LossNotice } from "../../molecules/LossNotice/LossNotice";
import { useExportActivitiesCsv } from "./use-export-activities-csv";

/** Export every Activity to one CSV file, after its Loss notice. */
export const ActivitiesCsvSection: React.FC = () => {
  const t = useTranslate("settings");
  const csv = useExportActivitiesCsv();

  return (
    <div className="mb-4">
      <Button
        variant="secondary"
        size="sm"
        onClick={csv.start}
        disabled={!csv.ready}
      >
        {t("data.activitiesCsv")}
      </Button>
      <p className="mt-2 text-xs text-ink-muted">
        {t("data.activitiesCsvHint")}
      </p>
      <LossNotice
        pending={csv.pending}
        onConfirm={csv.confirm}
        onCancel={csv.cancel}
      />
    </div>
  );
};
