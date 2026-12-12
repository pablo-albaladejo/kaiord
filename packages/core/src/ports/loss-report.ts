import type { LossKind } from "../domain/loss-kinds";
import type { KRD } from "../domain/schemas/krd";

export type { LossKind };

/**
 * One concept a writer drops from a KRD: how many values or steps, why, and
 * the dotted KRD paths of the input that will not come back.
 */
export type LossItem = {
  what: LossKind;
  count: number;
  reasons: ReadonlyArray<string>;
  fields: ReadonlyArray<string>;
};

/** What a writer cannot carry of one KRD; no items means it loses nothing. */
export type LossReport = { items: ReadonlyArray<LossItem> };

/** States, before writing, what a format's writer will drop of a KRD. */
export type LossReporter = (krd: KRD) => LossReport;
