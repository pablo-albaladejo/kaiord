import type { KRD } from "@kaiord/core";

import type { TakeTarget } from "../application/take/take";
import { loadCsv } from "./load-csv";

/** Whether an Activity has per-second samples to Export to CSV. */
export const hasActivitySamples = (krd: KRD | null | undefined): boolean =>
  krd?.type === "recorded_activity" && (krd.records ?? []).length > 0;

/** The samples CSV Take target, loaded on demand with its writer. */
export const samplesCsvTakeTarget = async (): Promise<TakeTarget> => {
  const csv = await loadCsv();
  const encoder = new TextEncoder();
  return {
    write: async (krd) =>
      encoder.encode(await csv.activitySamplesCsvWriter(krd)),
    reportLosses: csv.activitySamplesCsvLossReporter,
  };
};
