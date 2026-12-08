/**
 * Synthetic files for adding several Routes in one go. Every point is made
 * up (see `synthetic-gpx.ts`); the unreadable ones are made up too.
 */
import { syntheticGpx } from "./synthetic-gpx";

/** 91 points, about 5.0 km, with no altitude at any point. */
export const SYNTHETIC_NO_ALTITUDE_GPX = syntheticGpx({
  name: "Synthetic flat road",
  points: 91,
});

/**
 * A planned route: the same made-up line written as `<rte>` / `<rtept>`,
 * which is how a route drawn in a planner is saved, instead of a recorded
 * `<trk>`. 37 points, about 2.0 km, climbing 20 m.
 */
export const SYNTHETIC_PLANNED_GPX = syntheticGpx({
  name: "Synthetic planned route",
  points: 37,
  altitude: { from: 100, to: 120 },
})
  .replaceAll("<trkseg>", "")
  .replaceAll("</trkseg>", "")
  .replaceAll("trkpt", "rtept")
  .replaceAll("trk>", "rte>");

/** Text that is not GPX at all. */
export const NOT_GPX_TEXT = "Synthetic notes, not a path";

/** A GPX with a single point, which cannot make a path. */
export const SYNTHETIC_ONE_POINT_GPX = syntheticGpx({
  name: "Synthetic single point",
  points: 2,
}).replace(/<trkpt lat="40\.0005"[^\n]*\n/, "");
