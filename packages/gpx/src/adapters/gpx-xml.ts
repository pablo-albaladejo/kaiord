import { createGpxParsingError } from "@kaiord/core";
import { XMLParser } from "fast-xml-parser";

import { gpxNameIn } from "./gpx-names";
import type { GpxOutline } from "./gpx-outline";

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
const parserFor = (prefix: string): XMLParser =>
  new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    parseAttributeValue: false,
    parseTagValue: false,
    transformTagName: gpxNameIn(prefix),
    isArray: (name) => REPEATABLE.has(name),
  });

const notGpx = (cause?: unknown) =>
  createGpxParsingError("The text is not GPX", "not_gpx", cause);

const parse = (xml: string, prefix: string): { gpx?: unknown } => {
  try {
    return parserFor(prefix).parse(xml) as { gpx?: unknown };
  } catch (cause) {
    throw notGpx(cause);
  }
};

/**
 * The `gpx` root of the text; an empty root reads as an empty object. The
 * parser closes an element at any closing tag, whatever its name, so a
 * text whose elements do not nest is refused on its outline instead: a
 * misplaced tag would move points from one part of the path to another.
 */
export const parseGpxXml = (xml: string, outline: GpxOutline): XmlGpx => {
  if (outline.fault !== undefined) throw notGpx(new Error(outline.fault));
  const parsed = parse(xml, outline.prefix);
  if (!("gpx" in parsed)) throw notGpx();
  const root = parsed.gpx;
  return typeof root === "object" && root !== null ? (root as XmlGpx) : {};
};
