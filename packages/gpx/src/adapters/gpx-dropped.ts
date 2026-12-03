import type { XmlGpx } from "./gpx-xml";

/** The kinds of GPX content a course does not carry, in reporting order. */
export const DROPPED_KINDS = [
  "waypoints",
  "point_times",
  "metadata",
  "extensions",
] as const;

export type DroppedKind = (typeof DROPPED_KINDS)[number];

// What the reader does carry, or reports under another kind.
const KNOWN = {
  metadata: new Set(["name", "time", "extensions"]),
  path: new Set(["name", "trkseg", "rtept", "extensions"]),
  point: new Set(["ele", "time", "extensions"]),
};

const isNode = (node: unknown): node is Record<string, unknown> =>
  typeof node === "object" && node !== null;

const has = (node: unknown, key: string): boolean =>
  isNode(node) && key in node;

// Attributes and stray text between elements are not content of their own.
const hasOther = (node: unknown, known: Set<string>): boolean =>
  isNode(node) &&
  Object.keys(node).some(
    (key) => !key.startsWith("@_") && key !== "#text" && !known.has(key)
  );

export const findDroppedKinds = (gpx: XmlGpx): DroppedKind[] => {
  const paths: unknown[] = [...(gpx.trk ?? []), ...(gpx.rte ?? [])];
  const segments: unknown[] = (gpx.trk ?? []).flatMap((t) => t.trkseg ?? []);
  const points: unknown[] = [
    ...(gpx.trk ?? []).flatMap((track) =>
      (track.trkseg ?? []).flatMap((segment) => segment.trkpt ?? [])
    ),
    ...(gpx.rte ?? []).flatMap((route) => route.rtept ?? []),
  ];
  const holders = [gpx, gpx.metadata, ...paths, ...segments, ...points];
  const present: Record<DroppedKind, boolean> = {
    waypoints: has(gpx, "wpt"),
    point_times: points.some((point) => has(point, "time")),
    metadata:
      hasOther(gpx.metadata, KNOWN.metadata) ||
      paths.some((path) => hasOther(path, KNOWN.path)) ||
      points.some((point) => hasOther(point, KNOWN.point)),
    extensions: holders.some((holder) => has(holder, "extensions")),
  };
  return DROPPED_KINDS.filter((kind) => present[kind]);
};
