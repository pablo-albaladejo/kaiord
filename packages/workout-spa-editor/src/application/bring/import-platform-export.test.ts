import { describe, expect, it } from "vitest";

import { createInMemoryPersistence } from "../../test-utils/in-memory-persistence";
import type { KRD } from "../../types/krd";
import { importPlatformExport } from "./import-platform-export";
import type {
  PlatformExportItem,
  PlatformExportReading,
} from "./platform-export-types";

const PROFILE_ID = "athlete-1";
const ONE_HOUR_S = 3600;
const WEIGHT_KG = 70;
const BASE_DURATION_S = 600;
const LARGE_EXPORT = 120;
const BATCHES_AFTER_THE_FIRST = 4;
const HALF_EXPORT = LARGE_EXPORT / 2;

const plannedWorkout = (name: string, created: string): KRD => ({
  version: "1.0",
  type: "structured_workout",
  metadata: { created, sport: "running" },
  extensions: { structured_workout: { name, sport: "running", steps: [] } },
});

const recordedActivity = (startTime: string, seconds: number): KRD => ({
  version: "1.0",
  type: "recorded_activity",
  metadata: { created: startTime, sport: "cycling" },
  sessions: [
    {
      startTime,
      totalElapsedTime: seconds,
      totalTimerTime: seconds,
      sport: "cycling",
    },
  ],
});

const weightReading = (measuredAt: string, weightKilograms: number): KRD => ({
  version: "2.0",
  type: "weight_measurement",
  metadata: { created: measuredAt },
  extensions: {
    health: {
      weight: { kind: "weight", version: "2.0", measuredAt, weightKilograms },
    },
  },
});

const readingOf = (
  items: Array<PlatformExportItem>
): PlatformExportReading => ({
  items,
  countsByKind: {
    workout: items.filter((i) => i.kind === "workout").length,
    activity: items.filter((i) => i.kind === "activity").length,
    health: items.filter((i) => i.kind === "health").length,
  },
  countsByHealthKind: {
    sleep_record: 0,
    weight_measurement: 0,
    hrv_summary: 0,
    daily_wellness: 0,
    body_composition: 0,
    stress_episode: 0,
  },
  unreadable: [],
});

const mixedExport = () =>
  readingOf([
    {
      name: "export/intervals.fit",
      kind: "workout",
      krd: plannedWorkout("Intervals", "2026-03-02T12:00:00.000Z"),
    },
    {
      name: "export/ride.fit",
      kind: "activity",
      krd: recordedActivity("2026-03-04T12:00:00.000Z", ONE_HOUR_S),
    },
    {
      name: "export/weight.fit",
      kind: "health",
      krd: weightReading("2026-03-05T12:00:00.000Z", WEIGHT_KG),
    },
  ]);

const noYield = async () => undefined;

