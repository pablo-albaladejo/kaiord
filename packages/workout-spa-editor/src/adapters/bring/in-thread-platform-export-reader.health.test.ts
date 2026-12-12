import { readFileSync } from "node:fs";
import { join } from "node:path";

import { zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { createInThreadPlatformExportReader } from "./in-thread-platform-export-reader";

const FIXTURES = join(__dirname, "../../../../../test-fixtures");
const fixture = (path: string) =>
  new Uint8Array(readFileSync(join(FIXTURES, path)));

const asFile = (name: string, bytes: Uint8Array) =>
  new File([bytes as BlobPart], name);

// Synthetic only: Garmin SDK sample FIT files, plus a JSON file shaped like
// a health summary to stand for the JSON Garmin keeps some health data in.
const healthExport = () =>
  zipSync({
    "wellness/sleep-1.fit": fixture("fit/HealthSleepOvernight.fit"),
    "wellness/sleep-2.fit": fixture("fit/HealthSleepFullNight.fit"),
    "wellness/hrv.fit": fixture("fit/HealthHrvOvernight.fit"),
    "wellness/monitoring.fit": fixture("fit/HealthMonitoringStressDay.fit"),
    "wellness/weight.fit": fixture("fit/WeightScaleSingleUser.fit"),
    "wellness/sleepData.json": new TextEncoder().encode(
      JSON.stringify([{ calendarDate: "2026-01-01", deepSleepSeconds: 3600 }])
    ),
  });

describe("createInThreadPlatformExportReader with health files", () => {
  it("should count the health records of a Platform export per health kind", async () => {
    // Arrange
    const reader = createInThreadPlatformExportReader();

    // Act
    const reading = await reader.read([asFile("export.zip", healthExport())]);

    // Assert
    const healthFiles = 5;
    expect(reading.countsByKind.health).toBe(healthFiles);
    expect(reading.countsByHealthKind).toEqual({
      sleep_record: 2,
      weight_measurement: 1,
      hrv_summary: 1,
      daily_wellness: 1,
      body_composition: 0,
      stress_episode: 0,
    });
  });

  it("should list a JSON file that is not KRD as not read, with its own reason", async () => {
    // Arrange
    const reader = createInThreadPlatformExportReader();

    // Act
    const reading = await reader.read([asFile("export.zip", healthExport())]);

    // Assert
    expect(reading.unreadable).toEqual([
      { name: "wellness/sleepData.json", reason: "jsonNotKrd" },
    ]);
  });
});
