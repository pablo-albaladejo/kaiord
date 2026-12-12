import type { ReadProgress } from "../../../application/bring/platform-export-types";
import { useTranslate } from "../../../i18n/use-translate";

type Props = { progress?: ReadProgress };

/** While a Platform export is read: how many files are read of the total. */
export function PlatformExportReadingStatus({ progress }: Props) {
  const t = useTranslate("editor");
  if (!progress || progress.total === 0) {
    return (
      <p role="status" className="m-0 text-sm text-ink-muted">
        {t("bring.reading")}
      </p>
    );
  }
  const label = t("bring.readingProgress", progress);
  return (
    <div role="status" className="flex flex-col gap-1 text-sm">
      <progress
        className="w-full"
        max={progress.total}
        value={progress.read}
        aria-label={label}
        data-testid="platform-export-read-progress"
      />
      <span className="text-ink-muted">{label}</span>
    </div>
  );
}
