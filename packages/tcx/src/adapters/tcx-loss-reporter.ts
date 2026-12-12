import type { LossReporter } from "@kaiord/core";
import { reportLosses, TCX_ROUND_TRIP } from "@kaiord/core";

/** What the TCX writer drops of a KRD, stated before writing it. */
export const tcxLossReporter: LossReporter = (krd) =>
  reportLosses(krd, TCX_ROUND_TRIP);
