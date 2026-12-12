import type { KRD, KRDRecord, LossReporter, TextWriter } from "@kaiord/core";

import type { CsvLossRule } from "../table/csv-table";
import { carriedLeaves, droppedItems } from "../table/dropped-leaves";
import { leavesOf } from "../table/krd-leaves";
import { otherKind } from "../table/report-csv-table-losses";
import { writeCsvRows } from "../table/write-csv-table";
import { ACTIVITY_SAMPLES_CSV_COLUMNS } from "./activity-samples-columns";

export { ACTIVITY_SAMPLES_CSV_COLUMNS } from "./activity-samples-columns";

const ONLY = "the samples file holds one row per sample";

const LOSSES: ReadonlyArray<CsvLossRule> = [
  {
    what: "created_time",
    pattern: /^metadata\.created$/,
    reason: `${ONLY}, not when the Activity was made`,
  },
  {
    what: "sport",
    pattern: /^metadata\.sport$/,
    reason: `${ONLY}, not the sport`,
  },
  {
    what: "sub_sport",
    pattern: /^metadata\.subSport$/,
    reason: `${ONLY}, not the sub-sport`,
  },
  {
    what: "device",
    pattern: /^metadata\./,
    reason: `${ONLY}, not the device that recorded it`,
  },
  {
    what: "activity_totals",
    pattern: /^(sessions\.\d+)\./,
    reason: `${ONLY}, not the totals; the Activities CSV holds them`,
  },
  { what: "laps", pattern: /^(laps\.\d+)/, reason: `${ONLY}, not the laps` },
  {
    what: "events",
    pattern: /^(events\.\d+)/,
    reason: `${ONLY}, not the events`,
  },
  {
    what: "sample_values",
    pattern: /^(records\.\d+)\./,
    reason: `${ONLY}, in the columns it names`,
  },
  {
    what: "format_extensions",
    pattern: /^extensions\./,
    reason: `${ONLY}, not data kept for one format`,
  },
];

const STRUCTURAL = ["version", "type"];

/** Each sample with the seconds since the Activity's first sample. */
const samplesOf = (krd: KRD) => {
  const records: ReadonlyArray<KRDRecord> = krd.records ?? [];
  const start = Date.parse(records[0]?.timestamp ?? "");
  return records.map((record) => ({
    ...record,
    elapsedSeconds: (Date.parse(record.timestamp) - start) / 1000,
  }));
};

/** Writes the per-second samples of one recorded activity as CSV. */
export const createActivitySamplesCsvWriter = (): TextWriter => async (krd) =>
  writeCsvRows(ACTIVITY_SAMPLES_CSV_COLUMNS, samplesOf(krd));

export const activitySamplesCsvWriter: TextWriter =
  createActivitySamplesCsvWriter();

/** What the samples CSV drops of an Activity: all but its samples. */
export const activitySamplesCsvLossReporter: LossReporter = (krd) => {
  if (krd.type !== "recorded_activity")
    return otherKind("recorded_activity", krd);
  const carried = new Set(STRUCTURAL);
  samplesOf(krd).forEach((sample, i) => {
    const leaves = leavesOf(sample);
    const prefix = `records.${i}.`;
    carriedLeaves(ACTIVITY_SAMPLES_CSV_COLUMNS, leaves, prefix).forEach((p) =>
      carried.add(p)
    );
  });
  return { items: droppedItems(leavesOf(krd).keys(), carried, LOSSES) };
};
