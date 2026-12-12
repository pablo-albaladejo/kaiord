import type { ConvertOnlyResult } from "../../../application/bring/convert-only";
import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { formatLabel } from "./format-labels";

type PlatformExportResultProps = {
  result: ConvertOnlyResult;
  format: WorkoutFileFormat;
};

/** What came out, and what the chosen format could not hold. */
export function PlatformExportResult({
  result,
  format,
}: PlatformExportResultProps) {
  const t = useTranslate("editor");
  const to = formatLabel(format);

  return (
    <div
      className="flex flex-col gap-2 text-sm"
      data-testid="platform-export-result"
    >
      <p role="status" className="m-0 text-ink-strong">
        {t("bring.converted", { count: result.files.length, to })}
      </p>
      {result.notConverted.length > 0 && (
        <details
          className="text-sm"
          data-testid="platform-export-not-converted"
        >
          <summary className="cursor-pointer font-medium text-ink-strong">
            {t("bring.notConvertedHeading", {
              count: result.notConverted.length,
              to,
            })}
          </summary>
          <ul className="m-0 mt-1 flex flex-col gap-1 pl-4">
            {result.notConverted.map((name) => (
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
