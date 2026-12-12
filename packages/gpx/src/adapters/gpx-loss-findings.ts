import type { KRD, KRDRecord, LossKind } from "@kaiord/core";

/** One value, sample or item GPX drops, before findings are grouped. */
export type GpxLossFinding = { what: LossKind; reason: string; field: string };

/** What a GPX track point holds of a sample; the rest of it is dropped. */
const CARRIED_IN_POINT = new Set(["timestamp", "position", "altitude"]);

const DEVICE_FIELDS = ["manufacturer", "product", "serialNumber"] as const;

const REASON = {
  sample: "A GPX track point holds position, altitude and time only",
  unplaced: "A GPX track point needs a position",
  subSport: "GPX names the sport of a track, not its sub-sport",
  device: "GPX has no field for the recording device",
  totals: "GPX holds the track, not the activity's totals",
  laps: "GPX holds the track, not laps",
  events: "GPX holds the track, not events",
  extensions: "GPX holds the track, not KRD extensions",
} as const;

const finding = (what: LossKind, reason: string, field: string) => ({
  what,
  reason,
  field,
});

const recordFindings = (record: KRDRecord, index: number) =>
  record.position === undefined
    ? [finding("unplaced_samples", REASON.unplaced, `records.${index}`)]
    : Object.keys(record)
        .filter((key) => !CARRIED_IN_POINT.has(key))
        .map((key) =>
          finding("sample_values", REASON.sample, `records.${index}.${key}`)
        );

const eachOf = (
  what: LossKind,
  reason: string,
  path: string,
  items: ReadonlyArray<unknown> = []
) => items.map((_, index) => finding(what, reason, `${path}.${index}`));

const metadataFindings = ({ metadata }: KRD): Array<GpxLossFinding> => [
  ...(metadata.subSport
    ? [finding("sub_sport", REASON.subSport, "metadata.subSport")]
    : []),
  ...DEVICE_FIELDS.filter((key) => metadata[key] !== undefined).map((key) =>
    finding("device", REASON.device, `metadata.${key}`)
  ),
];

/**
 * Every part of a recorded activity a GPX track does not hold. Carried:
 * the track itself (positions, altitudes, times), the creation time and the
 * sport (as the track's `type`); all else is a finding, in the order a Loss
 * notice lists it.
 */
export const gpxLossFindings = (krd: KRD): Array<GpxLossFinding> => [
  ...metadataFindings(krd),
  ...eachOf("activity_totals", REASON.totals, "sessions", krd.sessions),
  ...eachOf("laps", REASON.laps, "laps", krd.laps),
  ...eachOf("events", REASON.events, "events", krd.events),
  ...(krd.records ?? []).flatMap(recordFindings),
  ...Object.keys(krd.extensions ?? {}).map((key) =>
    finding("format_extensions", REASON.extensions, `extensions.${key}`)
  ),
];
