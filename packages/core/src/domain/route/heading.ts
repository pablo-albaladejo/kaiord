type Position = { lat: number; lon: number };

const HALF_TURN = 180;
const FULL_TURN = 360;

const toRadians = (degrees: number): number => (degrees * Math.PI) / HALF_TURN;

/**
 * The heading from one position to a nearby one, in degrees clockwise from
 * north. It reads the two as points on a flat map, which holds over the few
 * meters between neighbouring points of a track.
 */
export const headingBetween = (from: Position, to: Position): number => {
  const middleLat = toRadians((from.lat + to.lat) / 2);
  const east = (to.lon - from.lon) * Math.cos(middleLat);
  const north = to.lat - from.lat;
  return (Math.atan2(east, north) * HALF_TURN) / Math.PI;
};

/**
 * How far the heading turns from `before` to `after`, in degrees from −180
 * to 180: positive to the right, negative to the left.
 */
export const headingChange = (before: number, after: number): number => {
  const change = (after - before) % FULL_TURN;
  if (change > HALF_TURN) return change - FULL_TURN;
  if (change <= -HALF_TURN) return change + FULL_TURN;
  return change;
};
