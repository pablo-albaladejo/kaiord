import type { KRD } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import { createInMemoryPersistence } from "../../test-utils/in-memory-persistence";
import {
  buildActivityRecord,
  buildSourceActivityRecord,
} from "../../types/activity-record";
import { activitiesCsvTakeTarget } from "../../utils/activities-csv-take-target";
import { selectActivities } from "./select-activities";
import { take } from "./take";

const PROFILE = "p-1";

const recorded: KRD = {
  version: "2.0",
  type: "recorded_activity",
  metadata: { created: "2025-05-10T07:00:00.000Z", sport: "running" },
  sessions: [
    {
      startTime: "2025-05-10T07:00:00.000Z",
      totalElapsedTime: 2700,
      totalDistance: 8000,
      sport: "running",
      avgHeartRate: 150,
      trainingStressScore: 55,
    },
  ],
  records: [
    { timestamp: "2025-05-10T07:00:00.000Z", heartRate: 140 },
    { timestamp: "2025-05-10T07:00:01.000Z", heartRate: 141 },
  ],
};

const seed = async () => {
  const persistence = createInMemoryPersistence();
  await persistence.activities.upsertByExternalId(
    buildActivityRecord({
      profileId: PROFILE,
      date: "2025-05-10",
      sport: "running",
      sourceBridgeId: "fit-import",
      externalId: "hash-1",
      linkedWorkoutId: null,
      krd: recorded,
    })
  );
  await persistence.activities.upsertByExternalId(
    buildSourceActivityRecord({
      profileId: PROFILE,
      date: "2025-05-12",
      sport: "cycling",
      sourceBridgeId: "garmin",
      externalId: "g-2",
      durationSeconds: 3600,
      distanceMeters: 30000,
      avgHeartRate: 132,
      totalCalories: 700,
    })
  );
  return persistence;
};

const decode = (bytes: Uint8Array) =>
  new TextDecoder().decode(bytes).trimEnd().split("\r\n");

describe("take Activities to CSV", () => {
  it("should write one CSV file with a row of totals per Activity in date order", async () => {
    // Arrange
    const persistence = await seed();
    const selection = await selectActivities(persistence.activities, PROFILE);
    const target = await activitiesCsvTakeTarget(new Date("2025-06-01"));

    // Act
    const result = await take(selection, target);

    // Assert
    expect(result.files.map((f) => f.name)).toEqual([
      "kaiord-activities-2025-06-01.csv",
    ]);
    const [header, run, ride] = decode(result.files[0].bytes);
    expect(header).toMatch(
      /^date,start_time,sport,sub_sport,duration_s,timer_time_s,distance_m,/
    );
    expect(run).toBe(
      "2025-05-10,2025-05-10T07:00:00.000Z,running,,2700,,8000,,,,,150,,,,,,,55,,"
    );
    expect(ride).toBe(
      "2025-05-12,2025-05-12T00:00:00.000Z,cycling,,3600,,30000,,,,,132,,,,,,,,,700"
    );
  });

  it("should name in the Loss notice the per-second samples CSV drops", async () => {
    // Arrange
    const persistence = await seed();
    const selection = await selectActivities(persistence.activities, PROFILE);
    const target = await activitiesCsvTakeTarget(new Date("2025-06-01"));

    // Act
    const result = await take(selection, target);

    // Assert
    expect(result.lossNotice.items.map((i) => [i.what, i.count])).toEqual([
      ["samples", recorded.records!.length],
    ]);
    const written = new TextDecoder().decode(result.files[0].bytes);
    expect(written).not.toContain("140");
    expect(written).not.toContain("141");
  });

  it("should take only the Activities of the profile and the range of Days asked for", async () => {
    // Arrange
    const persistence = await seed();
    const range = { start: "2025-05-11", end: "2025-05-31" };

    // Act
    const selection = await selectActivities(
      persistence.activities,
      PROFILE,
      range
    );
    const other = await selectActivities(persistence.activities, "p-2");

    // Assert
    expect(selection.map((s) => s.krd.metadata.sport)).toEqual(["cycling"]);
    expect(other).toEqual([]);
  });
});
