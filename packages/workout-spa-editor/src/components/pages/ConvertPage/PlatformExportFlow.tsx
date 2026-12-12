import { usePlatformExport } from "../../../hooks/bring/use-platform-export";
import { usePlatformExportImport } from "../../../hooks/bring/use-platform-export-import";
import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { PlatformExportChoice } from "./PlatformExportChoice";
import { PlatformExportPicker } from "./PlatformExportPicker";
import { PlatformExportReadingStatus } from "./PlatformExportReadingStatus";
import { PlatformExportSummary } from "./PlatformExportSummary";

const HEADING = "m-0 text-sm font-semibold text-ink-strong";

type PlatformExportFlowProps = { initialTarget: WorkoutFileFormat };

/**
 * Bring a Platform export: choose it, see what it holds and what could not
 * be read, then Convert only (nothing is kept in the browser) or Import
 * (every item kept on this device, on its Day).
 */
export function PlatformExportFlow({ initialTarget }: PlatformExportFlowProps) {
  const t = useTranslate("editor");
  const { state, read, convert } = usePlatformExport();
  const imports = usePlatformExportImport();
  const reading = "reading" in state ? state.reading : null;
  const busy =
    state.phase === "reading" ||
    state.phase === "converting" ||
    imports.state.phase === "importing";
  const readFiles = (files: ReadonlyArray<File>) => {
    imports.reset();
    void read(files);
  };

  return (
    <div className="flex flex-col gap-4" data-testid="platform-export-flow">
      <section className="flex flex-col gap-2">
        <h2 className={HEADING}>{t("bring.choose")}</h2>
        <PlatformExportPicker disabled={busy} onFiles={readFiles} />
        {state.phase === "reading" && (
          <PlatformExportReadingStatus progress={state.progress} />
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
        <PlatformExportChoice
          reading={reading}
          convertState={state}
          importState={imports.state}
          initialTarget={initialTarget}
          onConvert={convert}
          onImport={() => void imports.importAll(reading)}
        />
      )}
    </div>
  );
}
