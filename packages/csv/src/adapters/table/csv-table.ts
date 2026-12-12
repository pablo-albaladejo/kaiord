import type { KRD, LossKind } from "@kaiord/core";

import type { CsvCell } from "./csv-cell";

/**
 * One column of a CSV table: its public name and unit, the KRD fields it
 * is read from (the first one present wins), or a cell derived from them.
 */
export type CsvColumn = {
  name: string;
  unit: string;
  sources: ReadonlyArray<string>;
  derive?: (leaves: ReadonlyMap<string, unknown>) => CsvCell;
};

/**
 * A KRD field a table drops, by the pattern of its dotted path. The first
 * capture group, when present, names the unit counted (one record, one
 * lap); without one, every dropped value counts.
 */
export type CsvLossRule = { what: LossKind; pattern: RegExp; reason: string };

/**
 * A CSV table for one kind of KRD: one row per item, its columns in
 * order, and the rules naming what the row cannot carry. Adding a kind is
 * adding a table, never changing the writer or the reporter.
 */
export type CsvTable = {
  kind: KRD["type"];
  columns: ReadonlyArray<CsvColumn>;
  losses: ReadonlyArray<CsvLossRule>;
};
