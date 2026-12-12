import type { PlatformExportImportState } from "../../../hooks/bring/use-platform-export-import";
import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button/Button";
import { PlatformExportImported } from "./PlatformExportImported";

type PlatformExportImportProps = {
  state: PlatformExportImportState;
  disabled: boolean;
  onImport: () => void;
};

/** Import: keep every item on this device, on its Day, with progress. */
export function PlatformExportImport({
  state,
  disabled,
  onImport,
}: PlatformExportImportProps) {
  const t = useTranslate("editor");
  const progress = state.phase === "importing" ? state.progress : null;

  return (
    <div className="flex flex-col gap-2 text-sm">
      <div>
        <Button
          variant="secondary"
          size="sm"
          loading={progress !== null}
          disabled={disabled}
          onClick={onImport}
          data-testid="platform-export-import"
        >
          {t("bring.import")}
        </Button>
      </div>
      {progress && (
        <div className="flex flex-col gap-1" role="status">
          <progress
            className="w-full"
            max={progress.total}
            value={progress.done}
            aria-label={t("bring.importing", progress)}
            data-testid="platform-export-import-progress"
          />
          <span className="text-ink-muted">
            {t("bring.importing", progress)}
          </span>
        </div>
      )}
      {state.phase === "imported" && (
        <PlatformExportImported result={state.result} />
      )}
      {(state.phase === "noAthlete" || state.phase === "failed") && (
        <p role="alert" className="m-0 text-danger-text">
          {t(
            state.phase === "noAthlete"
              ? "bring.noAthlete"
              : "bring.importFailed"
          )}
        </p>
      )}
    </div>
  );
}
