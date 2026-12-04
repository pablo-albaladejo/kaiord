import { gpxNameIn, gpxPrefixOf } from "./gpx-names";
import type { XmlTag } from "./xml-tags";
import { xmlTags } from "./xml-tags";

/**
 * What the raw text says about a GPX file before the XML parser builds
 * anything from it.
 */
export type GpxOutline = {
  /** The namespace prefix of the root element, or "" when it has none. */
  prefix: string;
  /** Points inside a track segment: `gpx/trk/trkseg/trkpt`. */
  trackPoints: number;
  /** Points inside a route: `gpx/rte/rtept`. */
  routePoints: number;
  /** Why the elements do not nest, when a tag closes or is left open wrongly. */
  fault?: string;
};

const TRACK_SEGMENT = ["gpx", "trk", "trkseg"];
const ROUTE = ["gpx", "rte"];

// Compared one by one: joining the open elements for every tag would make
// the scan quadratic on a deeply nested text.
const isIn = (open: string[], path: string[]): boolean =>
  open.length === path.length && path.every((name, i) => open[i] === name);

const countPoint = (outline: GpxOutline, open: string[], name: string) => {
  if (name === "trkpt" && isIn(open, TRACK_SEGMENT)) outline.trackPoints += 1;
  if (name === "rtept" && isIn(open, ROUTE)) outline.routePoints += 1;
};

const closingFault = (name: string, expected?: string): string =>
  expected === undefined
    ? `</${name}> closes an element that was never opened`
    : `</${name}> closes <${expected}>`;

/** Takes one tag into the outline; `open` holds the elements still open. */
const take = (
  outline: GpxOutline,
  open: string[],
  name: string,
  tag: XmlTag
) => {
  if (tag.kind !== "close") {
    countPoint(outline, open, name);
    if (tag.kind === "open") open.push(name);
    return;
  }
  const expected = open.pop();
  if (expected !== name) outline.fault ??= closingFault(name, expected);
};

/**
 * Reads the outline of a GPX text in one linear pass. A point counts only
 * where the reader would read it from, the same places `chooseGpxPaths`
 * looks in, so a `trkpt` outside a track segment is not a point.
 */
export const outlineGpx = (xml: string): GpxOutline => {
  const outline: GpxOutline = { prefix: "", trackPoints: 0, routePoints: 0 };
  const open: string[] = [];
  let nameOf: ((raw: string) => string) | undefined;
  for (const tag of xmlTags(xml)) {
    if (!nameOf) outline.prefix = gpxPrefixOf(tag.raw);
    nameOf ??= gpxNameIn(outline.prefix);
    take(outline, open, nameOf(tag.raw), tag);
  }
  const unclosed = open[open.length - 1];
  if (unclosed !== undefined) outline.fault ??= `<${unclosed}> is never closed`;
  return outline;
};
