/**
 * Every number that decides how a Route is described, in one place so it
 * can be tuned against real roads. Distances and altitudes are in meters.
 * The numbers that decide what a Stretch is are in `stretch-thresholds.ts`.
 */

/**
 * The longest Route that is described: about once round the Earth, which no
 * road is. The work and the memory of a description grow with the length of
 * the Route, not with its number of points, so a longer one is refused
 * before any of it is sampled.
 */
export const MAX_ROUTE_LENGTH_M = 40_000_000;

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

/**
 * Tight turns. They are counted from the shape of the path alone, so they
 * need no altitude.
 */

/** A tight turn changes the heading by at least this many degrees, */
export const TIGHT_TURN_MIN_HEADING_CHANGE_DEG = 90;

/** and does it within this length of path. */
export const TIGHT_TURN_MAX_LENGTH_M = 25;

/**
 * Headings are read between points at least this far apart along the path:
 * two points closer than this are within GPS error of each other, and the
 * line between them points anywhere.
 */
export const TURN_MIN_POINT_SPACING_M = 5;
