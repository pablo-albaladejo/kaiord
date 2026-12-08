/**
 * Synthetic GPX files for the Routes tests. Every point is made up: a
 * straight line north along a meridian, never a real road or a real ride.
 */
import {
  gpxDocument,
  SYNTHETIC_ORIGIN,
  type SyntheticGpxDocument,
  type SyntheticPoint,
} from "./synthetic-gpx-document";

type SyntheticGpx = {
  name: string;
  /** Points along the line; one every `STEP_DEG` of latitude. */
  points: number;
  /** Altitude of the first and the last point, in meters; linear between. */
  altitude?: { from: number; to: number };
  as?: SyntheticGpxDocument["as"];
};

/** 0.0005 degrees of latitude: about 55.6 m between two points. */
const STEP_DEG = 0.0005;

const pointOf = (
  index: number,
  { points, altitude }: SyntheticGpx
): SyntheticPoint => ({
  lat: SYNTHETIC_ORIGIN.lat + index * STEP_DEG,
  lon: SYNTHETIC_ORIGIN.lon,
  ele: altitude
    ? altitude.from + ((altitude.to - altitude.from) * index) / (points - 1)
    : undefined,
});

export const syntheticGpx = (spec: SyntheticGpx): string =>
  gpxDocument({
    name: spec.name,
    points: Array.from({ length: spec.points }, (_, i) => pointOf(i, spec)),
    as: spec.as,
  });

export const SYNTHETIC_CLIMB_POINTS = 181;

/**
 * 181 points over 0.09 degrees of latitude: 10.0 km point to point,
 * climbing a steady 300 m (30 m per km, a mountainous relief).
 */
export const SYNTHETIC_CLIMB_GPX = syntheticGpx({
  name: "Synthetic climb",
  points: SYNTHETIC_CLIMB_POINTS,
  altitude: { from: 600, to: 900 },
});

export const gpxFile = (text: string, fileName = "route.gpx"): File =>
  new File([text], fileName, { type: "application/gpx+xml" });
