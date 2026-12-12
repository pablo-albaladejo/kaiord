import type { LossReporter, TableWriter } from "@kaiord/core";

import type { CsvTable } from "../table/csv-table";
import { reportCsvTableLosses } from "../table/report-csv-table-losses";
import { writeCsvTable } from "../table/write-csv-table";
import { ACTIVITIES_CSV_COLUMNS } from "./activities-columns";

export { ACTIVITIES_CSV_COLUMNS } from "./activities-columns";

/**
 * The KRD format version the Activities columns are read from. When KRD
 * moves to a new version, review the columns and docs, then raise this.
 */
export const ACTIVITIES_CSV_KRD_VERSION = "2.0";

const ONE_ROW = "one row holds the totals of an Activity";

/** The Activities table: recorded activities, one row each. */
const ACTIVITIES_CSV_TABLE: CsvTable = {
  kind: "recorded_activity",
  columns: ACTIVITIES_CSV_COLUMNS,
  losses: [
    {
      what: "created_time",
      pattern: /^metadata\.created$/,
      reason: `${ONE_ROW}; start_time is the session start`,
    },
    {
      what: "sport",
      pattern: /^metadata\.sport$/,
      reason: `${ONE_ROW}; sport is the session sport`,
    },
    {
      what: "sub_sport",
      pattern: /^metadata\.subSport$/,
      reason: `${ONE_ROW}; sub_sport is the session sub-sport`,
    },
    {
      what: "device",
      pattern: /^metadata\.\w+$/,
      reason: `${ONE_ROW}, not the device that recorded it`,
    },
    {
      what: "extra_sessions",
      pattern: /^(sessions\.[1-9]\d*)\./,
      reason: `${ONE_ROW}, taken from its first session`,
    },
    {
      what: "laps",
      pattern: /^(laps\.\d+)/,
      reason: `${ONE_ROW}, not its laps`,
    },
    {
      what: "samples",
      pattern: /^(records\.\d+)/,
      reason: `${ONE_ROW}, not its per-second samples`,
    },
    {
      what: "events",
      pattern: /^(events\.\d+)/,
      reason: `${ONE_ROW}, not its events`,
    },
    {
      what: "format_extensions",
      pattern: /^extensions\./,
      reason: `${ONE_ROW}, not data kept for one format`,
    },
  ],
};

/** Writes recorded activities as the Activities CSV, one row each. */
export const createActivitiesCsvWriter = (): TableWriter => async (krds) =>
  writeCsvTable(ACTIVITIES_CSV_TABLE, krds);

export const activitiesCsvWriter: TableWriter = createActivitiesCsvWriter();

/** What the Activities CSV drops of a KRD, stated before writing it. */
export const activitiesCsvLossReporter: LossReporter = (krd) =>
  reportCsvTableLosses(ACTIVITIES_CSV_TABLE, krd);
