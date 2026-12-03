const EARTH_RADIUS_METERS = 6_371_000;

type Position = { lat: number; lon: number };

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

/** Great-circle distance in meters between two positions in degrees. */
export const haversineMeters = (from: Position, to: Position): number => {
  const dLat = toRadians(to.lat - from.lat);
  const dLon = toRadians(to.lon - from.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) *
      Math.cos(toRadians(to.lat)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(a)));
};
