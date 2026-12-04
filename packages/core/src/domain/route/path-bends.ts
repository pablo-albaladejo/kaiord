import type { KRDTrack } from "../schemas/krd";
import { headingBetween, headingChange } from "./heading";
import { TURN_MIN_POINT_SPACING_M } from "./route-thresholds";

/**
 * A change of heading along the path, with where it lies in meters from
 * the start: the path still had its old heading at `at`, and has had its
 * new one since `settled`. Between points far apart the two are the same
 * point. Where points are close, `settled` is the earlier one.
 */
export type Bend = { at: number; settled: number; change: number };

/**
 * The heading the path has as it arrives at the point `at` meters along,
 * read on the line from the point `from` meters along.
 */
type Arrival = { at: number; from: number; heading: number };

/**
 * Every point keeps its place, so a turn is as long as the path makes it.
 * What a short leg cannot give is a heading, so the heading at a point is
 * read from the last point at least the minimum spacing behind it. A point
 * with no point that far behind has no heading yet.
 */
const arrivalsOf = (track: KRDTrack): Arrival[] => {
  const arrivals: Arrival[] = [];
  let from = 0;
  track.forEach((point, index) => {
    const reach = point.distance - TURN_MIN_POINT_SPACING_M;
    while (from + 1 < index && (track[from + 1]?.distance ?? reach) <= reach) {
      from++;
    }
    const origin = track[from];
    if (!origin || origin.distance > reach) return;
    arrivals.push({
      at: point.distance,
      from: origin.distance,
      heading: headingBetween(origin, point),
    });
  });
  return arrivals;
};

/** The bends of a path, in order: one between each point and the next. */
export const bendsOf = (track: KRDTrack): Bend[] => {
  const arrivals = arrivalsOf(track);
  return arrivals.slice(1).map((after, i) => {
    const before = arrivals[i] ?? after;
    return {
      at: before.at,
      settled: after.from,
      change: headingChange(before.heading, after.heading),
    };
  });
};
