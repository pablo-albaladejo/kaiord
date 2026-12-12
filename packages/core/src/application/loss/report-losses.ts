import type { KRD } from "../../domain/schemas/krd";
import type { LossReport } from "../../ports/loss-report";
import { matchesField } from "../round-trip/contract/field-pattern";
import { leavesOf } from "../round-trip/contract/krd-leaves";
import type { RoundTripContract } from "../round-trip/contract/round-trip-contract";
import { groupFindings, type LossFinding } from "./loss-finding";
import { stepLosses } from "./step-losses";

type Node = Record<string, unknown>;

const notCarried = (krd: KRD, contract: RoundTripContract) => {
  const leaves = [...leavesOf(krd).keys()];
  return contract.notCarried.flatMap(({ field, reason, loss }) =>
    loss === undefined
      ? []
      : leaves
          .filter((leaf) => matchesField(leaf, field))
          .map((leaf): LossFinding => ({ what: loss, reason, fields: [leaf] }))
  );
};

const sportLoss = (
  workout: Node,
  contract: RoundTripContract
): Array<LossFinding> => {
  const { carried, reason } = contract.sports;
  const sport = workout.sport as string;
  if (carried === "all" || carried.includes(sport as never)) return [];
  const fields = ["metadata.sport", "extensions.structured_workout.sport"];
  return [{ what: "sport", reason, fields }];
};

const wholeItem = (krd: KRD, contract: RoundTripContract): LossFinding => ({
  what: "whole_item",
  reason: `${contract.name} is written here for structured workouts only; a ${krd.type} is not carried`,
  fields: [""],
});

/**
 * What a format drops of a KRD, read from its Round-trip contract: the
 * declared fields the KRD fills, every step whose end, target or intensity
 * the format cannot hold, a sport it does not carry, or the whole item when
 * the KRD is not a workout. Each adapter's loss-report test proves the
 * report against a real trip through its writer and reader.
 */
export const reportLosses = (
  krd: KRD,
  contract: RoundTripContract
): LossReport => {
  if (krd.type !== "structured_workout") {
    return { items: groupFindings([wholeItem(krd, contract)]) };
  }
  const workout = (krd.extensions?.structured_workout ?? {}) as Node;
  const findings = [
    ...notCarried(krd, contract),
    ...stepLosses(workout, contract),
    ...sportLoss(workout, contract),
  ];
  return { items: groupFindings(findings) };
};
