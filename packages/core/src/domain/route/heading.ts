import type { Position } from "./position";
import { HALF_TURN_DEG, toRadians, wrapDegrees } from "./position";

/**
 * The heading from one position to a nearby one, in degrees clockwise from
 * north. It reads the two as points on a flat map, which holds over the few
 * meters between neighbouring points of a track. East is measured the short
 * way round, so a track crossing the antimeridian keeps its heading.
 */
export const headingBetween = (from: Position, to: Position): number => {
  const middleLat = toRadians((from.lat + to.lat) / 2);
  const east = wrapDegrees(to.lon - from.lon) * Math.cos(middleLat);
  const north = to.lat - from.lat;
  return (Math.atan2(east, north) * HALF_TURN_DEG) / Math.PI;
};

/**
 * How far the heading turns from `before` to `after`, in degrees from −180
 * to 180: positive to the right, negative to the left.
 */
export const headingChange = (before: number, after: number): number =>
  wrapDegrees(after - before);
