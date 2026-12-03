/** A place on the Earth, in degrees. */
export type Position = { lat: number; lon: number };

export const HALF_TURN_DEG = 180;
export const FULL_TURN_DEG = 360;

export const toRadians = (degrees: number): number =>
  (degrees * Math.PI) / HALF_TURN_DEG;

/**
 * An angle brought into −180 to 180 degrees. A difference of longitudes
 * needs it: from 179.999° to −179.999° is 0.002° east, not 359.998° west.
 */
export const wrapDegrees = (degrees: number): number => {
  const wrapped = degrees % FULL_TURN_DEG;
  if (wrapped > HALF_TURN_DEG) return wrapped - FULL_TURN_DEG;
  if (wrapped <= -HALF_TURN_DEG) return wrapped + FULL_TURN_DEG;
  return wrapped;
};
