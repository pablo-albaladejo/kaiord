import type { GpxPoint } from "./gpx-point";
import { readGpxPoint } from "./gpx-point";
import type { XmlGpx, XmlPoint } from "./gpx-xml";

/**
 * `parts` holds the points of each track segment, or of each route when the
 * file has no track point, in file order. The parts are joined into one path.
 */
export type GpxDocument = {
  name?: string;
  time?: string;
  parts: GpxPoint[][];
};

const toParts = (groups: Array<XmlPoint[] | undefined>): GpxPoint[][] => {
  let position = 0;
  return groups
    .map((points) =>
      (points ?? []).map((point) => readGpxPoint(point, (position += 1)))
    )
    .filter((points) => points.length > 0);
};

export const readGpxDocument = (gpx: XmlGpx): GpxDocument => {
  const tracks = gpx.trk ?? [];
  const routes = gpx.rte ?? [];
  const segments = tracks.flatMap((track) => track.trkseg ?? []);
  const trackParts = toParts(segments.map((segment) => segment.trkpt));
  return {
    name: gpx.metadata?.name ?? tracks[0]?.name ?? routes[0]?.name,
    time: gpx.metadata?.time,
    parts:
      trackParts.length > 0
        ? trackParts
        : toParts(routes.map((route) => route.rtept)),
  };
};
