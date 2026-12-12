import { describe, expect, it } from "vitest";

import { writeRecordsCsv } from "../records/records-csv";
import { WORKOUTS_CSV_COLUMNS } from "../workouts/workouts-columns";
import { nestCsvColumns } from "./nest-csv-columns";

describe("nestCsvColumns", () => {
  it("should read the same columns from a KRD kept under a field of a row", () => {
    // Arrange
    const row = {
      date: "2025-08-04",
      krd: {
        version: "2.0",
        type: "structured_workout",
        metadata: { created: "2025-08-01T10:00:00.000Z" },
        extensions: {
          structured_workout: {
            name: "Easy",
            sport: "running",
            steps: [{ duration: { type: "time", seconds: 1800 } }],
          },
        },
      },
    };
    const columns = [
      { name: "day", unit: "YYYY-MM-DD", sources: ["date"] },
      ...nestCsvColumns("krd", WORKOUTS_CSV_COLUMNS),
    ];

    // Act
    const csv = writeRecordsCsv(columns, [row]);

    // Assert
    expect(csv.split("\r\n")[1]).toBe(
      "2025-08-04,2025-08-01,2025-08-01T10:00:00.000Z,Easy,running,,,1,1800,,"
    );
  });
});
