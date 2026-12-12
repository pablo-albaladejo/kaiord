import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button";
import { LossNotice } from "../../molecules/LossNotice/LossNotice";
import { useExportCsv } from "./use-export-csv";

/** Export every kind to CSV, one file per kind, after its Loss notice. */
export const CsvExportSection: React.FC = () => {
  const t = useTranslate("settings");
  const csv = useExportCsv();

  return (
    <div className="mb-4">
      <Button variant="secondary" size="sm" onClick={csv.start}>
        {t("data.csv")}
      </Button>
      <p className="mt-2 text-xs text-ink-muted">{t("data.csvHint")}</p>
      <LossNotice
        pending={csv.pending}
        onConfirm={() => void csv.confirm()}
        onCancel={csv.cancel}
      />
    </div>
  );
};
