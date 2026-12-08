import { useId } from "react";

import { useTranslate } from "../../../i18n/use-translate";
import type { RouteRecord } from "../../../types/route";
import { routeNameOf } from "./format-route";
import { RouteTerrain } from "./RouteTerrain";
import { useCurrentDescription } from "./use-current-description";

export type RouteCardProps = { route: RouteRecord };

const CARD_CLASS = "rounded-[16px] border border-edge-soft bg-surface p-4";

/** One Route: its name and what its terrain is at a glance. */
export function RouteCard({ route }: RouteCardProps) {
  const t = useTranslate("routes");
  const titleId = useId();
  const description = useCurrentDescription(route);

  return (
    <article aria-labelledby={titleId} className={CARD_CLASS}>
      <h2
        id={titleId}
        className="m-0 truncate text-[15px] font-semibold tracking-[-0.02em] text-ink-strong"
      >
        {routeNameOf(route.krd) ?? t("card.unnamed")}
      </h2>
      {description && (
        <RouteTerrain description={description} track={route.krd.track} />
      )}
    </article>
  );
}
