import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button";
import { FullExportChoice } from "./FullExportChoice";
import { useFullExport } from "./use-full-export";

const HEADING_CLASS = "mb-3 text-sm font-semibold text-ink-body";

/** Full export in one action, and a partial one by kinds and Days. */
export const FullExportSection: React.FC = () => {
  const t = useTranslate("settings");
  const run = useFullExport();

  return (
    <section>
      <h3 className={HEADING_CLASS}>{t("fullExport.title")}</h3>
      <Button variant="secondary" size="sm" onClick={() => run()}>
        {t("fullExport.action")}
      </Button>
      <p className="mb-3 mt-2 text-xs text-ink-muted">{t("fullExport.hint")}</p>
      <details className="text-sm text-ink-body">
        <summary className="cursor-pointer">{t("fullExport.choose")}</summary>
        <FullExportChoice onExport={run} />
      </details>
    </section>
  );
};
