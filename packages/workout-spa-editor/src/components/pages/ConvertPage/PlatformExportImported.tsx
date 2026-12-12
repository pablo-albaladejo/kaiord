import type { ImportPlatformExportResult } from "../../../application/bring/import-platform-export";
import { useTranslate } from "../../../i18n/use-translate";

type PlatformExportImportedProps = { result: ImportPlatformExportResult };

const total = (counts: Record<string, number>) =>
  Object.values(counts).reduce((sum, n) => sum + n, 0);

/** What Import kept, what was already there, and what it could not keep. */
export function PlatformExportImported({
  result,
}: PlatformExportImportedProps) {
  const t = useTranslate("editor");
  const already = total(result.alreadyKept);

  return (
    <div className="flex flex-col gap-1" data-testid="platform-export-imported">
      <p role="status" className="m-0 text-ink-strong">
        {t("bring.imported", { count: total(result.kept) })}
      </p>
      {already > 0 && (
        <p className="m-0 text-ink-muted">
          {t("bring.alreadyKept", { count: already })}
        </p>
      )}
      {result.notKept.length > 0 && (
        <details data-testid="platform-export-not-kept">
          <summary className="cursor-pointer font-medium text-ink-strong">
            {t("bring.notKeptHeading", { count: result.notKept.length })}
          </summary>
          <ul className="m-0 mt-1 flex flex-col gap-1 pl-4">
            {result.notKept.map((name) => (
              <li key={name} className="break-all font-mono text-xs">
                {name}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
