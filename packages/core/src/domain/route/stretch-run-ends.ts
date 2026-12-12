import type { RunSearch } from "./gradient-band";
import { holds, stepsOf } from "./gradient-band";
import type { Span } from "./profile-gradient";
import { gradientBetween } from "./profile-gradient";
import { GRADIENT_SMOOTHING_STEPS } from "./stretch-thresholds";

const stepHolds = (search: RunSearch, step: number): boolean => {
  const { profile, band, taken } = search;
  if (step < 0 || step >= stepsOf(profile) || taken[step]) return false;
  return holds(band, gradientBetween(profile, { from: step, to: step + 1 }));
};

/**
 * Smoothing blurs each end of a run by up to its reach. The end step is
 * put back on the road's own gradient: inward while that step is outside
 * the band, outward while the next one is inside it, never onto `barrier`.
 */
const settle = (
  search: RunSearch,
  end: number,
  outward: -1 | 1,
  barrier: number
): number => {
  let step = end;
  for (let moved = 0; moved < GRADIENT_SMOOTHING_STEPS; moved++) {
    const next = step + outward;
    if (!stepHolds(search, step)) step -= outward;
    else if (next !== barrier && stepHolds(search, next)) step = next;
  }
  return step;
};

/** Runs with both ends settled; a run with no road left is dropped. */
export const withSettledEnds = (search: RunSearch, runs: Span[]): Span[] => {
  const settled: Span[] = [];
  runs.forEach((run, i) => {
    const before = (settled[settled.length - 1]?.to ?? 0) - 1;
    const after = runs[i + 1]?.from ?? stepsOf(search.profile);
    const from = settle(search, run.from, -1, before);
    const to = settle(search, run.to - 1, 1, after) + 1;
    if (to > from) settled.push({ from, to });
  });
  return settled;
};
