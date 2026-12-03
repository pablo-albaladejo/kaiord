import type { KRDTrack } from "@kaiord/core";

import { createGpxParsingError } from "./gpx-errors";

/** A course is a path: at least two points, and some length between them. */
export const assertIsAPath = (track: KRDTrack): void => {
  if (track.length < 2) {
    throw createGpxParsingError(
      `GPX file has ${track.length} points: a course needs at least two points`,
      "too_few_points"
    );
  }
  if (track[track.length - 1]?.distance === 0) {
    throw createGpxParsingError(
      "GPX points all coincide: the course would have zero length",
      "zero_length"
    );
  }
};
