import { createGpxParsingError } from "@kaiord/core";

/** Longest text the reader takes, in characters (about 20 MB of GPX). */
export const MAX_GPX_CHARACTERS = 20_000_000;

/** Most points the reader takes: the track points, or the route points of a file with none. */
export const MAX_GPX_POINTS = 250_000;

type PointTag = "trkpt" | "rtept";

// A comment or character data can quote a point tag that is not a point.
const TOKEN = "<!--|<!\\[CDATA\\[|<(trkpt|rtept)[\\s/>]";
const CLOSER = { "<!--": "-->", "<![CDATA[": "]]>" } as const;

const isOpener = (text: string): text is keyof typeof CLOSER => text in CLOSER;

const countPointTags = (xml: string): Record<PointTag, number> => {
  const counts = { trkpt: 0, rtept: 0 };
  const token = new RegExp(TOKEN, "g");
  for (let found = token.exec(xml); found; found = token.exec(xml)) {
    const [text, tag] = found;
    if (tag === "trkpt" || tag === "rtept") counts[tag] += 1;
    if (!isOpener(text)) continue;
    const closer = CLOSER[text];
    const end = xml.indexOf(closer, token.lastIndex);
    if (end < 0) break;
    token.lastIndex = end + closer.length;
  }
  return counts;
};

const tooManyPoints = () =>
  createGpxParsingError(
    `GPX file has more than ${MAX_GPX_POINTS} points`,
    "too_many_points"
  );

/**
 * Both bounds are checked on the raw text, before the XML parser builds
 * anything from it: a huge file is refused without freezing its caller.
 * Only the points that will be read count: the track points, or the route
 * points of a file with no track point.
 */
export const assertWithinGpxLimits = (xml: string): void => {
  if (xml.length > MAX_GPX_CHARACTERS) {
    throw createGpxParsingError(
      `GPX text has ${xml.length} characters, over the limit of ${MAX_GPX_CHARACTERS}`,
      "too_large"
    );
  }
  const { trkpt, rtept } = countPointTags(xml);
  if ((trkpt > 0 ? trkpt : rtept) > MAX_GPX_POINTS) throw tooManyPoints();
};

/**
 * The same bound on the groups actually chosen, before any point is read.
 * The count on the text cannot see where a tag sits: a track point outside
 * any segment is not read, and the file is then read from its routes.
 */
export const assertFewEnoughPoints = (groups: unknown[][]): void => {
  const points = groups.reduce((sum, group) => sum + group.length, 0);
  if (points > MAX_GPX_POINTS) throw tooManyPoints();
};
