import { getTranslate, type Translate } from "../../../i18n/use-translate";
import type { KRD, ValidationError } from "../../../types/krd";

/**
 * Validates workout before export
 */
export const validateWorkoutForExport = (
  workout?: KRD,
  t: Translate = getTranslate("editor")
): ValidationError[] => {
  if (!workout) {
    return [
      { path: ["workout"], message: t("exportFormat.invalid.noWorkout") },
    ];
  }

  const errors: ValidationError[] = [];

  if (!workout.version) {
    errors.push({
      path: ["version"],
      message: t("exportFormat.invalid.version"),
    });
  }

  if (!workout.type) {
    errors.push({ path: ["type"], message: t("exportFormat.invalid.type") });
  }

  if (!workout.metadata) {
    errors.push({
      path: ["metadata"],
      message: t("exportFormat.invalid.metadata"),
    });
  }

  return errors;
};
