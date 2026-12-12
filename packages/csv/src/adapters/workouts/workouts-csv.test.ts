import { CURRENT_KRD_VERSION, type KRD } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import { leavesOf } from "../table/krd-leaves";
import {
  WORKOUTS_CSV_KRD_VERSION,
  workoutsCsvLossReporter,
  workoutsCsvWriter,
} from "./workouts-csv";

const HEADER =
  "date,created,name,sport,sub_sport,pool_length_m,steps,time_s,distance_m,notes";

const intervals: KRD = {
  version: "2.0",
  type: "structured_workout",
  metadata: {
    created: "2025-05-01T06:00:00.000Z",
    manufacturer: "kaiord",
    sport: "cycling",
  },
  extensions: {
    structured_workout: {
      name: "4x5, threshold",
      sport: "cycling",
      subSport: "indoor_cycling",
      notes: 'Say "go"',
      steps: [
        {
          stepIndex: 0,
          name: "Warm up",
          durationType: "time",
          duration: { type: "time", seconds: 600 },
          targetType: "open",
          target: { type: "open" },
          intensity: "warmup",
        },
        {
          repeatCount: 4,
          steps: [
            {
              stepIndex: 1,
              durationType: "time",
              duration: { type: "time", seconds: 300 },
              targetType: "power",
              target: { type: "power", value: { unit: "watts", value: 250 } },
              intensity: "active",
              notes: "Steady",
            },
            {
              stepIndex: 2,
              durationType: "distance",
              duration: { type: "distance", meters: 1000 },
              targetType: "open",
              target: { type: "open" },
              intensity: "rest",
            },
          ],
        },
      ],
    },
  },
};

const swim: KRD = {
  version: "2.0",
  type: "structured_workout",
  metadata: { created: "2025-05-02T19:00:00.000Z", sport: "swimming" },
  extensions: {
    structured_workout: {
      sport: "swimming",
      poolLength: 25,
      poolLengthUnit: "meters",
      steps: [],
    },
  },
};

const rowsOf = (csv: string) => csv.trimEnd().split("\r\n");

describe("workouts CSV writer", () => {
  it("should write one row per Workout with its planned totals", async () => {
    // Arrange
    const workouts = [intervals, swim];

    // Act
    const csv = await workoutsCsvWriter(workouts);

    // Assert
    expect(rowsOf(csv)).toEqual([
      HEADER,
      '2025-05-01,2025-05-01T06:00:00.000Z,"4x5, threshold",cycling,indoor_cycling,,9,1800,4000,"Say ""go"""',
      "2025-05-02,2025-05-02T19:00:00.000Z,,swimming,,25,0,,,",
    ]);
  });

  it("should write only the header when there are no Workouts", async () => {
    // Arrange
    const none: Array<KRD> = [];

    // Act
    const csv = await workoutsCsvWriter(none);

    // Assert
    expect(csv).toBe(`${HEADER}\r\n`);
  });
});

describe("workouts CSV loss report", () => {
  it("should name the step details a row cannot carry, counted per step", () => {
    // Arrange
    const workout = intervals;

    // Act
    const report = workoutsCsvLossReporter(workout);

    // Assert
    expect(report.items.map((i) => `${i.what} ${i.count}`)).toEqual([
      "device 1",
      "step_names 1",
      "step_notes 1",
      "step_ends 4",
      "step_targets 3",
      "step_intensities 3",
      "step_details 3",
    ]);
  });

  it("should report every field the row does not write, and only those", async () => {
    // Arrange
    const [, row] = (await workoutsCsvWriter([intervals])).split("\r\n");

    // Act
    const reported = workoutsCsvLossReporter(intervals).items.flatMap(
      (i) => i.fields
    );

    // Assert
    const unaccounted = [...leavesOf(intervals)]
      .filter(([path]) => path !== "version" && path !== "type")
      .filter(([path]) => !reported.includes(path))
      .filter(
        ([, value]) => !row.includes(String(value).replaceAll('"', '""'))
      );
    expect(unaccounted).toEqual([]);
    expect(reported).not.toContain("extensions.structured_workout.name");
  });

  it("should report nothing lost for a Workout its columns hold whole", () => {
    // Arrange
    const workout = swim;

    // Act
    const report = workoutsCsvLossReporter(workout);

    // Assert
    expect(report.items).toEqual([]);
  });

  it("should report a recorded activity as a whole item it does not write", () => {
    // Arrange
    const activity: KRD = {
      version: "2.0",
      type: "recorded_activity",
      metadata: { created: "2025-05-01T06:00:00.000Z" },
    };

    // Act
    const report = workoutsCsvLossReporter(activity);

    // Assert
    expect(report.items.map((i) => i.what)).toEqual(["whole_item"]);
  });

  it("should declare the KRD format version its columns derive from", () => {
    // Arrange
    const declared = WORKOUTS_CSV_KRD_VERSION;

    // Act
    const current = CURRENT_KRD_VERSION;

    // Assert
    expect(declared).toBe(current);
  });
});
