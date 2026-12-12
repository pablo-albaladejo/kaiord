import type { KRD, LossItem, LossKind, LossReport } from "@kaiord/core";

import { formatCell } from "./csv-cell";
import type { CsvTable } from "./csv-table";
import { leavesOf } from "./krd-leaves";
import { cellOf } from "./write-csv-table";

/** The envelope of every KRD; the table itself stands for them. */
const STRUCTURAL = new Set(["version", "type"]);

const LOSS_ORDER: ReadonlyArray<LossKind> = [
  "whole_item",
  "created_time",
  "sport",
  "sub_sport",
  "device",
  "extra_sessions",
  "laps",
  "samples",
  "events",
  "format_extensions",
];

const carriedLeaves = (table: CsvTable, leaves: Map<string, unknown>) => {
  const carried = new Set<string>(STRUCTURAL);
  for (const column of table.columns) {
    const cell = formatCell(cellOf(column, leaves));
    for (const source of column.sources) {
      const value = leaves.get(source);
      if (value !== undefined && formatCell(value as never) === cell) {
        carried.add(source);
      }
    }
  }
  return carried;
};

type Found = { reason: string; units: Set<string>; fields: Array<string> };

const record = (found: Map<LossKind, Found>, what: LossKind, reason: string) =>
  found.get(what) ??
  found.set(what, { reason, units: new Set(), fields: [] }).get(what)!;

const toItems = (found: Map<LossKind, Found>): Array<LossItem> =>
  LOSS_ORDER.filter((what) => found.has(what)).map((what) => {
    const { reason, units, fields } = found.get(what)!;
    return { what, count: units.size, reasons: [reason], fields };
  });

/**
 * What a CSV table drops of one KRD: the whole item when it is of another
 * kind, otherwise every field no column writes back unchanged, grouped by
 * the table's loss rules and counted per unit (record, lap, session).
 */
export const reportCsvTableLosses = (table: CsvTable, krd: KRD): LossReport => {
  if (krd.type !== table.kind) {
    const reason = `this CSV table holds ${table.kind} items only; a ${krd.type} is not written`;
    return {
      items: [
        { what: "whole_item", count: 1, reasons: [reason], fields: [""] },
      ],
    };
  }
  const leaves = leavesOf(krd);
  const carried = carriedLeaves(table, leaves);
  const found = new Map<LossKind, Found>();
  for (const path of leaves.keys()) {
    if (carried.has(path)) continue;
    const rule = table.losses.find((r) => r.pattern.test(path));
    if (!rule) continue;
    const entry = record(found, rule.what, rule.reason);
    entry.units.add(rule.pattern.exec(path)?.[1] ?? path);
    entry.fields.push(path);
  }
  return { items: toItems(found) };
};
