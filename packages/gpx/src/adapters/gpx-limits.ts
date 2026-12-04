import { createGpxParsingError } from "@kaiord/core";

import type { GpxOutline } from "./gpx-outline";

/** Longest text the reader takes, in characters (about 20 MB of GPX). */
export const MAX_GPX_CHARACTERS = 20_000_000;

/** Most points the reader takes: the track points, or the route points of a file with none. */
export const MAX_GPX_POINTS = 250_000;

const tooManyPoints = () =>
  createGpxParsingError(
    `GPX file has more than ${MAX_GPX_POINTS} points`,
    "too_many_points"
  );

/** Checked first, so that nothing scans a text longer than the limit. */
export const assertGpxSize = (xml: string): void => {
  if (xml.length > MAX_GPX_CHARACTERS) {
    throw createGpxParsingError(
      `GPX text has ${xml.length} characters, over the limit of ${MAX_GPX_CHARACTERS}`,
      "too_large"
    );
  }
};

/**
 * Checked on the outline of the raw text, before the XML parser builds
 * anything from it: a huge file is refused without freezing its caller.
 * Only the points that will be read count: the points inside track
 * segments, or the points inside routes when the file has none of those.
 */
export const assertOutlineWithinLimit = (outline: GpxOutline): void => {
  const { trackPoints, routePoints } = outline;
  const points = trackPoints > 0 ? trackPoints : routePoints;
  if (points > MAX_GPX_POINTS) throw tooManyPoints();
};

/**
 * The same bound on the groups the parser gave, before any point is read.
 * The outline and the parser are two readers of one text: should they ever
 * disagree on it, what is read is the parser's, so the bound holds on that.
 */
export const assertFewEnoughPoints = (groups: unknown[][]): void => {
  const points = groups.reduce((sum, group) => sum + group.length, 0);
  if (points > MAX_GPX_POINTS) throw tooManyPoints();
};
