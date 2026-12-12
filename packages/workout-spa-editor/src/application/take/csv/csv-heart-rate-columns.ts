import type { CsvColumn } from "@kaiord/csv";

import { col, DAY } from "./csv-column";

const heartRates = (item: unknown): Array<number> =>
  (
    (item as { krd?: { samples?: Array<number | null> } })?.krd?.samples ?? []
  ).filter((s): s is number => s !== null);

const fromSamples = (
  name: string,
  pick: (bpm: Array<number>) => number
): CsvColumn => ({
  name,
  unit: name === "samples" ? "count" : "bpm",
  sources: [],
  derive: (_, item) => {
    const bpm = heartRates(item);
    return bpm.length === 0 ? undefined : pick(bpm);
  },
});

/** The heart-rate series columns: one row per series, with its totals. */
export const HEART_RATE_SERIES_CSV_COLUMNS: ReadonlyArray<CsvColumn> = [
  DAY,
  col("start_time", "ISO 8601", "krd.startTime"),
  col("interval_s", "s", "krd.intervalSeconds"),
  fromSamples("samples", (bpm) => bpm.length),
  fromSamples("avg_heart_rate_bpm", (bpm) =>
    Math.round(bpm.reduce((a, b) => a + b, 0) / bpm.length)
  ),
  fromSamples("min_heart_rate_bpm", (bpm) => Math.min(...bpm)),
  fromSamples("max_heart_rate_bpm", (bpm) => Math.max(...bpm)),
];
