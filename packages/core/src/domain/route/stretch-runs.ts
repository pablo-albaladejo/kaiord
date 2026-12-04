import type { RunSearch } from "./gradient-band";
import { holds, stepsOf } from "./gradient-band";
import type { Span } from "./profile-gradient";
import { gradientBetween, smoothedGradient } from "./profile-gradient";
import { withSettledEnds } from "./stretch-run-ends";
import { MAX_STRETCH_INTERRUPTION_M } from "./stretch-thresholds";

const smoothRuns = ({ profile, band, taken }: RunSearch): Span[] => {
  const whole = { from: 0, to: stepsOf(profile) };
  const runs: Span[] = [];
  for (let step = 0; step < whole.to; step++) {
    const gradient = smoothedGradient(profile, step, whole);
    if (taken[step] || !holds(band, gradient)) continue;
    const last = runs[runs.length - 1];
    if (last?.to === step) last.to = step + 1;
    else runs.push({ from: step, to: step + 1 });
  }
  return runs;
};

/** The road between two runs is short and is not another Stretch's. */
const isInterruption = (
  { profile: { distances }, taken }: RunSearch,
  before: Span,
  after: Span
): boolean => {
  const gap = (distances[after.from] ?? 0) - (distances[before.to] ?? 0);
  if (gap > MAX_STRETCH_INTERRUPTION_M) return false;
  return !taken.slice(before.to, after.from).some(Boolean);
};

/**
 * A short interruption does not end a Stretch. A run joins the runs after
 * it, each a short interruption from the one before, as far as the whole
 * still averages inside the band: the index of the last run it reaches.
 */
const reachOf = (search: RunSearch, runs: Span[], first: number): number => {
  const from = runs[first]?.from ?? 0;
  let reached = first;
  for (let next = first + 1; next < runs.length; next++) {
    const [before, after] = [runs[next - 1], runs[next]];
    if (!before || !after || !isInterruption(search, before, after)) break;
    const whole = gradientBetween(search.profile, { from, to: after.to });
    if (holds(search.band, whole)) reached = next;
  }
  return reached;
};

const joined = (search: RunSearch, runs: Span[]): Span[] => {
  const all: Span[] = [];
  for (let first = 0; first < runs.length; first++) {
    const last = reachOf(search, runs, first);
    all.push({ from: runs[first]?.from ?? 0, to: runs[last]?.to ?? 0 });
    first = last;
  }
  return all;
};

/**
 * The parts of a profile whose gradient stays in a band, in Route order
 * and apart from each other.
 */
export const runsInBand = (search: RunSearch): Span[] =>
  withSettledEnds(search, joined(search, smoothRuns(search)));
