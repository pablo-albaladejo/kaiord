import type { LossItem, LossKind } from "@kaiord/core";

import { formatCell, toCell } from "./csv-cell";
import type { CsvColumn, CsvLossRule } from "./csv-table";
import { cellOf } from "./write-csv-table";

const LOSS_ORDER: ReadonlyArray<LossKind> = [
  "whole_item",
  "created_time",
  "sport",
  "sub_sport",
  "device",
  "activity_totals",
  "extra_sessions",
  "laps",
  "samples",
  "events",
  "sample_values",
  "unplaced_samples",
  "step_names",
  "step_notes",
  "step_ends",
  "step_targets",
  "step_intensities",
  "step_details",
  "record_fields",
  "format_extensions",
];

/** The leaves some column writes back unchanged, plus the given ones. */
export const carriedLeaves = (
  columns: ReadonlyArray<CsvColumn>,
  leaves: ReadonlyMap<string, unknown>,
  prefix = "",
  always: Iterable<string> = []
) => {
  const carried = new Set<string>(always);
  for (const column of columns) {
    const cell = formatCell(cellOf(column, leaves));
    for (const source of column.sources) {
      const value = leaves.get(source);
      if (value !== undefined && formatCell(toCell(value)) === cell) {
        carried.add(`${prefix}${source}`);
      }
    }
  }
  return carried;
};

type Found = { reason: string; units: Set<string>; fields: Array<string> };

/**
 * Groups the leaves no column carries by the first loss rule they match,
 * counted per unit (record, lap, step) and in one order for every table.
 */
export const droppedItems = (
  paths: Iterable<string>,
  carried: ReadonlySet<string>,
  rules: ReadonlyArray<CsvLossRule>
): Array<LossItem> => {
  const found = new Map<LossKind, Found>();
  for (const path of paths) {
    if (carried.has(path)) continue;
    const rule = rules.find((r) => r.pattern.test(path));
    if (!rule) continue;
    if (!found.has(rule.what)) {
      found.set(rule.what, {
        reason: rule.reason,
        units: new Set(),
        fields: [],
      });
    }
    const entry = found.get(rule.what)!;
    entry.units.add(rule.pattern.exec(path)?.[1] ?? path);
    entry.fields.push(path);
  }
  const order = [...LOSS_ORDER, ...found.keys()];
  return [...new Set(order)]
    .filter((what) => found.has(what))
    .map((what) => {
      const { reason, units, fields } = found.get(what)!;
      return { what, count: units.size, reasons: [reason], fields };
    });
};
