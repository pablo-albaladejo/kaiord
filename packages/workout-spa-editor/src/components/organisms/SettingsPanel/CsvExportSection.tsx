import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button";
import { LossNotice } from "../../molecules/LossNotice/LossNotice";
import { KindsAndDaysDisclosure } from "./KindsAndDaysDisclosure";
import { useExportCsv } from "./use-export-csv";

/** Export to CSV, every kind or the chosen kinds and Days, after its Loss notice. */
export const CsvExportSection: React.FC = () => {
  const t = useTranslate("settings");
  const csv = useExportCsv();

  return (
    <div className="mb-4">
      <Button variant="secondary" size="sm" onClick={() => void csv.start()}>
        {t("data.csv")}
      </Button>
      <p className="mb-3 mt-2 text-xs text-ink-muted">{t("data.csvHint")}</p>
      <KindsAndDaysDisclosure
        summary={t("data.csvChoose")}
        actionLabel={t("data.csvExportSelection")}
        onExport={(selection) => void csv.start(selection)}
      />
      <LossNotice
        pending={csv.pending}
        onConfirm={() => void csv.confirm()}
        onCancel={csv.cancel}
      />
    </div>
  );
};
