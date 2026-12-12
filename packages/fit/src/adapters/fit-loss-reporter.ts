import type { LossReporter } from "@kaiord/core";
import { FIT_ROUND_TRIP, reportLosses } from "@kaiord/core";

/** What the FIT writer drops of a KRD, stated before writing it. */
export const fitLossReporter: LossReporter = (krd) =>
  reportLosses(krd, FIT_ROUND_TRIP);
