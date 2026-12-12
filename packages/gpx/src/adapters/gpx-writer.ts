import type { KRD, Logger, TextWriter } from "@kaiord/core";
import { createConsoleLogger } from "@kaiord/core";
import { XMLBuilder } from "fast-xml-parser";

import { gpxLossReporter } from "./gpx-loss-reporter";
import { assertHasGpxTrack } from "./gpx-refusal";
import type { PlacedRecord } from "./gpx-track";
import { placedRecordsOf } from "./gpx-track";

const GPX_NAMESPACE = "http://www.topografix.com/GPX/1/1";

const builder = new XMLBuilder({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  format: true,
  suppressEmptyNode: true,
});

const trackPoint = (record: PlacedRecord) => ({
  "@_lat": String(record.position.lat),
  "@_lon": String(record.position.lon),
  ...(record.altitude === undefined ? {} : { ele: String(record.altitude) }),
  time: record.timestamp,
});

const gpxDocument = (krd: KRD) => ({
  "?xml": { "@_version": "1.0", "@_encoding": "UTF-8" },
  gpx: {
    "@_version": "1.1",
    "@_creator": "Kaiord",
    "@_xmlns": GPX_NAMESPACE,
    metadata: { time: krd.metadata.created },
    trk: {
      ...(krd.metadata.sport ? { type: krd.metadata.sport } : {}),
      trkseg: { trkpt: placedRecordsOf(krd).map(trackPoint) },
    },
  },
});

/**
 * Writes the track of a recorded activity as GPX 1.1: one track point per
 * sample with a position, with its altitude and time, the sport as the
 * track's `type` and the creation time as the file's. Everything else is
 * left out, and said so once per concept on the logger; `gpxLossReporter`
 * states the same before writing.
 */
export const createGpxWriter = (logger?: Logger): TextWriter => {
  const log = logger ?? createConsoleLogger();
  return async (krd: KRD): Promise<string> => {
    assertHasGpxTrack(krd);
    for (const item of gpxLossReporter(krd).items) {
      log.warn(`Lossy conversion: GPX does not carry ${item.what}`, {
        loss: item.what,
        count: item.count,
      });
    }
    return builder.build(gpxDocument(krd)) as string;
  };
};

export const gpxWriter: TextWriter = createGpxWriter();