describe("importPlatformExport", () => {
  it("should keep each item on its Day, planned Workouts apart from done Activities", async () => {
    // Arrange
    const persistence = createInMemoryPersistence();

    // Act
    const result = await importPlatformExport(mixedExport(), {
      persistence,
      profileId: PROFILE_ID,
      yieldToMain: noYield,
    });

    // Assert
    expect(result.kept).toEqual({ workout: 1, activity: 1, health: 1 });
    const workouts = await persistence.workouts.getByProfileAndDateRange(
      PROFILE_ID,
      "2026-03-01",
      "2026-03-31"
    );
    expect(workouts.map((w) => [w.date, w.krd?.type])).toEqual([
      ["2026-03-02", "structured_workout"],
    ]);
    const activities = await persistence.activities.getByProfileAndDateRange(
      PROFILE_ID,
      "2026-03-01",
      "2026-03-31"
    );
    expect(activities.map((a) => [a.date, a.sport, a.durationSeconds])).toEqual(
      [["2026-03-04", "cycling", ONE_HOUR_S]]
    );
    const weights = await persistence.healthWeight.getByProfileAndDateRange(
      PROFILE_ID,
      "2026-03-01",
      "2026-03-31"
    );
    expect(weights.map((w) => w.date)).toEqual(["2026-03-05"]);
  });

  it("should write nothing new when the same export is imported twice", async () => {
    // Arrange
    const persistence = createInMemoryPersistence();
    const deps = { persistence, profileId: PROFILE_ID, yieldToMain: noYield };
    await importPlatformExport(mixedExport(), deps);

    // Act
    const second = await importPlatformExport(mixedExport(), deps);

    // Assert
    expect(second.kept).toEqual({ workout: 0, activity: 0, health: 0 });
    expect(second.alreadyKept).toEqual({ workout: 1, activity: 1, health: 1 });
    const range = [PROFILE_ID, "2026-03-01", "2026-03-31"] as const;
    expect(
      await persistence.workouts.getByProfileAndDateRange(...range)
    ).toHaveLength(1);
    expect(
      await persistence.activities.getByProfileAndDateRange(...range)
    ).toHaveLength(1);
    expect(
      await persistence.healthWeight.getByProfileAndDateRange(...range)
    ).toHaveLength(1);
  });

  it("should keep the same planned Workout once for each athlete", async () => {
    // Arrange
    const persistence = createInMemoryPersistence();
    await importPlatformExport(mixedExport(), {
      persistence,
      profileId: PROFILE_ID,
      yieldToMain: noYield,
    });

    // Act
    const other = await importPlatformExport(mixedExport(), {
      persistence,
      profileId: "athlete-2",
      yieldToMain: noYield,
    });

    // Assert
    expect(other.kept).toEqual({ workout: 1, activity: 1, health: 1 });
  });

  it("should report progress on every item and hand the thread back between batches of a large export", async () => {
    // Arrange
    const persistence = createInMemoryPersistence();
    const items: Array<PlatformExportItem> = Array.from(
      { length: LARGE_EXPORT },
      (_, n) => ({
        name: `export/ride-${n}.fit`,
        kind: "activity",
        krd: recordedActivity("2026-03-04T12:00:00.000Z", BASE_DURATION_S + n),
      })
    );
    const progress: Array<number> = [];
    let yields = 0;

    // Act
    const result = await importPlatformExport(readingOf(items), {
      persistence,
      profileId: PROFILE_ID,
      onProgress: ({ done, total }) => progress.push(done / total),
      yieldToMain: async () => {
        yields += 1;
      },
    });

    // Assert
    expect(result.kept.activity).toBe(LARGE_EXPORT);
    expect(progress).toHaveLength(LARGE_EXPORT);
    expect(progress.at(-1)).toBe(1);
    expect(yields).toBe(BATCHES_AFTER_THE_FIRST);
  });

  it("should let a timer queued before a large Import run before the Import ends", async () => {
    // Arrange
    const persistence = createInMemoryPersistence();
    const items: Array<PlatformExportItem> = Array.from(
      { length: HALF_EXPORT },
      (_, n) => ({
        name: `export/ride-${n}.fit`,
        kind: "activity",
        krd: recordedActivity("2026-03-04T12:00:00.000Z", BASE_DURATION_S + n),
      })
    );
    const order: Array<string> = [];
    setTimeout(() => order.push("app"), 0);

    // Act
    await importPlatformExport(readingOf(items), {
      persistence,
      profileId: PROFILE_ID,
    });
    order.push("import");

    // Assert
    expect(order).toEqual(["app", "import"]);
  });

  it("should list an item that cannot be kept and keep the rest", async () => {
    // Arrange
    const persistence = createInMemoryPersistence();
    const broken: KRD = {
      version: "2.0",
      type: "weight_measurement",
      metadata: { created: "2026-03-05T12:00:00.000Z" },
    };
    const reading = readingOf([
      ...mixedExport().items,
      { name: "export/broken.fit", kind: "health", krd: broken },
    ]);

    // Act
    const result = await importPlatformExport(reading, {
      persistence,
      profileId: PROFILE_ID,
      yieldToMain: noYield,
    });

    // Assert
    expect(result.notKept).toEqual(["export/broken.fit"]);
    expect(result.kept).toEqual({ workout: 1, activity: 1, health: 1 });
  });
});
