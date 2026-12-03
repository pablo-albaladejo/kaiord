import { XMLParser } from "fast-xml-parser";

/** A point as the file states it, before any distance is computed. */
export type GpxPoint = { lat: number; lon: number; altitude?: number };

export type GpxDocument = {
  name?: string;
  time?: string;
  points: GpxPoint[];
};

type XmlPoint = { "@_lat"?: string; "@_lon"?: string; ele?: string };
type XmlSegment = { trkpt?: XmlPoint[] };
type XmlTrack = { name?: string; trkseg?: XmlSegment[] };
type XmlGpx = {
  metadata?: { name?: string; time?: string };
  trk?: XmlTrack[];
};

// A lone element parses to an object and a repeated one to an array; these
// are always arrays so the walk below has one shape to read.
const REPEATABLE = new Set(["trk", "trkseg", "trkpt"]);

// Values stay text: the parser's own number detection would turn a name
// like "2026" into a number.
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseAttributeValue: false,
  parseTagValue: false,
  isArray: (name) => REPEATABLE.has(name),
});

const toPoint = (point: XmlPoint): GpxPoint => ({
  lat: Number(point["@_lat"]),
  lon: Number(point["@_lon"]),
  ...(point.ele !== undefined && { altitude: Number(point.ele) }),
});

export const parseGpxDocument = (xml: string): GpxDocument => {
  const gpx = (parser.parse(xml) as { gpx?: XmlGpx }).gpx ?? {};
  const tracks = gpx.trk ?? [];
  const segments = tracks.flatMap((track) => track.trkseg ?? []);
  const points = segments.flatMap((segment) => segment.trkpt ?? []);
  return {
    name: gpx.metadata?.name ?? tracks[0]?.name,
    time: gpx.metadata?.time,
    points: points.map(toPoint),
  };
};
