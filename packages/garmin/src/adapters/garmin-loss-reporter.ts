import type { LossReporter } from "@kaiord/core";
import { GCN_ROUND_TRIP, reportLosses } from "@kaiord/core";

/** What the Garmin Connect writer drops of a KRD, stated before writing it. */
export const garminLossReporter: LossReporter = (krd) =>
  reportLosses(krd, GCN_ROUND_TRIP);
