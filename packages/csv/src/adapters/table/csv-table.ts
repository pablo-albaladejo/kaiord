import type { KRD, LossKind } from "@kaiord/core";

import type { CsvCell } from "./csv-cell";

/**
 * One column of a CSV table: its public name and unit, the fields it is
 * read from by dotted path (the first one present wins), or a cell derived
 * from the item's leaves or from the item itself.
 */
export type CsvColumn = {
  name: string;
  unit: string;
  sources: ReadonlyArray<string>;
  derive?: (leaves: ReadonlyMap<string, unknown>, item: unknown) => CsvCell;
};

/**
 * A field a table drops, by the pattern of its dotted path. The first
 * capture group, when present, names the unit counted (one record, one
 * lap); without one, every dropped value counts.
 */
export type CsvLossRule = { what: LossKind; pattern: RegExp; reason: string };

/**
 * A CSV table for one kind of KRD: one row per item, its columns in
 * order, the rules naming what the row cannot carry, and the fields its
 * column units already state (a pool length unit, say). Adding a kind is
 * adding a table, never changing the writer or the reporter.
 */
export type CsvTable = {
  kind: KRD["type"];
  columns: ReadonlyArray<CsvColumn>;
  losses: ReadonlyArray<CsvLossRule>;
  implied?: ReadonlyArray<string>;
};
