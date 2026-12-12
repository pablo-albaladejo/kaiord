import { describe, expect, it } from "vitest";

import type { CsvColumn } from "../table/csv-table";
import { reportRecordsCsvLosses, writeRecordsCsv } from "./records-csv";

const COLUMNS: ReadonlyArray<CsvColumn> = [
  { name: "date", unit: "YYYY-MM-DD", sources: ["date"] },
  { name: "strain", unit: "0-21", sources: ["krd.strainScore"] },
];

const day = {
  id: "s1",
  date: "2025-07-01",
  krd: { strainScore: 12.5, samples: [1, 2] },
};

describe("records CSV writer", () => {
  it("should write one row per record from its dotted fields", () => {
    // Arrange
    const rows = [day, { id: "s2", date: "2025-07-02", krd: {} }];

    // Act
    const csv = writeRecordsCsv(COLUMNS, rows);

    // Assert
    expect(csv).toBe("date,strain\r\n2025-07-01,12.5\r\n2025-07-02,\r\n");
  });

  it("should write only the header when there are no records", () => {
    // Arrange
    const rows: Array<object> = [];

    // Act
    const csv = writeRecordsCsv(COLUMNS, rows);

    // Assert
    expect(csv).toBe("date,strain\r\n");
  });
});

describe("records CSV loss report", () => {
  it("should name every field no column writes, counted per value", () => {
    // Arrange
    const row = day;

    // Act
    const report = reportRecordsCsvLosses(COLUMNS, row);

    // Assert
    expect(report.items).toEqual([
      {
        what: "record_fields",
        count: 3,
        reasons: ["a CSV row holds only the fields its columns name"],
        fields: ["id", "krd.samples.0", "krd.samples.1"],
      },
    ]);
  });

  it("should report nothing lost when the columns hold the whole record", () => {
    // Arrange
    const row = { date: "2025-07-01", krd: { strainScore: 3 } };

    // Act
    const report = reportRecordsCsvLosses(COLUMNS, row);

    // Assert
    expect(report.items).toEqual([]);
  });
});
