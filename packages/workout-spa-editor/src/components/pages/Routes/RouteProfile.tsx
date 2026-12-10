import type { RouteStretch } from "@kaiord/core/route";
import { useId, useMemo } from "react";

import { useActiveLocale } from "../../../i18n/LocaleProvider";
import { useTranslate } from "../../../i18n/use-translate";
import { formatRouteGain } from "./format-route";
import {
  PROFILE_HEIGHT,
  PROFILE_WIDTH,
  routeProfileGeometry,
  type RouteTrack,
} from "./route-profile-geometry";
import { RouteProfileMarks } from "./RouteProfileMarks";

export type RouteProfileProps = {
  track: RouteTrack | undefined;
  stretches: RouteStretch[];
  /** The id of the table that lists the same Stretches as text. */
  stretchesId: string;
};

const LABEL_CLASS = "text-[11px] tabular-nums text-ink-muted";
const BASELINE = `${PROFILE_WIDTH},${PROFILE_HEIGHT} 0,${PROFILE_HEIGHT}`;

/**
 * A Route's altitude against its distance, with its Stretches marked.
 * Drawn in the App's neutral inks: the five hues mean training zones, and
 * a climb is not one. The marks are not the only way to know the
 * Stretches: the profile points at the table that lists them.
 */
export function RouteProfile(props: RouteProfileProps) {
  const { track, stretches, stretchesId } = props;
  const t = useTranslate("routes");
  const locale = useActiveLocale();
  const noteId = useId();
  const geometry = useMemo(() => routeProfileGeometry(track), [track]);
  if (!geometry) return null;
  const marked = stretches.length > 0;

  return (
    <figure className="m-0 mt-4 flex gap-2">
      <div className="flex flex-col justify-between">
        <span className={LABEL_CLASS}>
          {formatRouteGain(geometry.highest, locale)}
        </span>
        <span className={LABEL_CLASS}>
          {formatRouteGain(geometry.lowest, locale)}
        </span>
      </div>
      <svg
        role="img"
        aria-label={t("profile.title")}
        aria-describedby={marked ? noteId : undefined}
        aria-details={marked ? stretchesId : undefined}
        viewBox={`0 0 ${PROFILE_WIDTH} ${PROFILE_HEIGHT}`}
        preserveAspectRatio="none"
        className="h-24 min-w-0 flex-1 border-b border-edge"
      >
        <RouteProfileMarks stretches={stretches} xOf={geometry.xOf} />
        <polygon
          points={`${geometry.line} ${BASELINE}`}
          className="fill-ink-strong"
          fillOpacity={0.08}
        />
        <polyline
          points={geometry.line}
          fill="none"
          className="stroke-ink-strong"
          strokeWidth={1.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {marked && (
        <p id={noteId} className="sr-only">
          {t("profile.stretches")}
        </p>
      )}
    </figure>
  );
}
