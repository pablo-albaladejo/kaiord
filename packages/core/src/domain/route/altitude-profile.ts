import type { KRDTrack } from "../schemas/krd";
import {
  MAX_ALTITUDE_GAP_M,
  MIN_ALTITUDE_COVERAGE,
  RESAMPLE_STEP_M,
} from "./route-thresholds";

/**
 * Altitude along a Route at a fixed step. `distances[i]` is meters from the
 * start and `altitudes[i]` the altitude there. The last sample sits on the
 * end of the Route, so it can be closer than a step to the one before it.
 */
export type AltitudeProfile = {
  step: number;
  distances: number[];
  altitudes: number[];
};

type Known = { index: number; distance: number; altitude: number };

const knownPoints = (track: KRDTrack): Known[] => {
  const origin = track[0]?.distance ?? 0;
  return track.flatMap(({ distance, altitude }, index) =>
    altitude === undefined
      ? []
      : [{ index, distance: distance - origin, altitude }]
  );
};

/** A part of the Route between two points with altitude, or an end of it. */
const hasLongGap = (known: Known[], count: number, total: number): boolean => {
  const start = { index: -1, distance: 0 };
  const end = { index: count, distance: total };
  return [start, ...known, end].some((point, i, all) => {
    const before = all[i - 1];
    if (!before || point.index === before.index + 1) return false;
    return point.distance - before.distance > MAX_ALTITUDE_GAP_M;
  });
};

const sampleDistances = (total: number): number[] => {
  const whole = Math.floor(total / RESAMPLE_STEP_M);
  const distances = Array.from(
    { length: whole + 1 },
    (_, i) => i * RESAMPLE_STEP_M
  );
  if (whole * RESAMPLE_STEP_M < total) distances.push(total);
  return distances;
};

/** Altitude at each distance, on straight lines between the known points. */
const interpolate = (known: Known[], distances: number[]): number[] => {
  let next = 0;
  return distances.map((distance) => {
    while (known[next] && (known[next]?.distance ?? 0) < distance) next++;
    const after = known[next];
    const before = known[next - 1];
    if (!after) return before?.altitude ?? 0;
    if (!before || after.distance === distance) return after.altitude;
    const share =
      (distance - before.distance) / (after.distance - before.distance);
    return before.altitude + (after.altitude - before.altitude) * share;
  });
};

/**
 * The altitude profile of a track, or `undefined` when the track does not
 * carry enough altitude to speak for the whole Route.
 */
export const altitudeProfileOf = (
  track: KRDTrack
): AltitudeProfile | undefined => {
  const known = knownPoints(track);
  const total =
    (track[track.length - 1]?.distance ?? 0) - (track[0]?.distance ?? 0);
  if (known.length / track.length < MIN_ALTITUDE_COVERAGE) return undefined;
  if (known.length === 0 || hasLongGap(known, track.length, total)) {
    return undefined;
  }
  const distances = sampleDistances(total);
  return {
    step: RESAMPLE_STEP_M,
    distances,
    altitudes: interpolate(known, distances),
  };
};
