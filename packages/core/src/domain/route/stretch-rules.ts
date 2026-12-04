import type { GradientBand } from "./gradient-band";
import type { RouteStretch, StretchKind } from "./route-stretch";
import {
  GENTLE_GRADE_MIN_GRADIENT,
  GENTLE_GRADE_MIN_LENGTH_M,
  GENTLE_GRADE_UNDER_GRADIENT,
  SHORT_CLIMB_MIN_GRADIENT,
  SHORT_CLIMB_MIN_LENGTH_M,
  SUSTAINED_CLIMB_MIN_GRADIENT,
  SUSTAINED_CLIMB_MIN_LENGTH_M,
  SUSTAINED_DESCENT_MAX_GRADIENT,
  SUSTAINED_DESCENT_MIN_LENGTH_M,
} from "./stretch-thresholds";

/** A part of the Route, measured, before it is known to be a Stretch. */
export type StretchMeasure = Omit<RouteStretch, "kind">;

/**
 * How one family of Stretches is found: the gradient band its road stays
 * in, and the kind a measured part of that road is, if any. A `downhill`
 * rule reads the Route with its gradients turned over, so its band and its
 * measures are written as for a climb.
 */
export type StretchRule = {
  band: GradientBand;
  downhill: boolean;
  kindOf: (measure: StretchMeasure) => StretchKind | undefined;
};

const climbs: StretchRule = {
  band: {
    from: Math.min(SUSTAINED_CLIMB_MIN_GRADIENT, SHORT_CLIMB_MIN_GRADIENT),
    under: Infinity,
  },
  downhill: false,
  kindOf: ({ length, averageGradient }) => {
    if (
      length >= SUSTAINED_CLIMB_MIN_LENGTH_M &&
      averageGradient >= SUSTAINED_CLIMB_MIN_GRADIENT
    ) {
      return "sustained_climb";
    }
    const short =
      length >= SHORT_CLIMB_MIN_LENGTH_M &&
      averageGradient >= SHORT_CLIMB_MIN_GRADIENT;
    return short ? "short_climb" : undefined;
  },
};

const descents: StretchRule = {
  band: { from: -SUSTAINED_DESCENT_MAX_GRADIENT, under: Infinity },
  downhill: true,
  kindOf: ({ length, averageGradient }) =>
    length >= SUSTAINED_DESCENT_MIN_LENGTH_M &&
    averageGradient >= -SUSTAINED_DESCENT_MAX_GRADIENT
      ? "sustained_descent"
      : undefined,
};

const gentleGrades: StretchRule = {
  band: { from: GENTLE_GRADE_MIN_GRADIENT, under: GENTLE_GRADE_UNDER_GRADIENT },
  downhill: false,
  kindOf: ({ length, averageGradient }) =>
    length >= GENTLE_GRADE_MIN_LENGTH_M &&
    averageGradient >= GENTLE_GRADE_MIN_GRADIENT &&
    averageGradient < GENTLE_GRADE_UNDER_GRADIENT
      ? "gentle_grade"
      : undefined,
};

/**
 * In the order they take road: a part of the Route taken by one rule is
 * not offered to the next, which is what keeps Stretches from overlapping.
 */
export const STRETCH_RULES: StretchRule[] = [climbs, descents, gentleGrades];
