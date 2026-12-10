/**
 * The one writer of the synthetic GPX files used by the Routes tests.
 * Every point is made up, laid from a made-up origin: never a real road
 * or a real ride.
 */

export type SyntheticPoint = {
  lat: number;
  lon: number;
  /** Altitude in meters; the point carries none when left out. */
  ele?: number;
};

export const SYNTHETIC_ORIGIN = { lat: 40, lon: -3 };

export type SyntheticGpxDocument = {
  name: string;
  points: SyntheticPoint[];
  /**
   * A recorded `<trk>` of `<trkpt>`, or a planned `<rte>` of `<rtept>`,
   * which is how a route drawn in a planner is saved. A track by default.
   */
  as?: "track" | "route";
};

const TAGS = {
  track: {
    open: "<trk>",
    body: "<trkseg>",
    point: "trkpt",
    close: "</trkseg></trk>",
  },
  route: { open: "<rte>", body: "", point: "rtept", close: "</rte>" },
};

const pointXml = (tag: string, { lat, lon, ele }: SyntheticPoint): string => {
  const altitude = ele === undefined ? "" : `<ele>${ele.toFixed(2)}</ele>`;
  return `<${tag} lat="${lat.toFixed(7)}" lon="${lon.toFixed(7)}">${altitude}</${tag}>`;
};

export const gpxDocument = ({
  name,
  points,
  as = "track",
}: SyntheticGpxDocument): string => {
  const tags = TAGS[as];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="kaiord-synthetic-fixture" xmlns="http://www.topografix.com/GPX/1/1">',
    `${tags.open}<name>${name}</name>${tags.body}`,
    ...points.map((point) => pointXml(tags.point, point)),
    `${tags.close}</gpx>`,
  ].join("\n");
};
