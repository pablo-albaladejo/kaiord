/**
 * The FIT loss report, proven against a real trip through the writer and
 * reader: every value the report names is lost, and nothing else is.
 */
import { FIT_ROUND_TRIP } from "@kaiord/core";
import {
  buildRecordedActivity,
  createMockLogger,
  FIXTURE_NAMES,
  loadFitFixture,
  lossReportMismatches,
} from "@kaiord/core/test-utils";
import { describe, expect, it } from "vitest";

import { fitLossReporter } from "../fit-loss-reporter";
import {
  createGarminFitSdkReader,
  createGarminFitSdkWriter,
} from "../garmin-fitsdk";

const logger = createMockLogger();
const codec = {
  read: createGarminFitSdkReader(logger),
  write: createGarminFitSdkWriter(logger),
};
const fixtures = Object.values(FIXTURE_NAMES).map((name) => ({
  name: `${name}.fit`,
  data: loadFitFixture(`${name}.fit`),
}));

describe("Loss report: FIT", () => {
  it(
    "should report exactly what a trip through FIT loses",
    { timeout: 120_000 },
    async () => {
      // Arrange
      const contract = FIT_ROUND_TRIP;

      // Act
      const mismatches = await lossReportMismatches(
        contract,
        codec,
        fitLossReporter,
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
    const report = fitLossReporter(activity);

    // Assert
    expect(report.items.map((i) => i.what)).toEqual(["whole_item"]);
  });
});
