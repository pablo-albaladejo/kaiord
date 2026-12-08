/**
 * Synthetic GPX files with terrain, for the Routes tests. Every point is
 * made up: straight legs laid north or east from a made-up origin, each at
 * one gradient. Never a real road or a real ride.
 */

export type SyntheticLeg = {
  /** Length of the leg in meters. */
  meters: number;
  /** Gradient in percent, positive uphill. Flat when left out. */
  percent?: number;
  /** Which way the leg runs. North when left out. */
  heading?: "north" | "east";
};

type Point = { lat: number; lon: number; ele: number };

const START: Point = { lat: 40, lon: -3, ele: 500 };
const STEP_M = 25;
/** Meters in one degree of latitude on a sphere of radius 6 371 km. */
const M_PER_DEG = 111_194.93;
const DEG_TO_RAD = Math.PI / 180;

const stepFrom = (from: Point, leg: SyntheticLeg): Point => {
  const east = leg.heading === "east";
  const lonScale = Math.cos(from.lat * DEG_TO_RAD);
  return {
    lat: from.lat + (east ? 0 : STEP_M / M_PER_DEG),
    lon: from.lon + (east ? STEP_M / (M_PER_DEG * lonScale) : 0),
    ele: from.ele + (STEP_M * (leg.percent ?? 0)) / 100,
  };
};

const pointsOf = (legs: SyntheticLeg[]): Point[] => {
  const points = [START];
  for (const leg of legs) {
    for (let done = 0; done < leg.meters; done += STEP_M) {
      points.push(stepFrom(points[points.length - 1] ?? START, leg));
    }
  }
  return points;
};

const xmlOf = ({ lat, lon, ele }: Point, withAltitude: boolean): string => {
  const altitude = withAltitude ? `<ele>${ele.toFixed(2)}</ele>` : "";
  return `<trkpt lat="${lat.toFixed(7)}" lon="${lon.toFixed(7)}">${altitude}</trkpt>`;
};

export const syntheticTerrainGpx = (
  name: string,
  legs: SyntheticLeg[],
  { altitude = true }: { altitude?: boolean } = {}
): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="kaiord-synthetic-fixture" xmlns="http://www.topografix.com/GPX/1/1">',
    `<trk><name>${name}</name><trkseg>`,
    ...pointsOf(legs).map((point) => xmlOf(point, altitude)),
    "</trkseg></trk></gpx>",
  ].join("\n");

/**
 * 10 km with one Stretch of every kind and two right-angle corners:
 * a 2 km climb at 5 % from km 2, a 1.5 km descent at 6 % from km 5, a
 * 1 km slope at 2 % from km 7.5 and a 300 m ramp at 6 % from km 9.
 * It climbs 138 m in all: 13.8 m per km, a hilly relief.
 */
export const SYNTHETIC_VALLEY_LEGS: SyntheticLeg[] = [
  { meters: 2000 },
  { meters: 2000, percent: 5 },
  { meters: 1000, heading: "east" },
  { meters: 1500, percent: -6, heading: "east" },
  { meters: 1000 },
  { meters: 1000, percent: 2 },
  { meters: 500 },
  { meters: 300, percent: 6 },
  { meters: 700 },
];

export const SYNTHETIC_VALLEY_GPX = syntheticTerrainGpx(
  "Synthetic valley",
  SYNTHETIC_VALLEY_LEGS
);

/** The same road from a file that carries no altitude at all. */
export const SYNTHETIC_VALLEY_NO_ALTITUDE_GPX = syntheticTerrainGpx(
  "Synthetic valley",
  SYNTHETIC_VALLEY_LEGS,
  { altitude: false }
);
