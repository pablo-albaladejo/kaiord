import type { ChangeEvent } from "react";

import { useTranslate } from "../../../i18n/use-translate";
import { sizeClasses, variantClasses } from "../../atoms/Button/button-styles";

const PICK_CLASS = `inline-flex cursor-pointer items-center rounded-lg font-medium ${variantClasses.secondary} ${sizeClasses.sm}`;

// React does not type the folder attribute; it is a plain boolean attribute.
const FOLDER_INPUT = { webkitdirectory: "", directory: "" };

type PlatformExportPickerProps = {
  disabled: boolean;
  onFiles: (files: ReadonlyArray<File>) => void;
};

/** A Platform export comes as one ZIP or as a folder of files. */
export function PlatformExportPicker({
  disabled,
  onFiles,
}: PlatformExportPickerProps) {
  const t = useTranslate("editor");
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    onFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  };

  return (
    <div className="flex flex-wrap gap-2">
      <label className={PICK_CLASS}>
        {t("bring.chooseZip")}
        <input
          type="file"
          accept=".zip,application/zip"
          className="sr-only"
          disabled={disabled}
          onChange={pick}
          data-testid="platform-export-zip-input"
        />
      </label>
      <label className={PICK_CLASS}>
        {t("bring.chooseFolder")}
        <input
          type="file"
          multiple
          {...FOLDER_INPUT}
          className="sr-only"
          disabled={disabled}
          onChange={pick}
          data-testid="platform-export-folder-input"
        />
      </label>
    </div>
  );
}
