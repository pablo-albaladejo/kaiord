import { type HealthFileType, healthFileTypes } from "@kaiord/core";

import { useTranslate } from "../../../i18n/use-translate";

type PlatformExportHealthKindsProps = {
  counts: Record<HealthFileType, number>;
};

/** The health records of an export, per health kind it holds. */
export function PlatformExportHealthKinds({
  counts,
}: PlatformExportHealthKindsProps) {
  const t = useTranslate("editor");
  const held = healthFileTypes.filter((kind) => counts[kind] > 0);
  if (held.length === 0) return null;

  return (
    <ul
      className="m-0 mt-1 flex list-none flex-col gap-1 pl-4 text-ink-muted"
      data-testid="platform-export-health-kinds"
    >
      {held.map((kind) => (
        <li key={kind}>
          {t(`bring.healthKinds.${kind}`, { count: counts[kind] })}
        </li>
      ))}
    </ul>
  );
}
