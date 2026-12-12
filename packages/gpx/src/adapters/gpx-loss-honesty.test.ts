import type { KRD } from "@kaiord/core";
import { XMLParser } from "fast-xml-parser";
import { describe, expect, it } from "vitest";

import {
  buildActivity,
  placedRecord,
  RIDE_START,
  unplacedRecord,
} from "../test-utils/build-activity";
import { gpxLossReporter } from "./gpx-loss-reporter";
import { gpxWriter } from "./gpx-writer";

type Point = { lat: string; lon: string; ele?: string; time: string };

const leaves = (value: unknown, path = ""): Map<string, unknown> => {
  if (value === null || typeof value !== "object") {
    return new Map([[path, value]]);
  }
  return new Map(
    Object.entries(value).flatMap(([key, child]) => [
      ...leaves(child, path ? `${path}.${key}` : key),
    ])
  );
};

/** The KRD leaves a GPX text holds, keyed back to the input's paths. */
const keptBy = (xml: string, krd: KRD): Map<string, unknown> => {
  const gpx = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
    parseTagValue: false,
    isArray: (name) => name === "trkpt",
  }).parse(xml).gpx;
  const points: Array<Point> = gpx.trk.trkseg.trkpt;
  const placed = (krd.records ?? [])
    .map((record, index) => ({ record, index }))
    .filter(({ record }) => record.position !== undefined);
  const kept = new Map<string, unknown>([
    ["metadata.created", gpx.metadata.time],
    ["metadata.sport", gpx.trk.type],
  ]);
  placed.forEach(({ index }, i) => {
    const point = points[i] as Point;
    kept.set(`records.${index}.timestamp`, point.time);
    kept.set(`records.${index}.position.lat`, Number(point.lat));
    kept.set(`records.${index}.position.lon`, Number(point.lon));
    if (point.ele !== undefined) {
      kept.set(`records.${index}.altitude`, Number(point.ele));
    }
  });
  return kept;
};

const under = (leaf: string, field: string) =>
  field === "" || leaf === field || leaf.startsWith(`${field}.`);

const RIDE_SECONDS = 3;

describe("GPX loss report against the written file", () => {
  it("should report every value the file leaves out and nothing it keeps", async () => {
    // Arrange
    const activity = buildActivity(
      [
        placedRecord(0, { altitude: 650, heartRate: 120, power: 180 }),
        unplacedRecord(1, { heartRate: 121, speed: 8.2 }),
        placedRecord(2, { altitude: 651.25, cadence: 85, temperature: 21 }),
        placedRecord(RIDE_SECONDS, { distance: 12.5 }),
      ],
      {
        metadata: {
          created: RIDE_START,
          sport: "cycling",
          subSport: "road",
          serialNumber: "0001",
        },
        sessions: [{ startTime: RIDE_START, totalElapsedTime: RIDE_SECONDS }],
        laps: [{ startTime: RIDE_START, totalElapsedTime: RIDE_SECONDS }],
        events: [{ timestamp: RIDE_START, eventType: "event_start" }],
        extensions: { fit: { anything: true } },
      }
    );
    const input = leaves(activity);
    input.delete("version");
    input.delete("type");

    // Act
    const kept = keptBy(await gpxWriter(activity), activity);
    const reported = gpxLossReporter(activity).items.flatMap((i) => i.fields);

    // Assert
    const lostButUnreported = [...input.keys()].filter(
      (leaf) => !kept.has(leaf) && !reported.some((f) => under(leaf, f))
    );
    const reportedButKept = [...kept.keys()].filter((leaf) =>
      reported.some((f) => under(leaf, f))
    );
    const changed = [...kept].filter(([leaf, v]) => input.get(leaf) !== v);
    expect(lostButUnreported).toStrictEqual([]);
    expect(reportedButKept).toStrictEqual([]);
    expect(changed).toStrictEqual([]);
  });
});
