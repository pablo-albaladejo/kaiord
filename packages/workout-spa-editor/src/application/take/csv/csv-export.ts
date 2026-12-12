import type { SnapshotPort } from "../../../ports/snapshot-port";
import { readAthleteTables } from "../athlete-tables";
import {
  type DayRange,
  FULL_EXPORT_KINDS,
  FULL_EXPORT_TABLES,
} from "../full-export-kinds";
import { addUp, type TakeResult } from "../take";
import { csvKindTables, type CsvModule, lossesOf } from "./csv-export-tables";

export type CsvExportInput = {
  port: SnapshotPort;
  csv: CsvModule;
  /** Inclusive local dates (YYYY-MM-DD); defaults to every Day. */
  range?: DayRange;
};

/**
 * Export to CSV for every kind with equal weight: what the athlete
 * planned, what they did, their notes and their health, one file per
 * store table, one row per item. A table with no items still gets its
 * header. The Loss notice names what the files drop of those items.
 * Columns: `docs/csv-export.md`.
 */
export const csvExport = async ({
  port,
  csv,
  range,
}: CsvExportInput): Promise<TakeResult> => {
  const stored = await port.transaction("r", () =>
    readAthleteTables(port, FULL_EXPORT_KINDS, range)
  );
  const rowsByTable = new Map(stored.map((t) => [t.table, t.rows]));
  const tables = csvKindTables(csv);
  const order = FULL_EXPORT_KINDS.flatMap((kind) =>
    Object.keys(FULL_EXPORT_TABLES[kind])
  ).filter((name) => name in tables);
  const encoder = new TextEncoder();
  const reports = [];
  const files = [];
  for (const name of order) {
    const table = tables[name];
    if (!table) continue;
    const items = (rowsByTable.get(name) ?? []).flatMap(table.itemsOf);
    files.push({
      name: `${name}.csv`,
      bytes: encoder.encode(csv.writeRecordsCsv(table.columns, items)),
    });
    reports.push(...items.flatMap((item) => lossesOf(csv, table, item)));
  }
  return { files, lossNotice: addUp(reports) };
};
