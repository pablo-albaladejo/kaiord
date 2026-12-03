/**
 * Every number that decides how a Route is described, in one place so it
 * can be tuned against real roads. Distances and altitudes are in meters.
 */

/** A Route ending at most this far from its start is a loop. */
export const LOOP_CLOSURE_M = 200;

/** Altitude is resampled along distance at this fixed step. */
export const RESAMPLE_STEP_M = 25;

/**
 * A rise or fall counts toward gain or loss only once it reaches this
 * size, so GPS and barometer jitter on a flat road adds up to nothing.
 */
export const ELEVATION_HYSTERESIS_M = 3;

/** Relief is known only when at least this share of points has altitude. */
export const MIN_ALTITUDE_COVERAGE = 0.95;

/** Relief is unknown when a part of the Route this long has no altitude. */
export const MAX_ALTITUDE_GAP_M = 200;

/**
 * Relief classes by gain per kilometer, highest first. A Route takes the
 * first class whose lower bound it reaches: the bound itself is included.
 */
export const RELIEF_CLASS_FROM_GAIN_PER_KM = [
  { class: "mountainous", from: 15 },
  { class: "hilly", from: 10 },
  { class: "rolling", from: 5 },
  { class: "flat", from: 0 },
] as const;
