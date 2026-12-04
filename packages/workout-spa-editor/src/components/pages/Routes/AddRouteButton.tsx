import { type ChangeEvent, useRef } from "react";

import { useTranslate } from "../../../i18n/use-translate";
import { Button } from "../../atoms/Button";
import { Icon, ICON_MAP } from "../../atoms/Icon";

export type AddRouteButtonProps = {
  onAdd: (file: File) => void;
  disabled?: boolean;
};

const GPX_ACCEPT = ".gpx,application/gpx+xml";

/** The screen's one primary action: choose a GPX file to Add as a Route. */
export function AddRouteButton({ onAdd, disabled }: AddRouteButtonProps) {
  const t = useTranslate("routes");
  const input = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Cleared so choosing the same file again fires `change` again.
    event.target.value = "";
    if (file) onAdd(file);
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
        onChange={handleChange}
        className="sr-only"
        tabIndex={-1}
        aria-label={t("page.fileLabel")}
      />
    </>
  );
}
