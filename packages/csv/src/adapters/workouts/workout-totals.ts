type Step = {
  repeatCount?: number;
  steps?: ReadonlyArray<Step>;
  duration?: { type?: string; seconds?: number; meters?: number };
};

export type WorkoutTotals = { steps: number; seconds: number; meters: number };

const NONE: WorkoutTotals = { steps: 0, seconds: 0, meters: 0 };

const add = (a: WorkoutTotals, b: WorkoutTotals, times = 1): WorkoutTotals => ({
  steps: a.steps + b.steps * times,
  seconds: a.seconds + b.seconds * times,
  meters: a.meters + b.meters * times,
});

const ofStep = (step: Step): WorkoutTotals => {
  if (step.steps) return add(NONE, totalsOf(step.steps), step.repeatCount ?? 1);
  const d = step.duration;
  return {
    steps: 1,
    seconds: d?.type === "time" ? (d.seconds ?? 0) : 0,
    meters: d?.type === "distance" ? (d.meters ?? 0) : 0,
  };
};

/**
 * The planned totals of a Workout's steps, repeats expanded: how many
 * steps are done, and the time and distance of the steps that end on one.
 */
export const totalsOf = (steps: ReadonlyArray<Step>): WorkoutTotals =>
  steps.reduce((sum, step) => add(sum, ofStep(step)), NONE);

/** The steps of a structured workout KRD, or none. */
export const stepsOf = (krd: unknown): ReadonlyArray<Step> =>
  (krd as { extensions?: { structured_workout?: { steps?: Array<Step> } } })
    ?.extensions?.structured_workout?.steps ?? [];
