const EARTH_RADIUS_M = 6_371_008.8;

type Position = { lat: number; lon: number };

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/** Distance in meters between two positions over the sphere (haversine). */
export const greatCircleDistance = (from: Position, to: Position): number => {
  const dLat = toRadians(to.lat - from.lat);
  const dLon = toRadians(to.lon - from.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) *
      Math.cos(toRadians(to.lat)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
};
