import type { Logger } from "@kaiord/core";
import { KrdValidationError, toText } from "@kaiord/core";
import { XMLParser } from "fast-xml-parser";
import { describe, expect, it } from "vitest";

import {
  buildActivity,
  placedRecord,
  RIDE_START,
  unplacedRecord,
} from "../test-utils/build-activity";
import { validateGpxSchema } from "../test-utils/validate-gpx-schema";
import { createGpxWriter, gpxWriter } from "./gpx-writer";

const readBack = (xml: string) =>
  new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "",
    parseTagValue: false,
    parseAttributeValue: false,
    isArray: (name) => ["trk", "trkseg", "trkpt"].includes(name),
  }).parse(xml).gpx;

const RIDE_SECONDS = 3;
// XSD validation starts a Java subprocess.
const XSD_TIMEOUT_MS = 60_000;

describe("gpxWriter", () => {
  it("should write each positioned sample as a track point with its time", async () => {
    // Arrange
    const activity = buildActivity([
      placedRecord(0, { altitude: 650.5 }),
      placedRecord(1),
    ]);

    // Act
    const xml = await toText(activity, gpxWriter);

    // Assert
    const points = readBack(xml).trk[0].trkseg[0].trkpt;
    expect(points).toStrictEqual([
      {
        lat: "40",
        lon: "-3",
        ele: "650.5",
        time: "2024-05-01T08:00:00.000Z",
      },
      { lat: "40.001", lon: "-3", time: "2024-05-01T08:00:01.000Z" },
    ]);
  });

  it("should date the file with the activity's creation time", async () => {
    // Arrange
    const activity = buildActivity([placedRecord(0), placedRecord(1)]);

    // Act
    const xml = await toText(activity, gpxWriter);

    // Assert
    expect(readBack(xml).metadata.time).toBe(RIDE_START);
  });

  it(
    "should write a text that validates against the GPX 1.1 schema",
    async () => {
      // Arrange
      const activity = buildActivity(
        [
          placedRecord(0, { altitude: 650, heartRate: 120, power: 180 }),
          unplacedRecord(1, { heartRate: 121 }),
          placedRecord(2, { altitude: 651.2, cadence: 85 }),
          placedRecord(RIDE_SECONDS),
        ],
        {
          laps: [{ startTime: RIDE_START, totalElapsedTime: RIDE_SECONDS }],
          extensions: { fit: { anything: true } },
        }
      );
      const xml = await toText(activity, gpxWriter);

      // Act
      const result = await validateGpxSchema(xml);

      // Assert
      expect(result.messages).toStrictEqual([]);
      expect(result.valid).toBe(true);
    },
    XSD_TIMEOUT_MS
  );

  it("should leave out the samples that have no position", async () => {
    // Arrange
    const activity = buildActivity([
      placedRecord(0),
      unplacedRecord(1),
      placedRecord(2),
    ]);

    // Act
    const xml = await toText(activity, gpxWriter);

    // Assert
    const times = readBack(xml).trk[0].trkseg[0].trkpt.map(
      (point: { time: string }) => point.time
    );
    expect(times).toStrictEqual([
      "2024-05-01T08:00:00.000Z",
      "2024-05-01T08:00:02.000Z",
    ]);
  });

  it("should refuse an activity with no positioned sample", async () => {
    // Arrange
    const indoor = buildActivity([unplacedRecord(0), unplacedRecord(1)]);

    // Act
    const writing = gpxWriter(indoor);

    // Assert
    await expect(writing).rejects.toBeInstanceOf(KrdValidationError);
  });

  it("should refuse a KRD that is not a recorded activity", async () => {
    // Arrange
    const workout = buildActivity([placedRecord(0)], {
      type: "structured_workout",
    });

    // Act
    const writing = gpxWriter(workout);

    // Assert
    await expect(writing).rejects.toBeInstanceOf(KrdValidationError);
  });

  it("should name the activity's sport as the track's type", async () => {
    // Arrange
    const activity = buildActivity([placedRecord(0)]);

    // Act
    const xml = await toText(activity, gpxWriter);

    // Assert
    expect(readBack(xml).trk[0].type).toBe("cycling");
  });

  it("should warn once per concept it leaves out", async () => {
    // Arrange
    const warned: Array<unknown> = [];
    const quiet = () => {};
    const logger: Logger = {
      debug: quiet,
      info: quiet,
      error: quiet,
      warn: (_message, context) => warned.push(context?.loss),
    };
    const activity = buildActivity([
      placedRecord(0, { heartRate: 120, power: 200 }),
      unplacedRecord(1),
    ]);

    // Act
    await createGpxWriter(logger)(activity);

    // Assert
    expect(warned).toStrictEqual(["sample_values", "unplaced_samples"]);
  });
});
