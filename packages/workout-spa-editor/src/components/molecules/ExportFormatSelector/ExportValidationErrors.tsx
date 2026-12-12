import { useTranslate } from "../../../i18n/use-translate";
import type { ValidationError } from "../../../types/krd";

type ExportValidationErrorsProps = {
  readonly validationErrors: readonly ValidationError[];
};

/** Why a workout cannot be exported at all, below the format selector. */
export function ExportValidationErrors({
  validationErrors,
}: ExportValidationErrorsProps) {
  const t = useTranslate("editor");

  return (
    <>
      {validationErrors.length > 0 && (
        <div className="mt-2 p-3 bg-danger-bg border border-danger-border rounded-lg">
          <p className="text-sm font-semibold text-danger-text mb-1">
            {t("exportFormat.cannotExport")}
          </p>
          <ul className="text-sm text-danger-text list-disc list-inside">
            {validationErrors.map((error) => {
              const errorKey = error.path.join(".") || error.message;
              return (
                <li key={errorKey}>
                  {error.path.join(".")}: {error.message}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
