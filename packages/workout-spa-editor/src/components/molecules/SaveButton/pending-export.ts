import type { LossReport } from "@kaiord/core";

import type { WorkoutFileFormat } from "../../../utils/file-format-detector";

/** An Export written but held until the athlete confirms its Loss notice. */
export type PendingExport = {
  notice: LossReport;
  format: WorkoutFileFormat;
  /** Hands the files over: called only when the athlete confirms. */
  deliver: () => void;
};
