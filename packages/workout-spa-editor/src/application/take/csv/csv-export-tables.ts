import type { KRD, LossReport, LossReporter } from "@kaiord/core";
import type * as CsvSdk from "@kaiord/csv";

import type { ActivityRecord } from "../../../types/activity-record";
import { activityKrd } from "../activity-krd";
import { toKrdDocument } from "../full-export-krd";
import { col } from "./csv-column";
import { HEALTH_CSV_COLUMNS } from "./csv-health-columns";
import { RECORDS_CSV_COLUMNS } from "./csv-records-columns";

/** `@kaiord/csv`, handed in so the App loads it only when exporting. */
export type CsvModule = typeof CsvSdk;

export type Row = Record<string, unknown>;

/**
 * How one store table becomes one CSV file: its columns, the items a
 * stored row holds (one, or one per comment), and, when the row keeps a
 * KRD, the SDK's loss reporter for it.
 */
export type CsvKindTable = {
  columns: ReadonlyArray<CsvSdk.CsvColumn>;
  itemsOf: (row: Row) => Array<Row>;
  krdLosses?: LossReporter;
};

const one = (row: Row) => [row];

const withKrd = (row: Row): Array<Row> => {
  const krd = toKrdDocument(row.krd, { shape: "document" }, "");
  return [{ ...row, krd }];
};

const comments = (row: Row): Array<Row> =>
  ((row.comments ?? []) as Array<Row>).map((comment) => ({
    date: row.date,
    source: row.source,
    ...comment,
  }));

const activity = (row: Row): Array<Row> => [
  { ...row, krd: activityKrd(row as unknown as ActivityRecord) as KRD },
];

/** Every store table's CSV file, by table name. */
export const csvKindTables = (
  csv: CsvModule
): Readonly<Record<string, CsvKindTable>> => {
  const workout = csv.nestCsvColumns("krd", csv.WORKOUTS_CSV_COLUMNS);
  const records = { ...RECORDS_CSV_COLUMNS, ...HEALTH_CSV_COLUMNS };
  const plain = Object.fromEntries(
    Object.entries(records).map(([table, columns]) => [
      table,
      { columns, itemsOf: table === "coachingDayNotes" ? comments : one },
    ])
  );
  return {
    ...plain,
    workouts: {
      columns: [
        col("planned_date", "YYYY-MM-DD (local Day)", "date"),
        ...workout,
      ],
      itemsOf: withKrd,
      krdLosses: csv.workoutsCsvLossReporter,
    },
    templates: {
      columns: workout,
      itemsOf: withKrd,
      krdLosses: csv.workoutsCsvLossReporter,
    },
    activities: {
      columns: csv.nestCsvColumns("krd", csv.ACTIVITIES_CSV_COLUMNS),
      itemsOf: activity,
      krdLosses: csv.activitiesCsvLossReporter,
    },
  };
};

const NONE: LossReport = { items: [] };

/** What a table's CSV drops of one item: its KRD's losses and its own. */
export const lossesOf = (
  csv: CsvModule,
  table: CsvKindTable,
  item: Row
): Array<LossReport> => {
  if (!table.krdLosses) {
    return [csv.reportRecordsCsvLosses(table.columns, item)];
  }
  const { krd, ...rest } = item;
  const own = table.columns.filter(
    (c) => c.sources.length > 0 && !c.sources.some((s) => s.startsWith("krd."))
  );
  const krdReport = krd ? table.krdLosses(krd as KRD) : NONE;
  return own.length === 0
    ? [krdReport]
    : [csv.reportRecordsCsvLosses(own, rest), krdReport];
};
