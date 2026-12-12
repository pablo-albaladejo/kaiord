import type { LossReporter } from "@kaiord/core";
import { reportLosses, ZWO_ROUND_TRIP } from "@kaiord/core";

/** What the ZWO writer drops of a KRD, stated before writing it. */
export const zwiftLossReporter: LossReporter = (krd) =>
  reportLosses(krd, ZWO_ROUND_TRIP);
