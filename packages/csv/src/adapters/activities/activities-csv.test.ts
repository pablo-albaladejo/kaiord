import type { KRD } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import {
  ACTIVITIES_CSV_COLUMNS,
  activitiesCsvLossReporter,
  activitiesCsvWriter,
} from "./activities-csv";

const HEADER =
  "date,start_time,sport,sub_sport,duration_s,timer_time_s,distance_m,ascent_m,descent_m,avg_speed_mps,max_speed_mps,avg_heart_rate_bpm,max_heart_rate_bpm,avg_cadence_rpm,max_cadence_rpm,avg_power_w,max_power_w,normalized_power_w,load_tss,intensity_factor,calories_kcal";

const ride: KRD = {
  version: "2.0",
  type: "recorded_activity",
  metadata: {
    created: "2025-03-02T08:00:00.000Z",
    sport: "cycling",
    subSport: "road",
  },
  sessions: [
    {
      startTime: "2025-03-02T08:00:00.000Z",
      totalElapsedTime: 3720,
      totalTimerTime: 3600,
      totalDistance: 30250.5,
      sport: "cycling",
      subSport: "road",
      avgHeartRate: 142,
      maxHeartRate: 171,
      avgCadence: 88,
      maxCadence: 110,
      avgPower: 205,
      maxPower: 640,
      normalizedPower: 221,
      trainingStressScore: 68.4,
      intensityFactor: 0.82,
      totalCalories: 812,
      totalAscent: 410,
      totalDescent: 405,
      avgSpeed: 8.4,
      maxSpeed: 15.2,
    },
  ],
};

const run: KRD = {
  version: "2.0",
  type: "recorded_activity",
  metadata: { created: "2025-03-03T18:30:00.000Z", sport: "running" },
  sessions: [
    {
      startTime: "2025-03-03T18:30:00.000Z",
      totalElapsedTime: 1800,
      totalDistance: 5000,
      sport: "running",
    },
  ],
};

const rowsOf = (csv: string) => csv.trimEnd().split("\r\n");

describe("activities CSV writer", () => {
  it("should write a header and one row per Activity with its totals", async () => {
    // Arrange
    const activities = [ride, run];

    // Act
    const csv = await activitiesCsvWriter(activities);

    // Assert
    expect(rowsOf(csv)).toEqual([
      HEADER,
      "2025-03-02,2025-03-02T08:00:00.000Z,cycling,road,3720,3600,30250.5,410,405,8.4,15.2,142,171,88,110,205,640,221,68.4,0.82,812",
      "2025-03-03,2025-03-03T18:30:00.000Z,running,,1800,,5000,,,,,,,,,,,,,,",
    ]);
  });

  it("should end every line with CRLF as RFC 4180 asks", async () => {
    // Arrange
    const activities = [run];

    // Act
    const csv = await activitiesCsvWriter(activities);

    // Assert
    expect(csv.endsWith("\r\n")).toBe(true);
    expect(csv.split("\r\n")).toEqual([HEADER, expect.any(String), ""]);
  });

  it("should quote a cell that holds a comma, a quote or a line break", async () => {
    // Arrange
    const odd: KRD = {
      ...run,
      sessions: [{ ...run.sessions![0], sport: 'trail, "mud"\nrun' }],
    };

    // Act
    const csv = await activitiesCsvWriter([odd]);

    // Assert
    expect(csv).toContain(',"trail, ""mud""\nrun",');
  });

  it("should write only the header when there is no Activity", async () => {
    // Arrange
    const activities: Array<KRD> = [];

    // Act
    const csv = await activitiesCsvWriter(activities);

    // Assert
    expect(csv).toBe(`${HEADER}\r\n`);
  });

  it("should document a unit for every column", () => {
    // Arrange
    const columns = ACTIVITIES_CSV_COLUMNS;

    // Act
    const missing = columns.filter((c) => c.unit.length === 0);

    // Assert
    expect(columns.map((c) => c.name).join(",")).toBe(HEADER);
    expect(missing).toEqual([]);
  });
});

describe("activities CSV loss reporter", () => {
  it("should report nothing for an Activity whose totals all fit the columns", () => {
    // Arrange
    const krd = ride;

    // Act
    const report = activitiesCsvLossReporter(krd);

    // Assert
    expect(report.items).toEqual([]);
  });

  it("should name the samples, laps, events and device the row drops, with counts", () => {
    // Arrange
    const krd: KRD = {
      ...run,
      metadata: { ...run.metadata, manufacturer: "garmin", product: "fr965" },
      records: [
        { timestamp: "2025-03-03T18:30:00.000Z", heartRate: 120 },
        { timestamp: "2025-03-03T18:30:01.000Z", heartRate: 121 },
        { timestamp: "2025-03-03T18:30:02.000Z", heartRate: 122 },
      ],
      laps: [
        {
          startTime: "2025-03-03T18:30:00.000Z",
          totalElapsedTime: 1800,
        },
      ],
      events: [
        { timestamp: "2025-03-03T18:30:00.000Z", eventType: "event_start" },
      ],
    };

    // Act
    const report = activitiesCsvLossReporter(krd);

    // Assert
    expect(report.items.map((i) => [i.what, i.count])).toEqual([
      ["device", 2],
      ["laps", 1],
      ["samples", krd.records!.length],
      ["events", 1],
    ]);
  });

  it("should report every session after the first as dropped", () => {
    // Arrange
    const swim = { ...run.sessions![0], sport: "swimming" };
    const krd: KRD = { ...run, sessions: [run.sessions![0], swim, swim] };

    // Act
    const report = activitiesCsvLossReporter(krd);

    // Assert
    expect(report.items.map((i) => [i.what, i.count])).toEqual([
      ["extra_sessions", 2],
    ]);
  });

  it("should report a creation time or sport that the row does not repeat", () => {
    // Arrange
    const krd: KRD = {
      ...run,
      metadata: { created: "2025-03-03T18:00:00.000Z", sport: "generic" },
    };

    // Act
    const report = activitiesCsvLossReporter(krd);

    // Assert
    expect(report.items.map((i) => [i.what, i.fields])).toEqual([
      ["created_time", ["metadata.created"]],
      ["sport", ["metadata.sport"]],
    ]);
  });

  it("should report a KRD that is not an Activity as lost whole and leave it out of the file", async () => {
    // Arrange
    const workout: KRD = {
      version: "2.0",
      type: "structured_workout",
      metadata: { created: "2025-03-01T00:00:00.000Z", sport: "cycling" },
    };

    // Act
    const report = activitiesCsvLossReporter(workout);
    const csv = await activitiesCsvWriter([workout, run]);

    // Assert
    expect(report.items.map((i) => [i.what, i.count])).toEqual([
      ["whole_item", 1],
    ]);
    expect(rowsOf(csv)).toHaveLength(2);
  });
});
