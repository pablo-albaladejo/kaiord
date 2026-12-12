import { type LossReport, noLosses } from "@kaiord/core";
import { useCallback } from "react";

import type { WorkoutRecord } from "../types/calendar-record";
import { reportTrainingPeaksLosses } from "./trainingpeaks-payload";
import type { useActiveProfileLive } from "./use-active-profile-live";

type Profile = NonNullable<ReturnType<typeof useActiveProfileLive>>["profile"];

/**
 * What a send of `workout` to TrainingPeaks drops, for the Loss notice
 * before it. When the workout cannot be converted at all there is nothing
 * to tell: the send itself then names its failure.
 */
export const useTrainingPeaksLossReport = (
  workout: WorkoutRecord | undefined,
  profile: Profile | null
) =>
  useCallback((): LossReport => {
    if (!workout?.krd) return noLosses();
    try {
      const record = { ...workout, krd: workout.krd };
      return reportTrainingPeaksLosses(record, profile);
    } catch {
      return noLosses();
    }
  }, [workout, profile]);
