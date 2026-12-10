import type { KRD } from "../../../types/krd";

export type RouteTrack = NonNullable<KRD["track"]>;

/** The box the profile is drawn in, whatever its size on screen. */
export const PROFILE_WIDTH = 1000;
export const PROFILE_HEIGHT = 200;

/** Room above the highest point and below the lowest one. */
const HEADROOM = 10;
/** Past this many points the line gains nothing a card can show. */
const MAX_POINTS = 400;
/** A Route at one altitude still needs a span to be divided by. */
const MIN_SPAN_M = 1;

type Sample = { distance: number; altitude: number };

export type RouteProfileGeometry = {
  /** The line as SVG `points`: "x,y x,y ...". */
  line: string;
  /** Meters, the lowest and highest altitude drawn. */
  lowest: number;
  highest: number;
  /** Where a distance along the Route falls across the box. */
  xOf: (meters: number) => number;
};

const round = (value: number): number => Math.round(value * 10) / 10;

const samplesOf = (track: RouteTrack): Sample[] => {
  const known = track.flatMap(({ distance, altitude }) =>
    altitude === undefined ? [] : [{ distance, altitude }]
  );
  const stride = Math.ceil(known.length / MAX_POINTS);
  const last = known.length - 1;
  return known.filter((_, index) => index % stride === 0 || index === last);
};

/**
 * Altitude against distance for a Route's `track`, or `undefined` when
 * fewer than two of its points carry an altitude.
 */
export const routeProfileGeometry = (
  track: RouteTrack | undefined
): RouteProfileGeometry | undefined => {
  const samples = samplesOf(track ?? []);
  const length = track?.[track.length - 1]?.distance ?? 0;
  if (samples.length < 2 || length <= 0) return undefined;

  const altitudes = samples.map((sample) => sample.altitude);
  const lowest = Math.min(...altitudes);
  const highest = Math.max(...altitudes);
  const span = Math.max(highest - lowest, MIN_SPAN_M);
  const drawable = PROFILE_HEIGHT - 2 * HEADROOM;
  const xOf = (meters: number) => round((meters / length) * PROFILE_WIDTH);
  const yOf = (altitude: number) =>
    round(PROFILE_HEIGHT - HEADROOM - ((altitude - lowest) / span) * drawable);

  return {
    line: samples.map((s) => `${xOf(s.distance)},${yOf(s.altitude)}`).join(" "),
    lowest,
    highest,
    xOf,
  };
};
