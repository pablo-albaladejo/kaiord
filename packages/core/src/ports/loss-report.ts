import type { KRD } from "../domain/schemas/krd";

/**
 * A concept a format can drop, named once for every format so a Loss notice
 * is worded per concept, never per format.
 */
export type LossKind =
  | "whole_item"
  | "sport"
  | "sub_sport"
  | "created_time"
  | "step_names"
  | "step_notes"
  | "step_ends"
  | "step_targets"
  | "step_intensities"
  | "step_details"
  | "samples"
  | "laps"
  | "events"
  | "extra_sessions"
  | "device"
  | "format_extensions"
  | "activity_totals"
  | "sample_values"
  | "unplaced_samples"
  | "record_fields";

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
