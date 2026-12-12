import { usePlatformExport } from "../../../hooks/bring/use-platform-export";
import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { PlatformExportConvert } from "./PlatformExportConvert";
import { PlatformExportPicker } from "./PlatformExportPicker";
import { PlatformExportResult } from "./PlatformExportResult";
import { PlatformExportSummary } from "./PlatformExportSummary";

const HEADING = "m-0 text-sm font-semibold text-ink-strong";

type PlatformExportFlowProps = { initialTarget: WorkoutFileFormat };

/**
 * Bring a Platform export, Convert only: choose it, see what it holds and
 * what could not be read, then convert. Nothing is kept in the browser.
 */
export function PlatformExportFlow({ initialTarget }: PlatformExportFlowProps) {
  const t = useTranslate("editor");
  const { state, read, convert } = usePlatformExport();
  const reading = "reading" in state ? state.reading : null;
  const busy = state.phase === "reading" || state.phase === "converting";

  return (
    <div className="flex flex-col gap-4" data-testid="platform-export-flow">
      <section className="flex flex-col gap-2">
        <h2 className={HEADING}>{t("bring.choose")}</h2>
        <PlatformExportPicker disabled={busy} onFiles={read} />
        {state.phase === "reading" && (
          <p role="status" className="m-0 text-sm text-ink-muted">
            {t("bring.reading")}
          </p>
        )}
        {state.phase === "failed" && (
          <p role="alert" className="m-0 text-sm text-danger-text">
            {t("bring.failed")}
          </p>
        )}
      </section>
      {reading && (
        <section className="flex flex-col gap-2">
          <h2 className={HEADING}>{t("bring.found")}</h2>
          <PlatformExportSummary reading={reading} />
        </section>
      )}
      {reading && (
        <section className="flex flex-col gap-2">
          <h2 className={HEADING}>{t("bring.convertHeading")}</h2>
          <PlatformExportConvert
            initialTarget={initialTarget}
            busy={state.phase === "converting"}
            disabled={reading.items.length === 0}
            onConvert={convert}
          />
          {state.phase === "converted" && (
            <PlatformExportResult result={state.result} format={state.format} />
          )}
        </section>
      )}
    </div>
  );
}
