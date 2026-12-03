import { createGpxParsingError } from "./gpx-errors";

/** Longest text the reader takes, in characters (about 20 MB of GPX). */
export const MAX_GPX_CHARACTERS = 20_000_000;

/** Most track or route points the reader takes. */
export const MAX_GPX_POINTS = 250_000;

const POINT_TAG = "<(?:trkpt|rtept)[\\s/>]";

const exceedsPointLimit = (xml: string): boolean => {
  const tag = new RegExp(POINT_TAG, "g");
  let points = 0;
  while (tag.exec(xml) !== null) {
    points += 1;
    if (points > MAX_GPX_POINTS) return true;
  }
  return false;
};

/**
 * Both bounds are checked on the raw text, before the XML parser builds
 * anything from it: a huge file is refused without freezing its caller.
 */
export const assertWithinGpxLimits = (xml: string): void => {
  if (xml.length > MAX_GPX_CHARACTERS) {
    throw createGpxParsingError(
      `GPX text has ${xml.length} characters, over the limit of ${MAX_GPX_CHARACTERS}`,
      "too_large"
    );
  }
  if (exceedsPointLimit(xml)) {
    throw createGpxParsingError(
      `GPX file has more than ${MAX_GPX_POINTS} points`,
      "too_many_points"
    );
  }
};
