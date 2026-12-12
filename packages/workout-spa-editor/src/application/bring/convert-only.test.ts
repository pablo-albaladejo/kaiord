import { describe, expect, it } from "vitest";

import type { KRD } from "../../types/krd";
import { convertOnly } from "./convert-only";
import type { PlatformExportReading } from "./platform-export-types";

const krdOf = (type: KRD["type"], name: string): KRD => ({
  version: "1.0",
  type,
  metadata: { created: "2026-01-01T00:00:00Z", sport: "cycling" },
  extensions: { structured_workout: { name, sport: "cycling", steps: [] } },
});

const reading: PlatformExportReading = {
  items: [
    {
      name: "a/ride.fit",
      kind: "workout",
      krd: krdOf("structured_workout", "1"),
    },
    {
      name: "b/ride.fit",
      kind: "workout",
      krd: krdOf("structured_workout", "2"),
    },
    {
      name: "c/run.fit",
      kind: "activity",
      krd: krdOf("recorded_activity", "3"),
    },
  ],
  countsByKind: { workout: 2, activity: 1, health: 0 },
  countsByHealthKind: {
    sleep_record: 0,
    weight_measurement: 0,
    hrv_summary: 0,
    daily_wellness: 0,
    body_composition: 0,
    stress_episode: 0,
  },
  unreadable: [],
};

describe("convertOnly", () => {
  it("should turn every item into a file of the chosen format, one name per file", async () => {
    // Arrange
    const write = async (krd: KRD) => new TextEncoder().encode(krd.type);

    // Act
    const result = await convertOnly(reading, "tcx", { write });

    // Assert
    expect(result.files.map((file) => file.name)).toEqual([
      "ride.tcx",
      "ride-2.tcx",
      "run.tcx",
    ]);
    expect(result.notConverted).toEqual([]);
  });

  it("should list the items the chosen format cannot hold instead of failing the whole run", async () => {
    // Arrange
    const write = async (krd: KRD) => {
      if (krd.type === "recorded_activity") throw new Error("no activities");
      return new Uint8Array([1]);
    };

    // Act
    const result = await convertOnly(reading, "zwo", { write });

    // Assert
    expect(result.files.map((file) => file.name)).toEqual([
      "ride.zwo",
      "ride-2.zwo",
    ]);
    expect(result.notConverted).toEqual(["c/run.fit"]);
  });
});
