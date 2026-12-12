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
 * Where the rows of a table come from when one KRD makes many of them:
 * the rows, and the KRD path each one stands for (with `from: "records"`,
 * the i-th row carries the fields under `records.i`).
 */
export type CsvRowSource = {
  of: (krd: KRD) => ReadonlyArray<object>;
  from: string;
};

/**
 * A CSV table for one kind of KRD: its columns in order, the rules naming
 * what a row cannot carry, and the fields its column units already state
 * (a pool length unit, say). One KRD is one row, unless `rows` says how a
 * KRD expands into many (an Activity's samples). Adding a kind is adding
 * a table, never changing the writer or the reporter.
 */
export type CsvTable = {
  kind: KRD["type"];
  columns: ReadonlyArray<CsvColumn>;
  losses: ReadonlyArray<CsvLossRule>;
  implied?: ReadonlyArray<string>;
  rows?: CsvRowSource;
};
