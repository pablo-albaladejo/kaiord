import type { LossReport } from "@kaiord/core";

import type { WorkoutRecord } from "../../../types/calendar-record";
import { reportLossesFor } from "../../../utils/take-targets";

const NOTHING_TO_TELL: LossReport = { items: [] };

/**
 * What a Send of `workout` to Garmin Connect drops: the GCN writer's own
 * loss report. With no workout, or no reporter to load, there is nothing to
 * tell and the send names its own failure.
 */
export const reportGarminLosses = async (
  workout: WorkoutRecord | undefined
): Promise<LossReport> => {
  if (!workout?.krd) return NOTHING_TO_TELL;
  try {
    return await reportLossesFor("gcn", workout.krd);
  } catch {
    return NOTHING_TO_TELL;
  }
};
