import type { RoundTripContract } from "../round-trip/contract/round-trip-contract";
import type { LossFinding } from "./loss-finding";

type Node = Record<string, unknown>;

const STEPS = "extensions.structured_workout.steps";

/** Every step of a workout with its dotted path, repeat blocks flattened. */
const stepsOf = (nodes: unknown, path: string): Array<[string, Node]> =>
  (Array.isArray(nodes) ? nodes : []).flatMap((node: Node, i) => {
    const at = `${path}.${i}`;
    return Array.isArray(node.steps)
      ? stepsOf(node.steps, `${at}.steps`)
      : [[at, node] as [string, Node]];
  });

const targetReason = (contract: RoundTripContract, target: unknown) => {
  const t = (target ?? {}) as { type?: string; value?: Node };
  const unit = t.value?.unit;
  const basis = t.value?.basis;
  return contract.unsupported.targets.find(
    (u) => u.type === t.type && u.unit === unit && u.basis === basis
  )?.reason;
};

const durationReason = (contract: RoundTripContract, duration: unknown) => {
  const type = (duration as { type?: string } | undefined)?.type;
  return contract.unsupported.durations.find((u) => u.type === type)?.reason;
};

const intensityReason = (contract: RoundTripContract, intensity: unknown) =>
  contract.unsupported.intensities.find((u) => u.intensity === intensity)
    ?.reason;

/**
 * The steps whose end, target or intensity the format cannot hold. A step's
 * `durationType` and `targetType` mirror its duration and target, so the
 * reported path is the duration or target itself.
 */
export const stepLosses = (
  workout: Node,
  contract: RoundTripContract
): Array<LossFinding> =>
  stepsOf(workout.steps, STEPS).flatMap(([at, step]) => {
    const findings: Array<LossFinding> = [];
    const end = durationReason(contract, step.duration);
    if (end) {
      const fields = [`${at}.duration`];
      findings.push({ what: "step_ends", reason: end, fields });
    }
    const target = targetReason(contract, step.target);
    if (target) {
      const fields = [`${at}.target`];
      findings.push({ what: "step_targets", reason: target, fields });
    }
    const intensity = intensityReason(contract, step.intensity);
    if (intensity) {
      const fields = [`${at}.intensity`];
      findings.push({ what: "step_intensities", reason: intensity, fields });
    }
    return findings;
  });
