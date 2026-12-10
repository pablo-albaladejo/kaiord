import type { RouteStretch } from "@kaiord/core/route";
import { useId } from "react";

import { useActiveLocale } from "../../../i18n/LocaleProvider";
import { useTranslate } from "../../../i18n/use-translate";
import { formatRouteGradient, formatRouteLength } from "./format-route";

export type RouteStretchesProps = {
  stretches: RouteStretch[];
  /** The table's id, for whatever points at these Stretches as text. */
  tableId?: string;
};

const HEADING_CLASS = "m-0 text-[12px] font-medium text-ink-muted";
const HEAD_CELL_CLASS = "py-1 pr-3 text-left font-normal text-ink-muted";
const CELL_CLASS = "py-1 pr-3 tabular-nums text-ink-strong";
const COLUMNS = ["name", "start", "length", "gradient"] as const;

/** The Stretches of a Route, in Route order, as text. */
export function RouteStretches({ stretches, tableId }: RouteStretchesProps) {
  const t = useTranslate("routes");
  const locale = useActiveLocale();
  const headingId = useId();
  if (stretches.length === 0) return null;

  return (
    <section className="mt-4">
      <h3 id={headingId} className={HEADING_CLASS}>
        {t("stretches.title")}
      </h3>
      <div className="overflow-x-auto">
        <table
          id={tableId}
          aria-labelledby={headingId}
          className="mt-1 w-full border-collapse text-[13px]"
        >
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} scope="col" className={HEAD_CELL_CLASS}>
                  {t(`stretches.${column}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stretches.map((stretch, index) => (
              <tr
                key={`${index}:${stretch.kind}:${stretch.start}`}
                className="border-t border-edge-soft"
              >
                <td className={CELL_CLASS}>{t(`trait.${stretch.kind}`)}</td>
                <td className={CELL_CLASS}>
                  {formatRouteLength(stretch.start, locale)}
                </td>
                <td className={CELL_CLASS}>
                  {formatRouteLength(stretch.length, locale)}
                </td>
                <td className={CELL_CLASS}>
                  {formatRouteGradient(stretch.averageGradient, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
