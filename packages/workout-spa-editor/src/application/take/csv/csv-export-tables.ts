import {
  type KRD,
  type LossReport,
  type LossReporter,
  noLosses,
} from "@kaiord/core";
import type * as CsvSdk from "@kaiord/csv";

import { fieldColumn } from "./csv-column";
import { HEALTH_CSV_COLUMNS } from "./csv-health-columns";
import { RECORDS_CSV_COLUMNS } from "./csv-records-columns";
import {
  activityWithKrd,
  commentsOf,
  type Row,
  rowAsIs,
  workoutWithKrd,
} from "./csv-row-items";

/** `@kaiord/csv`, handed in so the App loads it only when exporting. */
export type CsvModule = typeof CsvSdk;

export type { Row };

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

/** Every store table's CSV file, by table name. */
export const csvKindTables = (
  csv: CsvModule
): Readonly<Record<string, CsvKindTable>> => {
  const workout = csv.nestCsvColumns("krd", csv.WORKOUTS_CSV_COLUMNS);
  const records = { ...RECORDS_CSV_COLUMNS, ...HEALTH_CSV_COLUMNS };
  const recordTables = Object.fromEntries(
    Object.entries(records).map(([table, columns]) => [
      table,
      { columns, itemsOf: table === "coachingDayNotes" ? commentsOf : rowAsIs },
    ])
  );
  return {
    ...recordTables,
    workouts: {
      columns: [
        fieldColumn("planned_date", "YYYY-MM-DD (local Day)", "date"),
        ...workout,
      ],
      itemsOf: workoutWithKrd,
      krdLosses: csv.workoutsCsvLossReporter,
    },
    templates: {
      columns: workout,
      itemsOf: workoutWithKrd,
      krdLosses: csv.workoutsCsvLossReporter,
    },
    activities: {
      columns: csv.nestCsvColumns("krd", csv.ACTIVITIES_CSV_COLUMNS),
      itemsOf: activityWithKrd,
      krdLosses: csv.activitiesCsvLossReporter,
    },
  };
};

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
  const krdReport = krd ? table.krdLosses(krd as KRD) : noLosses();
  return own.length === 0
    ? [krdReport]
    : [csv.reportRecordsCsvLosses(own, rest), krdReport];
};
