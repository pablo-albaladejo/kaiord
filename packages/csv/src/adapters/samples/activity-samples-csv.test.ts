import type { KRD } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import { leavesOf } from "../table/krd-leaves";
import {
  activitySamplesCsvLossReporter,
  activitySamplesCsvWriter,
} from "./activity-samples-csv";

const HEADER =
  "timestamp,elapsed_s,lat,lon,altitude_m,distance_m,speed_mps,heart_rate_bpm,cadence_rpm,power_w,temperature_c,vertical_oscillation_mm,stance_time_ms,step_length_mm";

const run: KRD = {
  version: "2.0",
  type: "recorded_activity",
  metadata: { created: "2025-06-01T07:00:00.000Z", sport: "running" },
  sessions: [
    {
      startTime: "2025-06-01T07:00:00.000Z",
      totalElapsedTime: 2,
      sport: "running",
    },
  ],
  laps: [{ startTime: "2025-06-01T07:00:00.000Z", totalElapsedTime: 2 }],
  records: [
    {
      timestamp: "2025-06-01T07:00:00.000Z",
      position: { lat: 40.4168, lon: -3.7038 },
      altitude: 655.2,
      distance: 0,
      speed: 3.1,
      heartRate: 120,
      cadence: 84,
      power: 240,
      temperature: 18,
      verticalOscillation: 92,
      stanceTime: 251,
      stepLength: 1100,
    },
    { timestamp: "2025-06-01T07:00:01.000Z", heartRate: 121 },
    { timestamp: "2025-06-01T07:00:02.000Z", speed: 3.2 },
  ],
  events: [{ timestamp: "2025-06-01T07:00:00.000Z", eventType: "event_start" }],
};

const rowsOf = (csv: string) => csv.trimEnd().split("\r\n");

describe("activity samples CSV writer", () => {
  it("should write one row per per-second sample of the Activity", async () => {
    // Arrange
    const activity = run;

    // Act
    const csv = await activitySamplesCsvWriter(activity);

    // Assert
    expect(rowsOf(csv)).toEqual([
      HEADER,
      "2025-06-01T07:00:00.000Z,0,40.4168,-3.7038,655.2,0,3.1,120,84,240,18,92,251,1100",
      "2025-06-01T07:00:01.000Z,1,,,,,,121,,,,,,",
      "2025-06-01T07:00:02.000Z,2,,,,,3.2,,,,,,,",
    ]);
  });

  it("should write only the header for an Activity with no samples", async () => {
    // Arrange
    const summaryOnly: KRD = { ...run, records: undefined };

    // Act
    const csv = await activitySamplesCsvWriter(summaryOnly);

    // Assert
    expect(csv).toBe(`${HEADER}\r\n`);
  });
});

describe("activity samples CSV loss report", () => {
  it("should name everything but the samples as dropped", () => {
    // Arrange
    const activity = run;

    // Act
    const report = activitySamplesCsvLossReporter(activity);

    // Assert
    expect(report.items.map((i) => [i.what, i.count])).toEqual([
      ["created_time", 1],
      ["sport", 1],
      ["activity_totals", 1],
      ["laps", 1],
      ["events", 1],
    ]);
  });

  it("should leave no sample value unwritten and unreported", async () => {
    // Arrange
    const csv = await activitySamplesCsvWriter(run);

    // Act
    const reported = activitySamplesCsvLossReporter(run).items.flatMap(
      (i) => i.fields
    );

    // Assert
    const unaccounted = [...leavesOf(run)]
      .filter(([path]) => path !== "version" && path !== "type")
      .filter(([path]) => !reported.includes(path))
      .filter(([, value]) => !csv.includes(String(value)));
    expect(unaccounted).toEqual([]);
    expect(reported.some((f) => f.startsWith("records."))).toBe(false);
  });

  it("should report a Workout as a whole item it does not write", () => {
    // Arrange
    const workout: KRD = {
      version: "2.0",
      type: "structured_workout",
      metadata: { created: "2025-06-01T07:00:00.000Z" },
    };

    // Act
    const report = activitySamplesCsvLossReporter(workout);

    // Assert
    expect(report.items.map((i) => i.what)).toEqual(["whole_item"]);
  });
});
