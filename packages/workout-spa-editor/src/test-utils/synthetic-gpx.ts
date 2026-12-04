/**
 * Synthetic GPX files for the Routes tests. Every point is made up: a
 * straight line north along a meridian, never a real road or a real ride.
 */

type SyntheticGpx = {
  name: string;
  /** Points along the line; one every `STEP_DEG` of latitude. */
  points: number;
  /** Altitude of the first and the last point, in meters; linear between. */
  altitude?: { from: number; to: number };
};

/** 0.0005 degrees of latitude: about 55.6 m between two points. */
const STEP_DEG = 0.0005;
const START_LAT = 40;
const LON = -3;

const pointOf = (index: number, { points, altitude }: SyntheticGpx): string => {
  const lat = (START_LAT + index * STEP_DEG).toFixed(4);
  const ele = altitude
    ? `<ele>${(altitude.from + ((altitude.to - altitude.from) * index) / (points - 1)).toFixed(2)}</ele>`
    : "";
  return `<trkpt lat="${lat}" lon="${LON}">${ele}</trkpt>`;
};

export const syntheticGpx = (spec: SyntheticGpx): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="kaiord-synthetic-fixture" xmlns="http://www.topografix.com/GPX/1/1">',
    `<trk><name>${spec.name}</name><trkseg>`,
    ...Array.from({ length: spec.points }, (_, i) => pointOf(i, spec)),
    "</trkseg></trk></gpx>",
  ].join("\n");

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
