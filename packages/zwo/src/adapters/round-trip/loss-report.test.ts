/**
 * The ZWO loss report, proven against a real trip through the writer and
 * reader: every value the report names is lost, and nothing else is.
 */
import { ZWO_ROUND_TRIP } from "@kaiord/core";
import {
  buildRecordedActivity,
  createMockLogger,
  loadZwoFixture,
  lossReportMismatches,
} from "@kaiord/core/test-utils";
import { describe, expect, it } from "vitest";

import {
  createFastXmlZwiftReader,
  createFastXmlZwiftWriter,
} from "../fast-xml-parser";
import { createXsdZwiftValidator } from "../xsd-validator";
import { zwiftLossReporter } from "../zwift-loss-reporter";

const logger = createMockLogger();
const validator = createXsdZwiftValidator(logger);
const codec = {
  read: createFastXmlZwiftReader(logger, validator),
  write: createFastXmlZwiftWriter(logger, validator),
};
const fixtures = [
  "WorkoutCustomTargetValues.zwo",
  "WorkoutIndividualSteps.zwo",
  "WorkoutRepeatGreaterThanStep.zwo",
  "WorkoutRepeatSteps.zwo",
].map((name) => ({ name, data: loadZwoFixture(name) }));

describe("Loss report: ZWO", () => {
  it(
    "should report exactly what a trip through ZWO loses",
    { timeout: 120_000 },
    async () => {
      // Arrange
      const contract = ZWO_ROUND_TRIP;

      // Act
      const mismatches = await lossReportMismatches(
        contract,
        codec,
        zwiftLossReporter,
        fixtures
      );

      // Assert
      expect(mismatches).toEqual([]);
    }
  );

  it("should report a recorded activity as lost whole", () => {
    // Arrange
    const activity = buildRecordedActivity();

    // Act
    const report = zwiftLossReporter(activity);

    // Assert
    expect(report.items.map((i) => i.what)).toEqual(["whole_item"]);
  });
});
