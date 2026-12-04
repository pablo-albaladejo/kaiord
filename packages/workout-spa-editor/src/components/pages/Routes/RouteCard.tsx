import { useId } from "react";

import { useActiveLocale } from "../../../i18n/LocaleProvider";
import { useTranslate } from "../../../i18n/use-translate";
import type { RouteRecord } from "../../../types/route";
import {
  formatRouteDistance,
  formatRouteGain,
  routeNameOf,
} from "./format-route";

export type RouteCardProps = { route: RouteRecord };

type Fact = { label: string; value: string };

const CARD_CLASS = "rounded-[16px] border border-edge-soft bg-surface p-4";

/** One Route: its name and what its terrain is at a glance. */
export function RouteCard({ route }: RouteCardProps) {
  const t = useTranslate("routes");
  const locale = useActiveLocale();
  const titleId = useId();
  const { distance, shape, relief } = route.description;
  const facts: Fact[] = [
    { label: t("card.distance"), value: formatRouteDistance(distance, locale) },
    { label: t("card.shape"), value: t(`shape.${shape}`) },
  ];
  if (relief.status === "known") {
    facts.push(
      { label: t("card.gain"), value: formatRouteGain(relief.gain, locale) },
      { label: t("card.relief"), value: t(`relief.${relief.class}`) }
    );
  }

  return (
    <article aria-labelledby={titleId} className={CARD_CLASS}>
      <h2
        id={titleId}
        className="m-0 truncate text-[15px] font-semibold tracking-[-0.02em] text-ink-strong"
      >
        {routeNameOf(route.krd) ?? t("card.unnamed")}
      </h2>
      <dl className="m-0 mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-[12px] text-ink-muted">{fact.label}</dt>
            <dd className="m-0 text-[14px] font-medium tabular-nums text-ink-strong">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
