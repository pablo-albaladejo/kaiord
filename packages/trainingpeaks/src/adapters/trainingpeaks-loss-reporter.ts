import {
  extractWorkout,
  groupFindings,
  type KRD,
  type LossFinding,
  type LossReport,
  type LossReporter,
  type Sport,
} from "@kaiord/core";

import type { TrainingPeaksThresholds } from "./converters/trainingpeaks-workout-targets";
import { trainingPeaksStepLosses } from "./trainingpeaks-step-losses";

/** Sports with a TrainingPeaks workout type of their own. */
const OWN_TYPE = new Set<Sport>(["swimming", "cycling", "running", "rowing"]);

const group = (findings: ReadonlyArray<LossFinding>): LossReport => ({
  items: groupFindings(findings),
});

const workoutLosses = (krd: KRD): Array<LossFinding> => {
  const workout = extractWorkout(krd);
  const findings: Array<LossFinding> = [
    {
      what: "created_time",
      reason:
        "TrainingPeaks stamps its own creation date; the send carries none",
      fields: ["metadata.created"],
    },
  ];
  if (!OWN_TYPE.has(workout.sport)) {
    findings.push({
      what: "sport",
      reason: `TrainingPeaks has no workout type for ${workout.sport} and files it under another`,
      fields: ["extensions.structured_workout.sport"],
    });
  }
  if (workout.subSport) {
    findings.push({
      what: "sub_sport",
      reason: "a TrainingPeaks workout has a workout type but no sub-sport",
      fields: ["extensions.structured_workout.subSport"],
    });
  }
  return findings;
};

/**
 * What a send to TrainingPeaks drops of a KRD, stated before sending. It
 * needs the same thresholds the send converts with: without an FTP, a
 * target in watts cannot become a share of it and is dropped.
 */
export const createTrainingPeaksLossReporter =
  (thresholds: TrainingPeaksThresholds = {}): LossReporter =>
  (krd) => {
    if (krd.type !== "structured_workout") {
      const reason = `TrainingPeaks takes structured workouts only; a ${krd.type} is not sent`;
      return group([{ what: "whole_item", reason, fields: [""] }]);
    }
    return group([
      ...workoutLosses(krd),
      ...trainingPeaksStepLosses(krd, extractWorkout(krd), thresholds),
    ]);
  };
