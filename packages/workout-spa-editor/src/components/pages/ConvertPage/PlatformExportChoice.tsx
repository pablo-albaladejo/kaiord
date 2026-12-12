import type { PlatformExportReading } from "../../../application/bring/platform-export-types";
import type { PlatformExportState } from "../../../hooks/bring/use-platform-export";
import type { PlatformExportImportState } from "../../../hooks/bring/use-platform-export-import";
import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { PlatformExportConvert } from "./PlatformExportConvert";
import { PlatformExportImport } from "./PlatformExportImport";
import { PlatformExportResult } from "./PlatformExportResult";

type PlatformExportChoiceProps = {
  reading: PlatformExportReading;
  convertState: PlatformExportState;
  importState: PlatformExportImportState;
  initialTarget: WorkoutFileFormat;
  onConvert: (format: WorkoutFileFormat) => void;
  onImport: () => void;
};

/**
 * Before anything is kept, the athlete chooses: Convert only (nothing stays
 * in the browser) or Import (every item kept on this device, on its Day).
 */
export function PlatformExportChoice({
  reading,
  convertState,
  importState,
  initialTarget,
  onConvert,
  onImport,
}: PlatformExportChoiceProps) {
  const t = useTranslate("editor");
  const converting = convertState.phase === "converting";
  const importing = importState.phase === "importing";
  const disabled = reading.items.length === 0 || converting || importing;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-sm font-semibold text-ink-strong">
        {t("bring.chooseWhere")}
      </h2>
      <p className="m-0 text-sm text-ink-muted">{t("bring.chooseWhereHint")}</p>
      <PlatformExportConvert
        initialTarget={initialTarget}
        busy={converting}
        disabled={disabled}
        onConvert={onConvert}
      />
      {convertState.phase === "converted" && (
        <PlatformExportResult
          result={convertState.result}
          format={convertState.format}
        />
      )}
      <PlatformExportImport
        state={importState}
        disabled={disabled}
        onImport={onImport}
      />
    </section>
  );
}
