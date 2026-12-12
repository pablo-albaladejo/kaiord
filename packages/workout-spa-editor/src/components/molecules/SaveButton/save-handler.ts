import { take } from "../../../application/take/take";
import { getTranslate, type Translate } from "../../../i18n/use-translate";
import { logFailure } from "../../../lib/log-failure";
import { FtpUnavailableError } from "../../../types/ftp-unavailable-error";
import type { KRD, ValidationError } from "../../../types/krd";
import { MaxHrUnavailableError } from "../../../types/max-hr-unavailable-error";
import { PaceZonesUnavailableError } from "../../../types/pace-zones-unavailable-error";
import type { Profile } from "../../../types/profile";
import { downloadWorkout } from "../../../utils/export-workout";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { takeTargetFor } from "../../../utils/take-targets";
import type { PendingExport } from "./pending-export";
import { generateWorkoutFilename } from "./workout-filename";

/** A known cause names its fix; any other failure states none. */
const exportErrorMessage = (err: unknown, t: Translate): string => {
  if (!(err instanceof Error)) return t("save.exportFailedFallback");
  if (err.cause instanceof PaceZonesUnavailableError)
    return t(`save.paceZones.${err.cause.reason}`);
  if (err.cause instanceof FtpUnavailableError)
    return t(`save.ftp.${err.cause.reason}`);
  if (err.cause instanceof MaxHrUnavailableError)
    return t(`save.maxHr.${err.cause.reason}`);
  logFailure("export", err);
  return t("save.exportFailedFallback");
};

export function createSaveHandler(
  workout: KRD,
  selectedFormat: WorkoutFileFormat,
  setIsSaving: (saving: boolean) => void,
  setSaveErrors: (errors: Array<ValidationError> | null) => void,
  setExportProgress: (progress: number) => void,
  success: (title: string, description: string) => void,
  showError: (title: string, description: string) => void,
  onExported?: (format: string) => void,
  t: Translate = getTranslate("editor"),
  /** Reads a GCN export's profile at click time (`resolveExportProfile`). */
  resolveProfile: () => Promise<Profile | null> = async () => null,
  /** Holds a lossy Export for the Loss notice; the files go only on confirm. */
  review?: (pending: PendingExport) => void
) {
  return async () => {
    setIsSaving(true);
    setSaveErrors(null);
    setExportProgress(0);

    try {
      const profile = selectedFormat === "gcn" ? await resolveProfile() : null;
      const target = await takeTargetFor(selectedFormat, profile, (progress) =>
        setExportProgress(progress)
      );
      const fileName = generateWorkoutFilename(workout, selectedFormat);
      const result = await take([{ krd: workout, fileName }], target);
      setExportProgress(100);

      const deliver = () => {
        for (const file of result.files) {
          downloadWorkout(file.bytes, file.name, selectedFormat);
        }
        success(
          t("save.savedTitle"),
          t("save.savedDescription", { filename: fileName })
        );
        onExported?.(selectedFormat);
      };
      const { lossNotice } = result;
      if (review && lossNotice.items.length > 0) {
        review({ notice: lossNotice, format: selectedFormat, deliver });
      } else {
        deliver();
      }
    } catch (err) {
      const errorMessage = exportErrorMessage(err, t);
      showError(t("save.exportFailedTitle"), errorMessage);
      setSaveErrors([
        {
          path: [],
          message: errorMessage,
        },
      ]);
    } finally {
      setIsSaving(false);
      setExportProgress(0);
    }
  };
}
