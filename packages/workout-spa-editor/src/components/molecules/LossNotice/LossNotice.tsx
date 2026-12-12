/**
 * The Loss notice: before an Export to a format, or a Send to a Platform,
 * that cannot carry everything, it names what will be dropped and how many,
 * built from the loss report. Nothing goes until the athlete confirms.
 */

import type { LossReport } from "@kaiord/core";

import { useTranslate } from "../../../i18n/use-translate";
import type { WorkoutFileFormat } from "../../../utils/file-format-detector";
import { getFormatName } from "../../../utils/file-format-metadata";
import { ConfirmationModal } from "../ConfirmationModal";
import type { SendPlatform } from "./send-platform";

/** An Export to a format, or a Send to a Platform, held for confirmation. */
export type HeldTake =
  | { notice: LossReport; format: WorkoutFileFormat }
  | { notice: LossReport; platform: SendPlatform };

export type LossNoticeProps = {
  /** The Export or Send held for confirmation, or null when none is. */
  pending: HeldTake | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export function LossNotice({ pending, onConfirm, onCancel }: LossNoticeProps) {
  const t = useTranslate("editor");
  if (!pending) return null;
  const isSend = "platform" in pending;
  const format = isSend
    ? t(`lossNotice.platforms.${pending.platform}`)
    : getFormatName(pending.format);
  const copy = isSend ? "lossNotice.send" : "lossNotice";
  const items = pending.notice.items
    .map((i) => `${t(`lossNotice.items.${i.what}`)} (${i.count})`)
    .join(", ");
  return (
    <ConfirmationModal
      isOpen
      title={t(`${copy}.title`, { format })}
      message={t("lossNotice.message", { format, items })}
      confirmLabel={t(`${copy}.confirm`)}
      cancelLabel={t("lossNotice.cancel")}
      onConfirm={onConfirm}
      onCancel={onCancel}
      variant="default"
    />
  );
}
