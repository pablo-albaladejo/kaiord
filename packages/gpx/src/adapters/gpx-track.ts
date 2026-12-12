import type { KRD, KRDRecord } from "@kaiord/core";

export type PlacedRecord = KRDRecord & {
  position: NonNullable<KRDRecord["position"]>;
};

const isPlaced = (record: KRDRecord): record is PlacedRecord =>
  record.position !== undefined;

/** The samples of a KRD that a GPX track can hold: those with a position. */
export const placedRecordsOf = (krd: KRD): Array<PlacedRecord> =>
  (krd.records ?? []).filter(isPlaced);

/** Whether a KRD has a track to write: a recorded activity with a position. */
export const hasGpxTrack = (krd: KRD): boolean =>
  krd.type === "recorded_activity" && placedRecordsOf(krd).length > 0;
