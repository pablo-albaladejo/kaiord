import type { KRD, LossReport, LossReporter } from "@kaiord/core";

import type { TakeTarget } from "../application/take/take";
import { stripIds } from "../store/strip-ids";
import type { Profile } from "../types/profile";
import type { ExportProgressCallback } from "./export-workout";
import { exportWorkout } from "./export-workout";
import type { WorkoutFileFormat } from "./file-format-detector";

/** KRD carries everything Kaiord holds: an Export to it loses nothing. */
const KRD_LOSES_NOTHING: LossReporter = () => ({ items: [] });

/** The format's own loss reporter, loaded on demand with its writer. */
const lossReporterFor = async (
  format: WorkoutFileFormat
): Promise<LossReporter> => {
  switch (format) {
    case "krd":
      return KRD_LOSES_NOTHING;
    case "fit":
      return (await import("@kaiord/fit")).fitLossReporter;
    case "tcx":
      return (await import("@kaiord/tcx")).tcxLossReporter;
    case "zwo":
      return (await import("@kaiord/zwo")).zwiftLossReporter;
    case "gcn":
      return (await import("@kaiord/garmin")).garminLossReporter;
  }
};

/**
 * A Take target for one of the App's export formats. Both the writer and
 * the loss reporter see the portable KRD (`stripIds`), so the notice speaks
 * of exactly what is written.
 */
export const takeTargetFor = async (
  format: WorkoutFileFormat,
  profile: Profile | null = null,
  onProgress?: ExportProgressCallback
): Promise<TakeTarget> => {
  const report = await lossReporterFor(format);
  return {
    write: (krd) => exportWorkout(krd, format, onProgress, profile),
    reportLosses: (krd) => report(stripIds(krd)),
  };
};

/**
 * What `format` drops of `krd`, from the same reporter an Export to it
 * uses: a Send to a Platform that takes the format reports through this.
 */
export const reportLossesFor = async (
  format: WorkoutFileFormat,
  krd: KRD
): Promise<LossReport> => (await lossReporterFor(format))(stripIds(krd));
