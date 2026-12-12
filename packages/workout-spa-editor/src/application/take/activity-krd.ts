import { CURRENT_KRD_VERSION, type KRD } from "@kaiord/core";
import type { z } from "zod";

import { activityRecordSchema } from "../../types/activity-record";

/** What an Activity's KRD is built from: its summary, and its KRD if any. */
const activitySummarySchema = activityRecordSchema.pick({
  date: true,
  sport: true,
  durationSeconds: true,
  distanceMeters: true,
  avgHeartRate: true,
  totalCalories: true,
});

type ActivitySummary = z.infer<typeof activitySummarySchema> & {
  krd: KRD | null;
};

/**
 * The KRD an Activity is taken as: its recorded KRD when it has one,
 * otherwise a recorded activity built from its summary alone (a Platform
 * pull with no recorded detail). Such a summary has a Day but no time, so
 * its session starts at that Day's midnight UTC.
 */
const activityKrd = (record: ActivitySummary): KRD => {
  if (record.krd) return record.krd;
  const startTime = `${record.date}T00:00:00.000Z`;
  const session =
    record.durationSeconds === undefined
      ? undefined
      : {
          startTime,
          totalElapsedTime: record.durationSeconds,
          totalDistance: record.distanceMeters,
          sport: record.sport,
          avgHeartRate: record.avgHeartRate,
          totalCalories: record.totalCalories,
        };
  return {
    version: CURRENT_KRD_VERSION,
    type: "recorded_activity",
    metadata: { created: startTime, sport: record.sport },
    ...(session ? { sessions: [session] } : {}),
  };
};

/**
 * The KRD a stored Activity row is taken as: the `krd` it keeps, as it is,
 * else one built from its summary, else nothing.
 */
export const storedActivityKrd = (row: object): unknown => {
  const stored = "krd" in row ? row.krd : undefined;
  if (stored) return stored;
  const summary = activitySummarySchema.safeParse(row);
  return summary.success
    ? activityKrd({ ...summary.data, krd: null })
    : undefined;
};
