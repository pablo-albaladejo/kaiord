import type { LossReport } from "@kaiord/core";

import type { CsvColumn, CsvLossRule } from "../table/csv-table";
import { carriedLeaves, droppedItems } from "../table/dropped-leaves";
import { leavesOf } from "../table/krd-leaves";
import { writeCsvRows } from "../table/write-csv-table";

const EVERY_FIELD: ReadonlyArray<CsvLossRule> = [
  {
    what: "record_fields",
    pattern: /^/,
    reason: "a CSV row holds only the fields its columns name",
  },
];

/**
 * Writes records of a kind that has no KRD type as CSV: a header of
 * column names, then one row per record, each cell read from the
 * record's dotted fields. The columns are the kind's contract.
 */
export const writeRecordsCsv = (
  columns: ReadonlyArray<CsvColumn>,
  rows: ReadonlyArray<object>
): string => writeCsvRows(columns, rows);

/** What a records CSV drops of one record: every field no column writes. */
export const reportRecordsCsvLosses = (
  columns: ReadonlyArray<CsvColumn>,
  row: object
): LossReport => {
  const leaves = leavesOf(row);
  const carried = carriedLeaves(columns, leaves);
  return { items: droppedItems(leaves.keys(), carried, EVERY_FIELD) };
};
