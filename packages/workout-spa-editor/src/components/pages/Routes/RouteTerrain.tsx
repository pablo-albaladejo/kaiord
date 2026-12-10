import type { RouteDescription } from "@kaiord/core/route";
import { useId } from "react";

import { useActiveLocale } from "../../../i18n/LocaleProvider";
import { useTranslate } from "../../../i18n/use-translate";
import { formatRouteDistance, formatRouteGain } from "./format-route";
import type { RouteTrack } from "./route-profile-geometry";
import { RouteProfile } from "./RouteProfile";
import { RouteStretches } from "./RouteStretches";
import { RouteTraits } from "./RouteTraits";

export type RouteTerrainProps = {
  description: RouteDescription;
  /** The path the description was worked out from, for the profile. */
  track?: RouteTrack;
};

type Fact = { label: string; value: string };

/**
 * What a Route's description says: its figures, its Terrain traits and its
 * Stretches. A Route whose relief is unknown says so, where a missing
 * climb would otherwise read as a flat road.
 */
export function RouteTerrain({ description, track }: RouteTerrainProps) {
  const t = useTranslate("routes");
  const locale = useActiveLocale();
  const stretchesId = useId();
  const { distance, shape, relief, traits, stretches } = description;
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
    <>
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
      {relief.status === "unknown" && (
        <p className="m-0 mt-3 text-[13px] text-ink-muted">
          {t("card.noRelief")}
        </p>
      )}
      {relief.status === "known" && (
        <RouteProfile
          track={track}
          stretches={stretches}
          stretchesId={stretchesId}
        />
      )}
      <RouteTraits traits={traits} />
      <RouteStretches stretches={stretches} tableId={stretchesId} />
    </>
  );
}
