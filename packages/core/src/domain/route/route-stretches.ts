import type { AltitudeProfile } from "./altitude-profile";
import type { Span } from "./profile-gradient";
import {
  gradientBetween,
  mirrored,
  smoothedGradient,
} from "./profile-gradient";
import type { RouteStretch } from "./route-stretch";
import type { StretchMeasure, StretchRule } from "./stretch-rules";
import { STRETCH_RULES } from "./stretch-rules";
import { runsInBand } from "./stretch-runs";

const measure = (profile: AltitudeProfile, run: Span): StretchMeasure => {
  const start = profile.distances[run.from] ?? 0;
  const steps = Array.from(
    { length: run.to - run.from },
    (_, i) => run.from + i
  );
  return {
    start,
    length: (profile.distances[run.to] ?? 0) - start,
    averageGradient: gradientBetween(profile, run),
    maxGradient: Math.max(
      ...steps.map((step) => smoothedGradient(profile, step, run))
    ),
  };
};

/** The Stretches one rule finds; the steps they cover become taken. */
const claim = (
  profile: AltitudeProfile,
  { band, downhill, kindOf }: StretchRule,
  taken: boolean[]
): RouteStretch[] => {
  const road = downhill ? mirrored(profile) : profile;
  const sign = downhill ? -1 : 1;
  return runsInBand({ profile: road, band, taken }).flatMap((run) => {
    const measured = measure(road, run);
    const kind = kindOf(measured);
    if (!kind) return [];
    taken.fill(true, run.from, run.to);
    return [
      {
        ...measured,
        kind,
        averageGradient: sign * measured.averageGradient,
        maxGradient: sign * measured.maxGradient,
      },
    ];
  });
};

/**
 * The Stretches of a Route, in Route order and never overlapping. A Route
 * whose relief is unknown has no profile and so no Stretches.
 */
export const stretchesOf = (
  profile: AltitudeProfile | undefined
): RouteStretch[] => {
  if (!profile) return [];
  const taken = profile.distances.slice(1).map(() => false);
  return STRETCH_RULES.flatMap((rule) => claim(profile, rule, taken)).sort(
    (a, b) => a.start - b.start
  );
};
