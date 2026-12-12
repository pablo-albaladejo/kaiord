import type { KRD, LossReport } from "@kaiord/core";

import type { CsvTable } from "./csv-table";
import { carriedLeaves, droppedItems } from "./dropped-leaves";
import { leavesOf } from "./krd-leaves";

/** The envelope of every KRD; the table itself stands for them. */
const STRUCTURAL = ["version", "type"];

/** The whole item is dropped: a table holds one kind of KRD only. */
const otherKind = (kind: string, krd: KRD): LossReport => ({
  items: [
    {
      what: "whole_item",
      count: 1,
      reasons: [
        `this CSV table holds ${kind} items only; a ${krd.type} is not written`,
      ],
      fields: [""],
    },
  ],
});

/** The KRD fields the rows of a table write back unchanged. */
const carriedByRows = (
  table: CsvTable,
  krd: KRD,
  leaves: ReadonlyMap<string, unknown>,
  always: ReadonlyArray<string>
): ReadonlySet<string> => {
  if (!table.rows) return carriedLeaves(table.columns, leaves, "", always);
  const { of, from } = table.rows;
  const carried = new Set(always);
  of(krd).forEach((row, i) => {
    const prefix = `${from}.${i}.`;
    for (const path of carriedLeaves(table.columns, leavesOf(row), prefix)) {
      carried.add(path);
    }
  });
  return carried;
};

/**
 * What a CSV table drops of one KRD: the whole item when it is of another
 * kind, otherwise every field no row writes back unchanged, grouped by
 * the table's loss rules and counted per unit (record, lap, session).
 */
export const reportCsvTableLosses = (table: CsvTable, krd: KRD): LossReport => {
  if (krd.type !== table.kind) return otherKind(table.kind, krd);
  const leaves = leavesOf(krd);
  const always = [...STRUCTURAL, ...(table.implied ?? [])];
  const carried = carriedByRows(table, krd, leaves, always);
  return { items: droppedItems(leaves.keys(), carried, table.losses) };
};
