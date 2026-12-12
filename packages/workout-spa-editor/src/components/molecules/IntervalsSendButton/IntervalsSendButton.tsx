import { useTranslate } from "../../../i18n/use-translate";
import { CONNECTIONS_PATH } from "../../../routing/constants";
import type { WorkoutRecord } from "../../../types/calendar-record";
import { Button } from "../../atoms/Button";
import { Icon, ICON_MAP } from "../../atoms/Icon";
import { ConnectionNotice } from "../ConnectionNotice/ConnectionNotice";
import { useConnectionNotice } from "../ConnectionNotice/use-connection-notice";
import { LossNotice } from "../LossNotice/LossNotice";
import { useIntervalsSendFlow } from "./use-intervals-send-flow";

const PLATFORM = "intervals.icu";

export type IntervalsSendButtonProps = {
  workout: WorkoutRecord | undefined;
  full?: boolean;
};

/**
 * Sends a workout to the athlete's intervals.icu calendar with their own
 * key. The Loss notice of the ZWO Take comes first when it drops anything;
 * a failed send shows the Connection's one notice: sign in when the key is
 * missing or refused (its fix is the Connections page, where the key is
 * saved), try again when intervals.icu is not answering.
 */
export function IntervalsSendButton({
  workout,
  full = false,
}: IntervalsSendButtonProps) {
  const t = useTranslate("workout-detail");
  const { status, start, confirm, cancel } = useIntervalsSendFlow(workout);
  const failed = status.step === "failed" ? status.state : null;
  const notice = useConnectionNotice(failed, PLATFORM);
  const widthClass = full ? "w-full" : "";

  if (status.step === "done") {
    return (
      <Button variant="secondary" disabled className={widthClass}>
        <Icon icon={ICON_MAP.check} size="sm" color="inherit" />
        {t("footer.sentToIntervals")}
      </Button>
    );
  }

  const working = status.step === "working";
  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        variant="primary"
        loading={working}
        disabled={working}
        onClick={() => void start()}
        className={widthClass}
        data-testid="send-to-intervals-button"
      >
        <Icon icon={ICON_MAP.upload} size="sm" color="inherit" />
        {working ? t("footer.sending") : t("footer.sendToIntervals")}
      </Button>
      {notice && (
        <ConnectionNotice
          notice={notice}
          href={CONNECTIONS_PATH}
          onRetry={() => void start()}
          testId="intervals-connection-notice"
        />
      )}
      {status.step === "not-written" && (
        <p role="alert" className="text-[12.5px] text-ink-strong">
          {t("footer.intervalsNotWritten")}
        </p>
      )}
      <LossNotice
        pending={
          status.step === "notice"
            ? { notice: status.notice, format: "zwo" }
            : null
        }
        destination={PLATFORM}
        onConfirm={confirm}
        onCancel={cancel}
      />
    </div>
  );
}
