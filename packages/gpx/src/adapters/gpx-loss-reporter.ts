import type { LossItem, LossKind, LossReporter } from "@kaiord/core";

import { type GpxLossFinding, gpxLossFindings } from "./gpx-loss-findings";
import { hasGpxTrack } from "./gpx-track";

const WHOLE_ITEM: LossItem = {
  what: "whole_item",
  count: 1,
  reasons: ["GPX is written for a recorded activity with a track"],
  fields: [""],
};

const group = (findings: ReadonlyArray<GpxLossFinding>): Array<LossItem> => {
  const items = new Map<LossKind, LossItem>();
  for (const { what, reason, field } of findings) {
    const item = items.get(what) ?? { what, count: 0, reasons: [], fields: [] };
    items.set(what, {
      what,
      count: item.count + 1,
      reasons: item.reasons.includes(reason)
        ? item.reasons
        : [...item.reasons, reason],
      fields: [...item.fields, field],
    });
  }
  return [...items.values()];
};

/**
 * What a GPX Export drops of a KRD, before writing it: everything that is
 * not the track and its times, one item per concept. A KRD with no track
 * (not a recorded activity, or no sample with a position) is lost whole.
 */
export const gpxLossReporter: LossReporter = (krd) =>
  hasGpxTrack(krd)
    ? { items: group(gpxLossFindings(krd)) }
    : { items: [WHOLE_ITEM] };
