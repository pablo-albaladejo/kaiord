import { describe, expect, it } from "vitest";

import {
  buildRecordedActivity,
  buildStructureWorkout,
  roundTripStep,
  roundTripWorkout,
} from "../../test-utils/round-trip-structure";
import {
  FIT_ROUND_TRIP,
  TCX_ROUND_TRIP,
  ZWO_ROUND_TRIP,
} from "../round-trip/contract/formats";
import { reportLosses } from "./report-losses";

const STEPS = "extensions.structured_workout.steps";
const MINUTE = { type: "time", seconds: 60 } as const;
const WATTS = { type: "power", value: { unit: "watts", value: 250 } } as const;
const CADENCE = { type: "cadence", value: { unit: "rpm", value: 90 } } as const;

describe("reportLosses", () => {
  it("should report nothing when the format carries the whole workout", () => {
    // Arrange
    const krd = buildStructureWorkout();

    // Act
    const report = reportLosses(krd, FIT_ROUND_TRIP);

    // Assert
    expect(report.items).toEqual([]);
  });

  it("should report the step notes and sub-sport a format cannot carry", () => {
    // Arrange
    const krd = buildStructureWorkout();

    // Act
    const report = reportLosses(krd, TCX_ROUND_TRIP);

    // Assert
    expect(
      report.items.map(({ what, count, fields }) => [what, count, fields])
    ).toEqual([
      ["step_notes", 1, [`${STEPS}.0.notes`]],
      ["sub_sport", 1, ["extensions.structured_workout.subSport"]],
    ]);
  });

  it("should count every step, inside a repeat block too, whose target the format cannot hold", () => {
    // Arrange
    const krd = roundTripWorkout("cycling", [
      roundTripStep(MINUTE, CADENCE),
      { repeatCount: 2, steps: [roundTripStep(MINUTE, CADENCE)] },
      roundTripStep(MINUTE, WATTS),
    ]);

    // Act
    const report = reportLosses(krd, ZWO_ROUND_TRIP);

    // Assert
    expect(report.items).toEqual([
      {
        what: "step_targets",
        count: 2,
        reasons: [ZWO_ROUND_TRIP.unsupported.targets[0].reason],
        fields: [`${STEPS}.0.target`, `${STEPS}.1.steps.0.target`],
      },
    ]);
  });

  it("should report a sport the format does not carry", () => {
    // Arrange
    const krd = roundTripWorkout("swimming", [roundTripStep(MINUTE, WATTS)]);

    // Act
    const report = reportLosses(krd, ZWO_ROUND_TRIP);

    // Assert
    expect(report.items).toEqual([
      {
        what: "sport",
        count: 1,
        reasons: [ZWO_ROUND_TRIP.sports.reason],
        fields: ["metadata.sport", "extensions.structured_workout.sport"],
      },
    ]);
  });

  it("should report the whole item when the KRD is not a workout", () => {
    // Arrange
    const krd = buildRecordedActivity();

    // Act
    const report = reportLosses(krd, FIT_ROUND_TRIP);

    // Assert
    expect(
      report.items.map(({ what, count, fields }) => [what, count, fields])
    ).toEqual([["whole_item", 1, [""]]]);
  });
});
