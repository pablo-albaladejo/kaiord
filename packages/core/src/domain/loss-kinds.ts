/**
 * Every concept a format can drop, named once for every format so a Loss
 * notice is worded per concept, never per format. The order is the order a
 * Loss notice lists them in.
 */
export const LOSS_KINDS = [
  "whole_item",
  "created_time",
  "sport",
  "sub_sport",
  "device",
  "activity_totals",
  "extra_sessions",
  "laps",
  "samples",
  "events",
  "sample_values",
  "unplaced_samples",
  "step_names",
  "step_notes",
  "step_ends",
  "step_targets",
  "step_intensities",
  "step_details",
  "record_fields",
  "format_extensions",
] as const;

/** A concept a format can drop (one of `LOSS_KINDS`). */
export type LossKind = (typeof LOSS_KINDS)[number];
