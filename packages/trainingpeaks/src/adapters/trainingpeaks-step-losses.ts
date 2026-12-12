import type { Intensity, LossKind, Logger, Workout } from "@kaiord/core";

import { krdToTrainingPeaksStructure } from "./converters/krd-to-trainingpeaks-workout.converter";
import type { TrainingPeaksThresholds } from "./converters/trainingpeaks-workout-targets";
import { INTENSITY_CLASS } from "./converters/trainingpeaks-workout-steps";

/** One value or step TrainingPeaks drops, before findings are grouped. */
export type TrainingPeaksLossFinding = {
  what: LossKind;
  reason: string;
  field: string;
};

type Node = Record<string, unknown>;

const STEPS = "extensions.structured_workout.steps";
const LOSSY = "Lossy conversion: ";
const FOLDED = new Set<Intensity>(["recovery", "interval", "other"]);

const isRepeat = (entry: unknown): entry is { steps: Array<Node> } =>
  Array.isArray((entry as Node).steps);

/** The dotted path of a step from the converter's block and step index. */
const stepPath = (workout: Workout, block: number, index: number) =>
  isRepeat(workout.steps[block])
    ? `${STEPS}.${block}.steps.${index}`
    : `${STEPS}.${block}`;

/** Every step with its dotted path, repeat blocks flattened. */
const stepsOf = (workout: Workout): Array<[string, Node]> =>
  workout.steps.flatMap((entry, block) =>
    isRepeat(entry)
      ? entry.steps.map((s, i): [string, Node] => [
          stepPath(workout, block, i),
          s,
        ])
      : [[stepPath(workout, block, 0), entry as unknown as Node]]
  );

/**
 * The ends and targets the converter narrows, collected from its own
 * point-of-loss warnings, so the report is what the send really drops.
 */
const convertedLosses = (
  krd: Parameters<typeof krdToTrainingPeaksStructure>[0],
  workout: Workout,
  thresholds: TrainingPeaksThresholds
): Array<TrainingPeaksLossFinding> => {
  const findings: Array<TrainingPeaksLossFinding> = [];
  const quiet = () => undefined;
  const warn: Logger["warn"] = (message, context = {}) => {
    const what = context.loss as LossKind | undefined;
    if (!what || !message.startsWith(LOSSY)) return;
    const at = stepPath(
      workout,
      Number(context.blockIndex),
      Number(context.stepIndex)
    );
    const leaf = what === "step_ends" ? "duration" : "target";
    findings.push({
      what,
      reason: message.slice(LOSSY.length),
      field: `${at}.${leaf}`,
    });
  };
  krdToTrainingPeaksStructure(krd, thresholds, {
    debug: quiet,
    info: quiet,
    warn,
    error: quiet,
  });
  return findings;
};

/** Step notes and folded intensities, which no TrainingPeaks step holds. */
const stepFieldLosses = (workout: Workout): Array<TrainingPeaksLossFinding> =>
  stepsOf(workout).flatMap(([at, step]) => {
    const findings: Array<TrainingPeaksLossFinding> = [];
    if (typeof step.notes === "string" && step.notes.length > 0) {
      const reason = "a TrainingPeaks step has a name but no notes";
      findings.push({ what: "step_notes", reason, field: `${at}.notes` });
    }
    const intensity = step.intensity as Intensity | undefined;
    if (intensity && FOLDED.has(intensity)) {
      const reason = `TrainingPeaks has four intensity classes; ${intensity} is sent as ${INTENSITY_CLASS[intensity]}`;
      findings.push({
        what: "step_intensities",
        reason,
        field: `${at}.intensity`,
      });
    }
    return findings;
  });

/** Every step-level loss of a workout sent to TrainingPeaks. */
export const trainingPeaksStepLosses = (
  krd: Parameters<typeof krdToTrainingPeaksStructure>[0],
  workout: Workout,
  thresholds: TrainingPeaksThresholds
): Array<TrainingPeaksLossFinding> => [
  ...stepFieldLosses(workout),
  ...convertedLosses(krd, workout, thresholds),
];
