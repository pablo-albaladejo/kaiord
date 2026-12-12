/**
 * The GCN loss report, proven against a real trip through the writer and
 * reader: every value the report names is lost, and nothing else is.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { GCN_ROUND_TRIP } from "@kaiord/core";
import {
  buildRecordedActivity,
  createMockLogger,
  lossReportMismatches,
} from "@kaiord/core/test-utils";
import { describe, expect, it } from "vitest";

import { garminLossReporter } from "../garmin-loss-reporter";
import { createGarminReader } from "../garmin-reader";
import { createGarminWriter } from "../garmin-writer";

const FTP_WATTS = 250;
const MAX_HEART_RATE = 190;
const fixturesDir = join(__dirname, "../../../../../test-fixtures/gcn");

const logger = createMockLogger();
const codec = {
  read: createGarminReader(logger),
  write: createGarminWriter({
    logger,
    ftpWatts: FTP_WATTS,
    maxHeartRate: MAX_HEART_RATE,
  }),
};
const fixtures = readdirSync(fixturesDir).map((name) => ({
  name,
  data: readFileSync(join(fixturesDir, name), "utf-8"),
}));

describe("Loss report: GCN", () => {
  it(
    "should report exactly what a trip through GCN loses",
    { timeout: 120_000 },
    async () => {
      // Arrange
      const contract = GCN_ROUND_TRIP;

      // Act
      const mismatches = await lossReportMismatches(
        contract,
        codec,
        garminLossReporter,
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
    const report = garminLossReporter(activity);

    // Assert
    expect(report.items.map((i) => i.what)).toEqual(["whole_item"]);
  });
});
