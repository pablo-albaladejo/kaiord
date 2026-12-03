import { readGpxName } from "./gpx-name";
import type { GpxPaths } from "./gpx-paths";
import type { GpxPoint } from "./gpx-point";
import { readGpxPoint } from "./gpx-point";
import { readGpxTime } from "./gpx-time";
import type { XmlGpx } from "./gpx-xml";

/** `parts` holds the points of each chosen group; they are joined into one path. */
export type GpxDocument = {
  name?: string;
  time?: string;
  parts: GpxPoint[][];
};

export const readGpxDocument = (gpx: XmlGpx, paths: GpxPaths): GpxDocument => {
  let position = 0;
  return {
    name: readGpxName(gpx),
    time: readGpxTime(gpx.metadata?.time),
    parts: paths.groups.map((points) =>
      points.map((point) => readGpxPoint(point, (position += 1)))
    ),
  };
};
