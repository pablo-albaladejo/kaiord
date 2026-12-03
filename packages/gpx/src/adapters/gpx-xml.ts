import { XMLParser } from "fast-xml-parser";

import { createGpxParsingError } from "./gpx-errors";

export type XmlNode = Record<string, unknown>;

export type XmlPoint = XmlNode & {
  "@_lat"?: string;
  "@_lon"?: string;
  ele?: string;
};
export type XmlSegment = XmlNode & { trkpt?: XmlPoint[] };
export type XmlTrack = XmlNode & { name?: string; trkseg?: XmlSegment[] };
export type XmlRoute = XmlNode & { name?: string; rtept?: XmlPoint[] };
export type XmlGpx = XmlNode & {
  metadata?: XmlNode & { name?: string; time?: string };
  trk?: XmlTrack[];
  rte?: XmlRoute[];
};

// A lone element parses to an object and a repeated one to an array; these
// are always arrays so the walks over them have one shape to read.
const REPEATABLE = new Set(["trk", "trkseg", "trkpt", "rte", "rtept"]);

// Values stay text: the parser's own number detection would turn a name
// like "2026" into a number.
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseAttributeValue: false,
  parseTagValue: false,
  isArray: (name) => REPEATABLE.has(name),
});

const parse = (xml: string): { gpx?: unknown } => {
  try {
    return parser.parse(xml) as { gpx?: unknown };
  } catch (cause) {
    throw createGpxParsingError("The text is not GPX", "not_gpx", cause);
  }
};

/** The `gpx` root of the text; an empty root reads as an empty object. */
export const parseGpxXml = (xml: string): XmlGpx => {
  const parsed = parse(xml);
  if (!("gpx" in parsed)) {
    throw createGpxParsingError("The text is not GPX", "not_gpx");
  }
  const root = parsed.gpx;
  return typeof root === "object" && root !== null ? (root as XmlGpx) : {};
};
