/**
 * The TCX loss report, proven against a real trip through the writer and
 * reader: every value the report names is lost, and nothing else is.
 */
import { TCX_ROUND_TRIP } from "@kaiord/core";
import {
  buildRecordedActivity,
  buildStructureWorkout,
  createMockLogger,
  loadTcxFixture,
  lossReportMismatches,
} from "@kaiord/core/test-utils";
import { describe, expect, it } from "vitest";

import {
  createFastXmlTcxReader,
  createFastXmlTcxWriter,
} from "../fast-xml-parser";
import { tcxLossReporter } from "../tcx-loss-reporter";
import { createXsdTcxValidator } from "../xsd-validator";

const logger = createMockLogger();
const codec = {
  read: createFastXmlTcxReader(logger),
  write: createFastXmlTcxWriter(logger, createXsdTcxValidator(logger)),
};
const fixtures = [
  "WorkoutHeartRateTargets.tcx",
  "WorkoutMixedDurations.tcx",
  "WorkoutRepeatBlocks.tcx",
  "WorkoutSpeedTargets.tcx",
].map((name) => ({ name, data: loadTcxFixture(name) }));

describe("Loss report: TCX", () => {
  it(
    "should report exactly what a trip through TCX loses",
    { timeout: 120_000 },
    async () => {
      // Arrange
      const contract = TCX_ROUND_TRIP;

      // Act
      const mismatches = await lossReportMismatches(
        contract,
        codec,
        tcxLossReporter,
        fixtures
      );

      // Assert
      expect(mismatches).toEqual([]);
    }
  );

  it("should report the step notes and sub-sport of a structured workout", () => {
    // Arrange
    const krd = buildStructureWorkout();

    // Act
    const report = tcxLossReporter(krd);

    // Assert
    expect(report.items.map((i) => [i.what, i.count])).toEqual([
      ["step_notes", 1],
      ["sub_sport", 1],
    ]);
  });

  it("should report a recorded activity as lost whole", () => {
    // Arrange
    const activity = buildRecordedActivity();

    // Act
    const report = tcxLossReporter(activity);

    // Assert
    expect(report.items.map((i) => i.what)).toEqual(["whole_item"]);
  });
});
