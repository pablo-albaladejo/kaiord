import type {
  BringKind,
  PlatformExportReading,
} from "../../../application/bring/platform-export-types";
import { useTranslate } from "../../../i18n/use-translate";
import { PlatformExportHealthKinds } from "./PlatformExportHealthKinds";

const KINDS: ReadonlyArray<BringKind> = ["workout", "activity", "health"];

type PlatformExportSummaryProps = { reading: PlatformExportReading };

/** How many items of each kind the export holds, and what it could not read. */
export function PlatformExportSummary({ reading }: PlatformExportSummaryProps) {
  const t = useTranslate("editor");
  const { countsByKind, countsByHealthKind, unreadable } = reading;

  return (
    <div className="flex flex-col gap-2" data-testid="platform-export-summary">
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
        {KINDS.map((kind) => (
          <li key={kind} data-testid={`platform-export-count-${kind}`}>
            {t(`bring.kinds.${kind}`, { count: countsByKind[kind] })}
            {kind === "health" && (
              <PlatformExportHealthKinds counts={countsByHealthKind} />
            )}
          </li>
        ))}
      </ul>
      {unreadable.length === 0 ? (
        <p className="m-0 text-sm text-ink-muted">{t("bring.allRead")}</p>
      ) : (
        <details
          open
          className="text-sm"
          data-testid="platform-export-unreadable"
        >
          <summary className="cursor-pointer font-medium text-ink-strong">
            {t("bring.unreadableHeading", { count: unreadable.length })}
          </summary>
          <ul className="m-0 mt-1 flex flex-col gap-1 pl-4">
            {unreadable.map((file) => (
              <li key={file.name}>
                <span className="break-all font-mono text-xs">{file.name}</span>{" "}
                <span className="text-ink-muted">
                  {t(`bring.reasons.${file.reason}`)}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
