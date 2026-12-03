import type { KRD } from "@kaiord/core";

import type { GpxDocument } from "./gpx-document";
import { convertGpxPointsToTrack } from "./track-from-points";

/**
 * A GPX from a route planner often states no time, and KRD requires one:
 * such a course is dated with the moment it was read.
 */
export const convertGpxToCourse = (document: GpxDocument): KRD => ({
  version: "2.1",
  type: "course",
  metadata: {
    created: document.time ?? new Date().toISOString(),
    sport: "cycling",
  },
  track: convertGpxPointsToTrack(document.points),
  ...(document.name !== undefined && {
    extensions: { course: { name: document.name } },
  }),
});
