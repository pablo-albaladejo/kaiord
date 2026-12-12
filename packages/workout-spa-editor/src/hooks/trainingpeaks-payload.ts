import type { LossReport } from "@kaiord/core";
import {
  createTrainingPeaksLossReporter,
  krdToTrainingPeaksWorkout,
  type TrainingPeaksThresholds,
} from "@kaiord/trainingpeaks";

import { toTrainingPeaksThresholds } from "../application/trainingpeaks/trainingpeaks-thresholds";
import type { WorkoutRecord } from "../types/calendar-record";
import type { useActiveProfileLive } from "./use-active-profile-live";

type Profile = NonNullable<ReturnType<typeof useActiveProfileLive>>["profile"];
type RecordWithKrd = WorkoutRecord & {
  krd: NonNullable<WorkoutRecord["krd"]>;
};

/** The thresholds the send converts with, from the profile's zones. */
const thresholdsFor = (
  workout: WorkoutRecord,
  profile: Profile | null
): TrainingPeaksThresholds =>
  toTrainingPeaksThresholds(
    profile?.sportZones,
    workout.sport,
    profile?.maxHeartRate
  );

/** The POST body for `workout`, on its own day, for the probed athlete. */
export const buildTrainingPeaksPayload = (
  workout: RecordWithKrd,
  athleteId: number,
  profile: Profile | null
): Record<string, unknown> => ({
  ...krdToTrainingPeaksWorkout(workout.krd, {
    athleteId,
    workoutDay: workout.date,
    thresholds: thresholdsFor(workout, profile),
  }),
});

/** What the send of `workout` drops, with the same thresholds it uses. */
export const reportTrainingPeaksLosses = (
  workout: RecordWithKrd,
  profile: Profile | null
): LossReport =>
  createTrainingPeaksLossReporter(thresholdsFor(workout, profile))(workout.krd);
