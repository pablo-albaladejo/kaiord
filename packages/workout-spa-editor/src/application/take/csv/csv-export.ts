import { noLosses } from "@kaiord/core";

import type { SnapshotPort } from "../../../ports/snapshot-port";
import { readAthleteTables } from "../athlete-tables";
import {
  type DayRange,
  FULL_EXPORT_KINDS,
  FULL_EXPORT_TABLES,
  type FullExportKind,
} from "../full-export-kinds";
import {
  addUp,
  type MultiFileTakeTarget,
  takeMany,
  type TakeResult,
} from "../take";
import {
  type CsvKindTable,
  csvKindTables,
  type CsvModule,
  lossesOf,
} from "./csv-export-tables";
import type { Row } from "./csv-row-items";

export type CsvExportInput = {
  port: SnapshotPort;
  csv: CsvModule;
  /** Defaults to every kind. */
  kinds?: ReadonlyArray<FullExportKind>;
  /** Inclusive local dates (YYYY-MM-DD); defaults to every Day. */
  range?: DayRange;
};

/** One item of a store table, as one row of that table's CSV file. */
type CsvItem = { table: string; item: Row };

/** The CSV Take target: one file per table, in order, even when empty. */
const csvTarget = (
  csv: CsvModule,
  tables: Readonly<Record<string, CsvKindTable>>,
  order: ReadonlyArray<string>
): MultiFileTakeTarget<CsvItem> => {
  const encoder = new TextEncoder();
  return {
    writeAll: async (selection) =>
      order.flatMap((name) => {
        const table = tables[name];
        if (!table) return [];
        const items = selection.filter((s) => s.table === name);
        const text = csv.writeRecordsCsv(
          table.columns,
          items.map((s) => s.item)
        );
        return [{ name: `${name}.csv`, bytes: encoder.encode(text) }];
      }),
    reportLosses: ({ table, item }) => {
      const kindTable = tables[table];
      return kindTable ? addUp(lossesOf(csv, kindTable, item)) : noLosses();
    },
  };
};

/**
 * Export to CSV for every kind (or the chosen ones) with equal weight: what the athlete
 * planned, what they did, their notes and their health, one file per
 * store table, one row per item, through the Take use case. A table with
 * no items still gets its header. The Loss notice names what the files
 * drop of those items. Columns: `packages/docs/formats/csv-app.md`.
 */
export const csvExport = async ({
  port,
  csv,
  kinds = FULL_EXPORT_KINDS,
  range,
}: CsvExportInput): Promise<TakeResult> => {
  const chosen = FULL_EXPORT_KINDS.filter((kind) => kinds.includes(kind));
  const stored = await port.transaction("r", () =>
    readAthleteTables(port, chosen, range)
  );
  const tables = csvKindTables(csv);
  const order = chosen
    .flatMap((kind) => Object.keys(FULL_EXPORT_TABLES[kind]))
    .filter((name) => name in tables);
  const rowsByTable = new Map(stored.map((t) => [t.table, t.rows]));
  const selection = order.flatMap((table) =>
    (rowsByTable.get(table) ?? [])
      .flatMap(tables[table]?.itemsOf ?? (() => []))
      .map((item) => ({ table, item }))
  );
  return takeMany(selection, csvTarget(csv, tables, order));
};
