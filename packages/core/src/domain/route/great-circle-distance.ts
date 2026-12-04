import type { Position } from "./position";
import { toRadians } from "./position";

const EARTH_RADIUS_M = 6_371_008.8;

/**
 * Distance in meters between two positions in degrees, over a sphere of the
 * Earth's mean radius (haversine). It takes the short way round, so two
 * positions either side of the antimeridian are as close as they look.
 *
 * @example
 * ```typescript
 * import { greatCircleDistance } from '@kaiord/core';
 *
 * greatCircleDistance({ lat: 40, lon: -3 }, { lat: 40.001, lon: -3 }); // 111.2
 * ```
 */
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
