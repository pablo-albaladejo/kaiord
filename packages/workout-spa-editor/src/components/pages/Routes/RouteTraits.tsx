import type { TerrainTrait } from "@kaiord/core/route";
import type { Locale } from "@kaiord/i18n";
import { useId } from "react";

import { useActiveLocale } from "../../../i18n/LocaleProvider";
import type { Translate } from "../../../i18n/use-translate";
import { useTranslate } from "../../../i18n/use-translate";
import { formatRouteLength } from "./format-route";

export type RouteTraitsProps = { traits: TerrainTrait[] };

const HEADING_CLASS = "m-0 text-[12px] font-medium text-ink-muted";
const TRAIT_CLASS =
  "rounded-full border border-edge-soft px-2.5 py-0.5 text-[13px] text-ink-strong";

/** The athlete's word for a trait; a relief class keeps its own word. */
const nameOf = (trait: TerrainTrait, t: Translate): string =>
  trait.measure === undefined
    ? t(`relief.${trait.id}`)
    : t(`trait.${trait.id}`);

/** A count for tight turns, the longest Stretch for a kind of Stretch. */
const measureOf = (
  trait: TerrainTrait,
  t: Translate,
  locale: Locale
): string | undefined => {
  if (trait.measure === undefined) return undefined;
  if (trait.id === "tight_turns") {
    return new Intl.NumberFormat(locale).format(trait.measure);
  }
  return t("traits.longest", {
    length: formatRouteLength(trait.measure, locale),
  });
};

/** The Terrain traits of a Route, each with its measure when it has one. */
export function RouteTraits({ traits }: RouteTraitsProps) {
  const t = useTranslate("routes");
  const locale = useActiveLocale();
  const headingId = useId();
  if (traits.length === 0) return null;

  return (
    <section className="mt-4">
      <h3 id={headingId} className={HEADING_CLASS}>
        {t("traits.title")}
      </h3>
      <ul
        aria-labelledby={headingId}
        className="m-0 mt-1.5 flex list-none flex-wrap gap-1.5 p-0"
      >
        {traits.map((trait) => {
          const measure = measureOf(trait, t, locale);
          return (
            <li key={trait.id} className={TRAIT_CLASS}>
              {nameOf(trait, t)}
              {measure !== undefined && (
                <span className="text-ink-muted"> {measure}</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
