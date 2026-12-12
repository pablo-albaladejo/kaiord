import type { CsvColumn } from "@kaiord/csv";

/** A column read from one dotted field of a stored row. */
export const col = (name: string, unit: string, source: string): CsvColumn => ({
  name,
  unit,
  sources: [source],
});

export const DAY = col("date", "YYYY-MM-DD (local Day)", "date");
