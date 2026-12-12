/**
 * The Loss notice: before an Export to a format that cannot carry
 * everything, it names what will be dropped and how many, built from the
 * writer's loss report. The files go only when the athlete confirms.
 */

import type { LossReport } from "@kaiord/core";

import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { getFormatName } from "../../../utils/file-format-metadata";
import { ConfirmationModal } from "../ConfirmationModal";

/** A workout format, or GPX for an Activity's track. */
type NoticeFormat = WorkoutFileFormat | "gpx";

const formatNameOf = (format: NoticeFormat): string =>
  format === "gpx" ? "GPX" : getFormatName(format);

export type LossNoticeProps = {
  /** The Export held for confirmation, or null when none is. */
  pending: { notice: LossReport; format: NoticeFormat } | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export function LossNotice({ pending, onConfirm, onCancel }: LossNoticeProps) {
  const t = useTranslate("editor");
  if (!pending) return null;
  const format = formatNameOf(pending.format);
  const items = pending.notice.items
    .map((i) => `${t(`lossNotice.items.${i.what}`)} (${i.count})`)
    .join(", ");
  return (
    <ConfirmationModal
      isOpen
      title={t("lossNotice.title", { format })}
      message={t("lossNotice.message", { format, items })}
      confirmLabel={t("lossNotice.confirm")}
      cancelLabel={t("lossNotice.cancel")}
      onConfirm={onConfirm}
      onCancel={onCancel}
      variant="default"
    />
  );
}
