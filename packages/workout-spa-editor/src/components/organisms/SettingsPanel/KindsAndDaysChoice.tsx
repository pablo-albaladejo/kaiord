import { useState } from "react";

import {
  type DayRange,
  FULL_EXPORT_KINDS,
  type FullExportKind,
} from "../../../application/take/full-export-kinds";
import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button";
/** The kinds and the range of Days a partial Export keeps. */
export type KindsAndDays = {
  kinds?: ReadonlyArray<FullExportKind>;
  range?: DayRange;
};

type Props = {
  onExport: (selection: KindsAndDays) => void;
  actionLabel: string;
};

const toggle = (kinds: FullExportKind[], kind: FullExportKind) =>
  kinds.includes(kind) ? kinds.filter((k) => k !== kind) : [...kinds, kind];

/** Picks the kinds and the range of Days of a partial Export. */
export const KindsAndDaysChoice: React.FC<Props> = ({
  onExport,
  actionLabel,
}) => {
  const t = useTranslate("settings");
  const [kinds, setKinds] = useState<FullExportKind[]>([...FULL_EXPORT_KINDS]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const range = from && to ? { from, to } : undefined;

  return (
    <div className="mt-2 space-y-2">
      <fieldset className="flex flex-wrap gap-3">
        <legend className="sr-only">{t("fullExport.kindsLabel")}</legend>
        {FULL_EXPORT_KINDS.map((kind) => (
          <label key={kind} className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={kinds.includes(kind)}
              onChange={() => setKinds(toggle(kinds, kind))}
            />
            {t(`fullExport.kinds.${kind}`)}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-3">
        <label className="flex items-center gap-1">
          {t("fullExport.from")}
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label className="flex items-center gap-1">
          {t("fullExport.to")}
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
      </div>
      <Button
        variant="secondary"
        size="sm"
        disabled={kinds.length === 0}
        onClick={() => onExport({ kinds, range })}
      >
        {actionLabel}
      </Button>
    </div>
  );
};
