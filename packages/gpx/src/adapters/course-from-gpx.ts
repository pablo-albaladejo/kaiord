import type { KRD, KRDTrack } from "@kaiord/core";

import type { GpxDocument } from "./gpx-document";

/**
 * A GPX from a route planner often states no time, and KRD requires one:
 * such a course is dated with the moment it was read.
 */
export const convertGpxToCourse = (
  document: GpxDocument,
  track: KRDTrack
): KRD => ({
  version: "2.1",
  type: "course",
  metadata: {
    created: document.time ?? new Date().toISOString(),
    sport: "cycling",
  },
  track,
  ...(document.name !== undefined && {
    extensions: { course: { name: document.name } },
  }),
});
