import type { RouteStretch, StretchKind } from "@kaiord/core/route";

import { PROFILE_HEIGHT } from "./route-profile-geometry";

export type RouteProfileMarksProps = {
  stretches: RouteStretch[];
  xOf: (meters: number) => number;
};

/**
 * Stretches are told apart by lightness, never by hue: the five hues mean
 * training zones. The steeper a kind, the stronger its band.
 */
const BAND_OPACITY: Record<StretchKind, number> = {
  sustained_climb: 0.3,
  sustained_descent: 0.3,
  short_climb: 0.2,
  gentle_grade: 0.1,
};

/** The band alone is too faint to be read; the bar under it is not. */
const BAR_HEIGHT = 8;

/** One band per Stretch, laid behind the line where the Stretch falls. */
export function RouteProfileMarks({ stretches, xOf }: RouteProfileMarksProps) {
  return (
    <g className="fill-ink-muted">
      {stretches.map((stretch, index) => {
        const x = xOf(stretch.start);
        const width = xOf(stretch.start + stretch.length) - x;
        return (
          <g key={`${index}:${stretch.kind}:${stretch.start}`}>
            <rect
              data-testid="route-profile-stretch"
              x={x}
              y={0}
              width={width}
              height={PROFILE_HEIGHT}
              fillOpacity={BAND_OPACITY[stretch.kind]}
            />
            <rect
              x={x}
              y={PROFILE_HEIGHT - BAR_HEIGHT}
              width={width}
              height={BAR_HEIGHT}
            />
          </g>
        );
      })}
    </g>
  );
}
