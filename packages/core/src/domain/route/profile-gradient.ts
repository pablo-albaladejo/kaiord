import type { AltitudeProfile } from "./altitude-profile";
import { GRADIENT_SMOOTHING_STEPS } from "./route-thresholds";

const PERCENT = 100;

/**
 * Gradients are kept to a millionth of a percent, so a road at exactly a
 * threshold is not put on the wrong side of it by floating point.
 */
const PRECISION = 1_000_000;

/**
 * A run of consecutive steps of a profile, as sample indices: it starts on
 * sample `from` and ends on sample `to`, so its steps are `from` to `to - 1`.
 */
export type Span = { from: number; to: number };

/** Gradient in percent between two samples of a profile. */
export const gradientBetween = (
  { distances, altitudes }: AltitudeProfile,
  { from, to }: Span
): number => {
  const run = (distances[to] ?? 0) - (distances[from] ?? 0);
  const rise = (altitudes[to] ?? 0) - (altitudes[from] ?? 0);
  if (run <= 0) return 0;
  return Math.round((rise / run) * PERCENT * PRECISION) / PRECISION;
};

/**
 * Gradient of one step, read over the step and its neighbours either side
 * without leaving `within`.
 */
export const smoothedGradient = (
  profile: AltitudeProfile,
  step: number,
  within: Span
): number =>
  gradientBetween(profile, {
    from: Math.max(within.from, step - GRADIENT_SMOOTHING_STEPS),
    to: Math.min(within.to, step + 1 + GRADIENT_SMOOTHING_STEPS),
  });

/** The same road with every gradient turned over: a descent reads as a climb. */
export const mirrored = (profile: AltitudeProfile): AltitudeProfile => ({
  ...profile,
  altitudes: profile.altitudes.map((altitude) => -altitude),
});
