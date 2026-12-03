import type { KRD, Logger, TextReader } from "@kaiord/core";
import { createConsoleLogger } from "@kaiord/core";

import { convertGpxToCourse } from "./course-from-gpx";
import { readGpxDocument } from "./gpx-document";
import type { DroppedKind } from "./gpx-dropped";
import { findDroppedKinds } from "./gpx-dropped";
import { assertWithinGpxLimits } from "./gpx-limits";
import { assertIsAPath } from "./gpx-path-checks";
import { parseGpxXml } from "./gpx-xml";
import { convertGpxPartsToTrack } from "./track-from-points";

const DROPPED_LABEL: Record<DroppedKind, string> = {
  waypoints: "waypoints",
  point_times: "per-point times",
  metadata: "descriptions and metadata beyond the name",
  extensions: "extensions",
};

export const createGpxReader = (logger?: Logger): TextReader => {
  const log = logger ?? createConsoleLogger();
  return async (xml: string): Promise<KRD> => {
    log.debug("Parsing GPX file", { xmlLength: xml.length });
    assertWithinGpxLimits(xml);
    const gpx = parseGpxXml(xml);
    const document = readGpxDocument(gpx);
    const { track, jumps } = convertGpxPartsToTrack(document.parts);
    assertIsAPath(track);
    for (const kind of findDroppedKinds(gpx)) {
      log.warn(
        `Lossy conversion: GPX ${DROPPED_LABEL[kind]} are not carried into the course`,
        { kind }
      );
    }
    if (jumps > 0) {
      log.warn("GPX parts joined across jumps over 200 m", { jumps });
    }
    log.info("GPX file parsed", { points: track.length });
    return convertGpxToCourse(document, track);
  };
};

export const gpxReader: TextReader = createGpxReader();
