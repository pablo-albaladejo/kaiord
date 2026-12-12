import {
  groupFindings,
  type LossItem,
  type LossReporter,
} from "@kaiord/core";

import { gpxLossFindings } from "./gpx-loss-findings";
import { hasGpxTrack } from "./gpx-track";

const WHOLE_ITEM: LossItem = {
  what: "whole_item",
  count: 1,
  reasons: ["GPX is written for a recorded activity with a track"],
  fields: [""],
};

/**
 * What a GPX Export drops of a KRD, before writing it: everything that is
 * not the track and its times, one item per concept. A KRD with no track
 * (not a recorded activity, or no sample with a position) is lost whole.
 */
export const gpxLossReporter: LossReporter = (krd) =>
  hasGpxTrack(krd)
    ? { items: groupFindings(gpxLossFindings(krd)) }
    : { items: [WHOLE_ITEM] };
