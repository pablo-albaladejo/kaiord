import { type ChangeEvent, useRef } from "react";

import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button";
import { Icon, ICON_MAP } from "../../atoms/Icon";

export type AddRouteButtonProps = {
  onAdd: (files: File[]) => void;
  disabled?: boolean;
};

const GPX_ACCEPT = ".gpx,application/gpx+xml";

/** The screen's one primary action: choose GPX files to Add as Routes. */
export function AddRouteButton({ onAdd, disabled }: AddRouteButtonProps) {
  const t = useTranslate("routes");
  const input = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    // Cleared so choosing the same files again fires `change` again.
    event.target.value = "";
    if (files.length > 0) onAdd(files);
  };

  return (
    <>
      <Button
        variant="cta"
        disabled={disabled}
        onClick={() => input.current?.click()}
      >
        <Icon icon={ICON_MAP.plus} size="sm" color="inherit" />
        {t("page.add")}
      </Button>
      <input
        ref={input}
        type="file"
        accept={GPX_ACCEPT}
        multiple
        disabled={disabled}
        onChange={handleChange}
        className="sr-only"
        tabIndex={-1}
        aria-label={t("page.fileLabel")}
      />
    </>
  );
}
