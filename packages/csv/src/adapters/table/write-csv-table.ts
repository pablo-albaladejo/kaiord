import type { KRD } from "@kaiord/core";

import { type CsvCell, formatRows } from "./csv-cell";
import type { CsvColumn, CsvTable } from "./csv-table";
import { leavesOf } from "./krd-leaves";

/** The cell a column writes for an item, from the item's leaves. */
export const cellOf = (
  column: CsvColumn,
  leaves: ReadonlyMap<string, unknown>
): CsvCell => {
  if (column.derive) return column.derive(leaves);
  const source = column.sources.find((s) => leaves.get(s) !== undefined);
  return source === undefined ? undefined : (leaves.get(source) as CsvCell);
};

/**
 * Writes the items of a table's kind as CSV: a header of column names,
 * then one row per item. Items of any other kind are left out; the
 * table's loss report says so.
 */
export const writeCsvTable = (
  table: CsvTable,
  krds: ReadonlyArray<KRD>
): string => {
  const header = table.columns.map((c) => c.name);
  const rows = krds
    .filter((krd) => krd.type === table.kind)
    .map((krd) => {
      const leaves = leavesOf(krd);
      return table.columns.map((column) => cellOf(column, leaves));
    });
  return formatRows([header, ...rows]);
};
