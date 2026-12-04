import { ELEVATION_HYSTERESIS_M } from "./route-thresholds";

type ElevationChange = { gain: number; loss: number };

/**
 * Gain and loss over a series of altitudes, with hysteresis: the series is
 * read as legs between turning points, and a turn only counts once altitude
 * has moved the hysteresis away from the last extreme. Each leg is then
 * counted whole, so a steady climb is not shortened by the filter while
 * jitter smaller than the hysteresis never starts a leg.
 */
export const elevationChangeOf = (altitudes: number[]): ElevationChange => {
  const change = { gain: 0, loss: 0 };
  let legStart = altitudes[0] ?? 0;
  let extreme = legStart;
  let direction = 0;
  const closeLeg = (): void => {
    if (direction > 0) change.gain += extreme - legStart;
    if (direction < 0) change.loss += legStart - extreme;
  };
  for (const altitude of altitudes) {
    const fromExtreme = altitude - extreme;
    if (direction === 0) {
      if (Math.abs(fromExtreme) < ELEVATION_HYSTERESIS_M) continue;
      direction = Math.sign(fromExtreme);
      extreme = altitude;
    } else if (fromExtreme * direction > 0) {
      extreme = altitude;
    } else if (-fromExtreme * direction >= ELEVATION_HYSTERESIS_M) {
      closeLeg();
      legStart = extreme;
      extreme = altitude;
      direction = -direction;
    }
  }
  closeLeg();
  return change;
};
