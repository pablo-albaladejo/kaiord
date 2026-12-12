import { CURRENT_KRD_VERSION, type KRD } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import { leavesOf } from "../table/krd-leaves";
import {
  ACTIVITIES_CSV_KRD_VERSION,
  activitiesCsvLossReporter,
  activitiesCsvWriter,
} from "./activities-csv";

const T0 = "2025-04-06T07:00:00.000Z";
const T5 = "2025-04-06T07:00:05.000Z";
const T6 = "2025-04-06T07:00:06.000Z";
const T600 = "2025-04-06T07:10:00.000Z";

const everything: KRD = {
  version: "2.0",
  type: "recorded_activity",
  metadata: {
    created: T0,
    manufacturer: "garmin",
    product: "edge",
    serialNumber: "123",
    sport: "cycling",
    subSport: "road",
  },
  sessions: [
    {
      startTime: T5,
      totalElapsedTime: 600,
      totalTimerTime: 590,
      totalDistance: 4000,
      sport: "cycling",
      subSport: "indoor_cycling",
      avgHeartRate: 130,
      maxHeartRate: 150,
      avgCadence: 90,
      maxCadence: 100,
      avgPower: 200,
      maxPower: 400,
      normalizedPower: 210,
      trainingStressScore: 12,
      intensityFactor: 0.7,
      totalCalories: 150,
      totalAscent: 10,
      totalDescent: 9,
      avgSpeed: 6.7,
      maxSpeed: 9.1,
    },
    { startTime: T600, totalElapsedTime: 60, sport: "running" },
  ],
  laps: [{ startTime: T5, totalElapsedTime: 600 }],
  records: [
    { timestamp: T5, position: { lat: 40.1, lon: -3.2 }, power: 200 },
    { timestamp: T6, heartRate: 131 },
  ],
  events: [{ timestamp: T5, eventType: "event_start" }],
  extensions: { fit: { anything: 1 } },
};

describe("activities CSV loss report honesty", () => {
  it("should report every field the row does not write, and only those", async () => {
    // Arrange
    const [, row] = (await activitiesCsvWriter([everything])).split("\r\n");
    const written = new Set(row.split(","));

    // Act
    const reported = activitiesCsvLossReporter(everything).items.flatMap(
      (i) => i.fields
    );

    // Assert
    const unaccounted = [...leavesOf(everything)]
      .filter(([path]) => path !== "version" && path !== "type")
      .filter(([path]) => !reported.includes(path))
      .filter(([, value]) => !written.has(String(value)));
    expect(unaccounted).toEqual([]);
    expect(reported).toEqual(
      expect.arrayContaining(["metadata.created", "metadata.subSport"])
    );
    expect(reported.some((f) => f.startsWith("sessions.0."))).toBe(false);
  });

  it("should declare the KRD format version its columns derive from", () => {
    // Arrange
    const declared = ACTIVITIES_CSV_KRD_VERSION;

    // Act
    const current = CURRENT_KRD_VERSION;

    // Assert
    expect(declared).toBe(current);
  });
});
