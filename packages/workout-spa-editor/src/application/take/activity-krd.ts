import { CURRENT_KRD_VERSION, type KRD } from "@kaiord/core";

import type { ActivityRecord } from "../../types/activity-record";

/**
 * The KRD an Activity is taken as: its recorded KRD when it has one,
 * otherwise a recorded activity built from its summary alone (a Platform
 * pull with no recorded detail). Such a summary has a Day but no time, so
 * its session starts at that Day's midnight UTC.
 */
export const activityKrd = (record: ActivityRecord): KRD => {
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
