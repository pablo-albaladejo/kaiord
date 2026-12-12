import type { KRD } from "@kaiord/core";

import { type CsvCell, formatRows, toCell } from "./csv-cell";
import type { CsvColumn, CsvTable } from "./csv-table";
import { leavesOf } from "./krd-leaves";

/** The cell a column writes for an item, from the item's leaves. */
export const cellOf = (
  column: CsvColumn,
  leaves: ReadonlyMap<string, unknown>,
  item?: unknown
): CsvCell => {
  if (column.derive) return column.derive(leaves, item);
  const source = column.sources.find((s) => leaves.get(s) !== undefined);
  return source === undefined ? undefined : toCell(leaves.get(source));
};

/** Writes a header of column names, then one row per item. */
export const writeCsvRows = (
  columns: ReadonlyArray<CsvColumn>,
  items: ReadonlyArray<unknown>
): string => {
  const header = columns.map((c) => c.name);
  const rows = items.map((item) => {
    const leaves = leavesOf(item);
    return columns.map((column) => cellOf(column, leaves, item));
  });
  return formatRows([header, ...rows]);
};

/**
 * Writes the items of a table's kind as CSV: a header of column names,
 * then the rows of each item (one, unless the table expands it). Items of
 * any other kind are left out; the table's loss report says so.
 */
export const writeCsvTable = (
  table: CsvTable,
  krds: ReadonlyArray<KRD>
): string =>
  writeCsvRows(
    table.columns,
    krds
      .filter((krd) => krd.type === table.kind)
      .flatMap((krd) => (table.rows ? table.rows.of(krd) : [krd]))
  );
