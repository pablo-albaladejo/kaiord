/**
 * Every number that decides what a Stretch is, in one place so it can be
 * tuned against real roads. Gradients are in percent, positive uphill, and
 * lengths in meters. A part of the Route is a Stretch of a kind when it is
 * long enough and its average gradient is steep enough for that kind.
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
