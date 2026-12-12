/**
 * Dropdown selector for choosing workout export format with descriptions.
 * What a format drops is said by the Loss notice, from the writer's report.
 */

import { type ReactNode, useState } from "react";

import { useTranslate } from "../../../i18n/use-translate";
import type { KRD, ValidationError } from "../../../types/krd";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { ExportValidationErrors } from "./ExportValidationErrors";
import { validateWorkoutForExport } from "./format-helpers";
import { formatOptions } from "./format-options";
import { FormatDropdown } from "./FormatDropdown";

export type ExportFormatSelectorProps = {
  currentFormat: WorkoutFileFormat;
  onFormatChange: (format: WorkoutFileFormat) => void;
  workout?: KRD;
  disabled?: boolean;
  className?: string;
  /**
   * Labels the trigger instead of the current format. Pass it when picking
   * a format is itself the action (the editor's single download control).
   */
  label?: ReactNode;
};

/**
 * Dropdown selector for export format with descriptions
 */
export function ExportFormatSelector({
  currentFormat,
  onFormatChange,
  workout,
  disabled = false,
  className = "",
  label,
}: ExportFormatSelectorProps) {
  const t = useTranslate("editor");
  const [isOpen, setIsOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>(
    []
  );

  const handleFormatSelect = (format: WorkoutFileFormat) => {
    const errors = validateWorkoutForExport(workout, t);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors([]);
    onFormatChange(format);
    setIsOpen(false);
  };

  const handleToggle = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <FormatDropdown
        isOpen={isOpen}
        currentFormat={currentFormat}
        formatOptions={formatOptions}
        onToggle={handleToggle}
        onFormatSelect={handleFormatSelect}
        disabled={disabled}
        label={label}
      />
      <ExportValidationErrors validationErrors={validationErrors} />
    </div>
  );
}
