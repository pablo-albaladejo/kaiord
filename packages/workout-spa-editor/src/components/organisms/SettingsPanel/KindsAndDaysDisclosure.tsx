import { useState } from "react";

import { type KindsAndDays, KindsAndDaysChoice } from "./KindsAndDaysChoice";

type Props = {
  summary: string;
  actionLabel: string;
  onExport: (selection: KindsAndDays) => void;
};

/** A partial Export's choice of kinds and Days, shown only once opened. */
export const KindsAndDaysDisclosure: React.FC<Props> = ({
  summary,
  actionLabel,
  onExport,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <details
      className="text-sm text-ink-body"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="cursor-pointer">{summary}</summary>
      {open && (
        <KindsAndDaysChoice onExport={onExport} actionLabel={actionLabel} />
      )}
    </details>
  );
};
