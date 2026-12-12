/**
 * The Loss notice: before an Export, or a Send to a Platform, in a format
 * that cannot carry everything, it names what will be dropped and how many,
 * built from the writer's loss report. Nothing goes until the athlete
 * confirms.
 */

import type { LossReport } from "@kaiord/core";

import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { getFormatName } from "../../../utils/file-format-metadata";
import { ConfirmationModal } from "../ConfirmationModal";

export type LossNoticeProps = {
  /** The Export held for confirmation, or null when none is. */
  pending: { notice: LossReport; format: WorkoutFileFormat } | null;
  onConfirm: () => void;
  onCancel: () => void;
  /** The Platform a Send goes to; without it the notice is for an Export. */
  destination?: string;
};

export function LossNotice({
  pending,
  onConfirm,
  onCancel,
  destination,
}: LossNoticeProps) {
  const t = useTranslate("editor");
  if (!pending) return null;
  const format = getFormatName(pending.format);
  const items = pending.notice.items
    .map((i) => `${t(`lossNotice.items.${i.what}`)} (${i.count})`)
    .join(", ");
  const words = destination
    ? {
        title: t("lossNotice.send.title", { destination }),
        message: t("lossNotice.send.message", { destination, format, items }),
        confirm: t("lossNotice.send.confirm"),
      }
    : {
        title: t("lossNotice.title", { format }),
        message: t("lossNotice.message", { format, items }),
        confirm: t("lossNotice.confirm"),
      };
  return (
    <ConfirmationModal
      isOpen
      title={words.title}
      message={words.message}
      confirmLabel={words.confirm}
      cancelLabel={t("lossNotice.cancel")}
      onConfirm={onConfirm}
      onCancel={onCancel}
      variant="default"
    />
  );
}
