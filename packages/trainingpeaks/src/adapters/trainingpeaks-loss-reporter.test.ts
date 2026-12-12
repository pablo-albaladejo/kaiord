import type { KRD, LossKind, Workout } from "@kaiord/core";
import { describe, expect, it } from "vitest";

import { createTrainingPeaksLossReporter } from "./trainingpeaks-loss-reporter";

const FTP_WATTS = 250;
const STEPS = "extensions.structured_workout.steps";

const asKrd = (workout: Workout): KRD =>
  ({
    version: "2.0",
    type: "structured_workout",
    metadata: { created: "2026-09-07T06:00:00Z", sport: workout.sport },
    extensions: { structured_workout: workout },
  }) as KRD;

type Step = Workout["steps"][number];

const step = (overrides: Record<string, unknown> = {}): Step =>
  ({
    stepIndex: 0,
    durationType: "time",
    duration: { type: "time", seconds: 600 },
    targetType: "power",
    target: { type: "power", value: { unit: "watts", value: 200 } },
    intensity: "active",
    ...overrides,
  }) as Step;

const workoutOf = (steps: Array<Step>, extra = {}): Workout =>
  ({ name: "Synthetic", sport: "cycling", steps, ...extra }) as Workout;

const kinds = (krd: KRD, thresholds = { ftpWatts: FTP_WATTS }) =>
  createTrainingPeaksLossReporter(thresholds)(krd).items.map((i) => i.what);

const itemOf = (krd: KRD, what: LossKind, thresholds = {}) =>
  createTrainingPeaksLossReporter(thresholds)(krd).items.find(
    (i) => i.what === what
  );

describe("createTrainingPeaksLossReporter", () => {
  it("should report only the creation date of a workout TrainingPeaks otherwise carries whole", () => {
    // Arrange
    const krd = asKrd(workoutOf([step(), step({ stepIndex: 1 })]));

    // Act
    const reported = kinds(krd);

    // Assert
    expect(reported).toEqual(["created_time"]);
  });

  it("should count every step note, which a TrainingPeaks step has no field for", () => {
    // Arrange
    const krd = asKrd(
      workoutOf([
        step({ notes: "Keep cadence high" }),
        step({ stepIndex: 1 }),
        step({ stepIndex: 2, notes: "Easy spin" }),
      ])
    );

    // Act
    const item = itemOf(krd, "step_notes", { ftpWatts: FTP_WATTS });

    // Assert
    expect(item?.count).toBe(2);
    expect(item?.fields).toEqual([`${STEPS}.0.notes`, `${STEPS}.2.notes`]);
  });

  it("should report a step that ends other than on time, inside a repeat too", () => {
    // Arrange
    const lap = { type: "open" };
    const krd = asKrd(
      workoutOf([
        step(),
        {
          repeatCount: 3,
          steps: [
            step(),
            step({ stepIndex: 1, durationType: "open", duration: lap }),
          ],
        } as unknown as Step,
      ])
    );

    // Act
    const item = itemOf(krd, "step_ends", { ftpWatts: FTP_WATTS });

    // Assert
    expect(item?.count).toBe(1);
    expect(item?.fields).toEqual([`${STEPS}.1.steps.1.duration`]);
  });

  it("should report a watts target when no FTP is known to express it as a percentage", () => {
    // Arrange
    const krd = asKrd(workoutOf([step()]));

    // Act
    const item = itemOf(krd, "step_targets");

    // Assert
    expect(item?.count).toBe(1);
    expect(item?.fields).toEqual([`${STEPS}.0.target`]);
  });

  it("should report a cadence target, which TrainingPeaks cannot hold at all", () => {
    // Arrange
    const cadence = { type: "cadence", value: { unit: "rpm", value: 90 } };
    const krd = asKrd(
      workoutOf([step({ targetType: "cadence", target: cadence })])
    );

    // Act
    const reported = kinds(krd);

    // Assert
    expect(reported).toContain("step_targets");
  });

  it("should report an intensity TrainingPeaks folds into another of its four classes", () => {
    // Arrange
    const krd = asKrd(
      workoutOf([step({ intensity: "interval" }), step({ intensity: "rest" })])
    );

    // Act
    const item = itemOf(krd, "step_intensities", { ftpWatts: FTP_WATTS });

    // Assert
    expect(item?.fields).toEqual([`${STEPS}.0.intensity`]);
  });

  it("should report the sub-sport and a sport TrainingPeaks files under another", () => {
    // Arrange
    const krd = asKrd(
      workoutOf([step()], { sport: "e_biking", subSport: "road" })
    );

    // Act
    const reported = kinds(krd);

    // Assert
    expect(reported).toEqual(
      expect.arrayContaining(["sub_sport", "sport", "created_time"])
    );
  });

  it("should report the whole item when it is not a structured workout", () => {
    // Arrange
    const krd = {
      version: "2.0",
      type: "recorded_activity",
      metadata: { created: "2026-09-07T06:00:00Z", sport: "cycling" },
    } as KRD;

    // Act
    const reported = kinds(krd);

    // Assert
    expect(reported).toEqual(["whole_item"]);
  });
});
