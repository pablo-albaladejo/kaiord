import type { TakeTarget } from "../application/take/take";

/**
 * The Take target for the Activities CSV: one file for the whole
 * selection, named after the day of the Export. The writer is loaded on
 * demand, like every other format's.
 */
export const activitiesCsvTakeTarget = async (
  now: Date = new Date()
): Promise<TakeTarget> => {
  const csv = await import("@kaiord/csv");
  return {
    writeTable: async (krds) =>
      new TextEncoder().encode(await csv.activitiesCsvWriter(krds)),
    fileName: `kaiord-activities-${now.toISOString().slice(0, 10)}.csv`,
    reportLosses: csv.activitiesCsvLossReporter,
  };
};
