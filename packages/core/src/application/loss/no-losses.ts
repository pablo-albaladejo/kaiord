import type { LossReport } from "../../ports/loss-report";

/** The Loss report of a target that carries everything: no items. */
export const noLosses = (): LossReport => ({ items: [] });
