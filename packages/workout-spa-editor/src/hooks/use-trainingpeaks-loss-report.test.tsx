import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { WorkoutRecord } from "../types/calendar-record";
import { useTrainingPeaksLossReport } from "./use-trainingpeaks-loss-report";

const FTP_WATTS = 250;

type Profile = Parameters<typeof useTrainingPeaksLossReport>[1];

const wattsStep = {
  stepIndex: 0,
  durationType: "time",
  duration: { type: "time", seconds: 600 },
  targetType: "power",
  target: { type: "power", value: { unit: "watts", value: 200 } },
  intensity: "active",
};

const record = (step: Record<string, unknown>) =>
  ({
    id: "w1",
    profileId: "p1",
    date: "2026-09-08",
    sport: "cycling",
    krd: {
      version: "2.0",
      type: "structured_workout",
      metadata: { created: "2026-09-07T06:00:00Z", sport: "cycling" },
      extensions: {
        structured_workout: {
          name: "Synthetic",
          sport: "cycling",
          steps: [step],
        },
      },
    },
  }) as unknown as WorkoutRecord;

const withFtp = (ftp: number) =>
  ({ sportZones: { cycling: { thresholds: { ftp } } } }) as unknown as Profile;

const kindsOf = (workout: WorkoutRecord, profile: Profile | null) => {
  const { result } = renderHook(() =>
    useTrainingPeaksLossReport(workout, profile)
  );
  return result.current().items.map((i) => i.what);
};

describe("useTrainingPeaksLossReport", () => {
  it("should report a watts target as lost when the profile has no FTP", () => {
    // Arrange
    const workout = record(wattsStep);

    // Act
    const kinds = kindsOf(workout, null);

    // Assert
    expect(kinds).toContain("step_targets");
  });

  it("should keep a watts target the profile's FTP turns into a share of it", () => {
    // Arrange
    const workout = record(wattsStep);

    // Act
    const kinds = kindsOf(workout, withFtp(FTP_WATTS));

    // Assert
    expect(kinds).not.toContain("step_targets");
  });

  it("should report step notes, which TrainingPeaks has no field for", () => {
    // Arrange
    const workout = record({ ...wattsStep, notes: "Stay seated" });

    // Act
    const kinds = kindsOf(workout, withFtp(FTP_WATTS));

    // Assert
    expect(kinds).toContain("step_notes");
  });

  it("should tell nothing for a record carrying no KRD", () => {
    // Arrange
    const workout = { id: "w2", date: "2026-09-08" } as WorkoutRecord;

    // Act
    const kinds = kindsOf(workout, null);

    // Assert
    expect(kinds).toEqual([]);
  });
});
