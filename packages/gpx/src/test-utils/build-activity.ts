import type { KRD, KRDRecord } from "@kaiord/core";
import { CURRENT_KRD_VERSION } from "@kaiord/core";

/** A synthetic ride start; no real athlete data. */
export const RIDE_START = "2024-05-01T08:00:00.000Z";

const at = (second: number): string =>
  new Date(Date.parse(RIDE_START) + second * 1000).toISOString();

/** A positioned sample `second` seconds after the start. */
export const placedRecord = (
  second: number,
  extra: Partial<KRDRecord> = {}
): KRDRecord => ({
  timestamp: at(second),
  position: { lat: 40 + second / 1000, lon: -3 },
  ...extra,
});

/** A sample with no position, as an indoor trainer records it. */
export const unplacedRecord = (
  second: number,
  extra: Partial<KRDRecord> = {}
): KRDRecord => ({ timestamp: at(second), ...extra });

/** A recorded activity holding the given samples and nothing else. */
export const buildActivity = (
  records: ReadonlyArray<KRDRecord>,
  extra: Partial<KRD> = {}
): KRD => ({
  version: CURRENT_KRD_VERSION,
  type: "recorded_activity",
  metadata: { created: RIDE_START, sport: "cycling" },
  records: [...records],
  ...extra,
});
