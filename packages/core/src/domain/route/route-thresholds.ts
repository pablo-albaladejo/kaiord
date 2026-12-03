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

/**
 * Stretches. Gradients are in percent, positive uphill. A part of the Route
 * is a Stretch of a kind when it is long enough and its average gradient is
 * steep enough for that kind.
 */

/** A sustained climb is at least this long. */
export const SUSTAINED_CLIMB_MIN_LENGTH_M = 500;

/** A sustained climb averages at least this gradient. */
export const SUSTAINED_CLIMB_MIN_GRADIENT = 3;

/**
 * A short climb is at least this long. It has no upper length of its own:
 * from `SUSTAINED_CLIMB_MIN_LENGTH_M` the same road is a sustained climb.
 */
export const SHORT_CLIMB_MIN_LENGTH_M = 100;

/** A short climb averages at least this gradient. */
export const SHORT_CLIMB_MIN_GRADIENT = 4;

/** A sustained descent is at least this long. */
export const SUSTAINED_DESCENT_MIN_LENGTH_M = 500;

/** A sustained descent averages at most this gradient. */
export const SUSTAINED_DESCENT_MAX_GRADIENT = -3;

/** A gentle grade is at least this long. */
export const GENTLE_GRADE_MIN_LENGTH_M = 200;

/** A gentle grade averages at least this gradient, */
export const GENTLE_GRADE_MIN_GRADIENT = 1;

/** and stays under this one, where the sustained climb begins. */
export const GENTLE_GRADE_UNDER_GRADIENT = 3;

/**
 * To decide which gradient band a resampled step is in, its gradient is
 * read over the step and this many steps either side, so altitude noise on
 * one sample does not break a Stretch in two.
 */
export const GRADIENT_SMOOTHING_STEPS = 1;

/**
 * Two parts in the same gradient band this close together are one Stretch,
 * as long as the whole still averages inside the band.
 */
export const MAX_STRETCH_INTERRUPTION_M = 100;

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
