/** Wraps a body in a synthetic GPX 1.1 document. */
export const gpx = (body: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="kaiord-synthetic-fixture" xmlns="http://www.topografix.com/GPX/1/1">${body}</gpx>`;

type Coordinate = number | string;

const point =
  (tag: string) =>
  (lat: Coordinate, lon: Coordinate, inner = ""): string =>
    `<${tag} lat="${lat}" lon="${lon}">${inner}</${tag}>`;

export const trkpt = point("trkpt");
export const rtept = point("rtept");
export const wpt = point("wpt");

export const trkseg = (...points: string[]): string =>
  `<trkseg>${points.join("")}</trkseg>`;

export const trk = (...children: string[]): string =>
  `<trk>${children.join("")}</trk>`;

export const rte = (...children: string[]): string =>
  `<rte>${children.join("")}</rte>`;

/**
 * A synthetic line due north from 40 N 3 W, one thousandth of a degree of
 * latitude per step. On a 6 371 km sphere a step is 111.19 m, a figure worked
 * out by hand (6 371 000 x pi / 180 000), not taken from the reader.
 */
export const LINE_LON = -3;
export const STEP_METERS = 111.19;
const LINE_STEPS = 11;
const steps = Array.from({ length: LINE_STEPS }, (_, step) => step);

/** Latitude of each step of the line. */
export const LINE_LAT = steps.map((step) =>
  Number(`40.${`00${step}`.slice(-3)}`)
);

/** Meters from the start of the line to each step. */
export const LINE_METERS = steps.map((step) => step * STEP_METERS);

const onLine =
  (make: ReturnType<typeof point>) =>
  (step: number, inner = ""): string =>
    make(LINE_LAT[step] ?? Number.NaN, LINE_LON, inner);

export const trkptAt = onLine(trkpt);
export const rteptAt = onLine(rtept);
export const wptAt = onLine(wpt);
