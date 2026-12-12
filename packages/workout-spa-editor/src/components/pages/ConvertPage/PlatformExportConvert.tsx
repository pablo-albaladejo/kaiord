import { useState } from "react";

import { useTranslate } from "../../../i18n/use-translate";
import { CONVERT_TARGETS } from "../../../routing/convert-params";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { Button } from "../../atoms/Button/Button";
import { formatLabel } from "./format-labels";

const SELECT_CLASS =
  "rounded-md border border-edge bg-surface px-3 py-2 text-sm text-ink-strong";

type PlatformExportConvertProps = {
  initialTarget: WorkoutFileFormat;
  busy: boolean;
  disabled: boolean;
  onConvert: (format: WorkoutFileFormat) => void;
};

/** Pick the target format, then Convert only. */
export function PlatformExportConvert({
  initialTarget,
  busy,
  disabled,
  onConvert,
}: PlatformExportConvertProps) {
  const t = useTranslate("editor");
  const [target, setTarget] = useState(initialTarget);

  return (
    <div className="flex flex-wrap items-end gap-2">
      <label
        htmlFor="platform-export-target"
        className="flex flex-col gap-1 text-sm"
      >
        <span className="font-medium text-ink-strong">{t("convert.to")}</span>
        <select
          id="platform-export-target"
          value={target}
          onChange={(e) => setTarget(e.target.value as WorkoutFileFormat)}
          className={SELECT_CLASS}
        >
          {CONVERT_TARGETS.map((format) => (
            <option key={format} value={format}>
              {formatLabel(format)}
            </option>
          ))}
        </select>
      </label>
      <Button
        variant="cta"
        size="sm"
        loading={busy}
        disabled={disabled}
        onClick={() => onConvert(target)}
        data-testid="platform-export-convert-only"
      >
        {t("bring.convertOnly")}
      </Button>
    </div>
  );
}
