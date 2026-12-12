import { readFileSync } from "node:fs";
import { join } from "node:path";

import * as csv from "@kaiord/csv";
import { describe, expect, it } from "vitest";

import { csvKindTables } from "./csv-export-tables";

const DOC = readFileSync(
  join(import.meta.dirname, "../../../../../docs/formats/csv-app.md"),
  "utf-8"
);

/** The column names of one `### <table>` section, in order. */
const documented = (table: string): Array<string> => {
  const section = DOC.split(`### \`${table}\``)[1]?.split("\n### ")[0] ?? "";
  return [...section.matchAll(/^\| \d+ +\| `([a-z_]+)`/gm)].map((m) => m[1]);
};

describe("CSV export column contracts", () => {
  it("should document every kind's columns, in order", () => {
    // Arrange
    const tables = Object.entries(csvKindTables(csv));

    // Act
    const mismatched = tables.filter(
      ([table, { columns }]) =>
        documented(table).join(",") !== columns.map((c) => c.name).join(",")
    );

    // Assert
    expect(mismatched.map(([table]) => table)).toEqual([]);
  });
});
