import type { LossReport } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import {
  buildActivity,
  placedRecord,
  RIDE_START,
  unplacedRecord,
} from "../test-utils/build-activity";
import { gpxLossReporter } from "./gpx-loss-reporter";

const kindsAndCounts = (report: LossReport) =>
  report.items.map(({ what, count }) => [what, count]);

describe("gpxLossReporter", () => {
  it("should report nothing for an activity that is only its track", () => {
    // Arrange
    const activity = buildActivity([
      placedRecord(0, { altitude: 650 }),
      placedRecord(1),
    ]);

    // Act
    const report = gpxLossReporter(activity);

    // Assert
    expect(report.items).toStrictEqual([]);
  });

  it("should report every sample value beside position, altitude and time", () => {
    // Arrange
    const activity = buildActivity([
      placedRecord(0, { heartRate: 120, power: 200 }),
      placedRecord(1, { cadence: 90 }),
    ]);

    // Act
    const report = gpxLossReporter(activity);

    // Assert
    expect(report.items).toStrictEqual([
      {
        what: "sample_values",
        count: 3,
        reasons: ["A GPX track point holds position, altitude and time only"],
        fields: ["records.0.heartRate", "records.0.power", "records.1.cadence"],
      },
    ]);
  });

  it("should report each sample without a position as dropped whole", () => {
    // Arrange
    const activity = buildActivity([
      placedRecord(0),
      unplacedRecord(1, { heartRate: 130 }),
      unplacedRecord(2),
    ]);

    // Act
    const report = gpxLossReporter(activity);

    // Assert
    expect(report.items).toStrictEqual([
      {
        what: "unplaced_samples",
        count: 2,
        reasons: ["A GPX track point needs a position"],
        fields: ["records.1", "records.2"],
      },
    ]);
  });

  it("should report totals, laps, events, sub-sport, device and extensions once per concept", () => {
    // Arrange
    const activity = buildActivity([placedRecord(0)], {
      metadata: {
        created: RIDE_START,
        sport: "cycling",
        subSport: "road",
        manufacturer: "synthetic",
        product: "bike-computer",
      },
      sessions: [
        { startTime: RIDE_START, totalElapsedTime: 60, sport: "cycling" },
      ],
      laps: [
        { startTime: RIDE_START, totalElapsedTime: 30 },
        { startTime: RIDE_START, totalElapsedTime: 30 },
      ],
      events: [{ timestamp: RIDE_START, eventType: "event_start" }],
      extensions: { fit: { developerFields: 1 } },
    });

    // Act
    const report = gpxLossReporter(activity);

    // Assert
    expect(kindsAndCounts(report)).toStrictEqual([
      ["sub_sport", 1],
      ["device", 2],
      ["activity_totals", 1],
      ["laps", 2],
      ["events", 1],
      ["format_extensions", 1],
    ]);
  });

  it("should report the whole item when there is no track to write", () => {
    // Arrange
    const indoor = buildActivity([unplacedRecord(0, { power: 150 })]);

    // Act
    const report = gpxLossReporter(indoor);

    // Assert
    expect(report.items).toStrictEqual([
      {
        what: "whole_item",
        count: 1,
        reasons: ["GPX is written for a recorded activity with a track"],
        fields: [""],
      },
    ]);
  });
});
