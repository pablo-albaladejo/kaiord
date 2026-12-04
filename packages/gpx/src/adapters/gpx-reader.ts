import type { KRD, Logger, TextReader } from "@kaiord/core";
import { createConsoleLogger } from "@kaiord/core";

import { convertGpxToCourse } from "./course-from-gpx";
import { readGpxDocument } from "./gpx-document";
import type { DroppedKind } from "./gpx-dropped";
import { findDroppedKinds } from "./gpx-dropped";
import {
  assertFewEnoughPoints,
  assertGpxSize,
  assertOutlineWithinLimit,
} from "./gpx-limits";
import { outlineGpx } from "./gpx-outline";
import { assertIsAPath } from "./gpx-path-checks";
import { chooseGpxPaths } from "./gpx-paths";
import { parseGpxXml } from "./gpx-xml";
import { convertGpxPartsToTrack, JUMP_METERS } from "./track-from-points";

const DROPPED_LABEL: Record<DroppedKind, string> = {
  waypoints: "waypoints",
  route: "routes beside a track",
  point_times: "per-point times",
  unreadable_elevation: "elevations that are not a number",
  other_names: "track and route names other than the course name",
  unreadable_time: "metadata times that cannot be read",
  metadata: "descriptions and metadata beyond the name",
  extensions: "extensions",
};

export const createGpxReader = (logger?: Logger): TextReader => {
  const log = logger ?? createConsoleLogger();
  return async (xml: string): Promise<KRD> => {
    log.debug("Parsing GPX file", { xmlLength: xml.length });
    assertGpxSize(xml);
    const outline = outlineGpx(xml);
    assertOutlineWithinLimit(outline);
    const gpx = parseGpxXml(xml, outline);
    const paths = chooseGpxPaths(gpx);
    assertFewEnoughPoints(paths.groups);
    const document = readGpxDocument(gpx, paths);
    const { track, jumps } = convertGpxPartsToTrack(document.parts);
    assertIsAPath(track);
    for (const kind of findDroppedKinds(gpx, paths)) {
      log.warn(
        `Lossy conversion: GPX ${DROPPED_LABEL[kind]} are not carried into the course`,
        { kind }
      );
    }
    if (jumps > 0) {
      log.warn(`GPX parts joined across jumps over ${JUMP_METERS} m`, {
        jumps,
      });
    }
    log.info("GPX file parsed", { points: track.length });
    return convertGpxToCourse(document, track);
  };
};

export const gpxReader: TextReader = createGpxReader();
