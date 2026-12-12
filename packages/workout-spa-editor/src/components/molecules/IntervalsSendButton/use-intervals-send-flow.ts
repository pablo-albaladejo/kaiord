import { useCallback, useState } from "react";

import type { PreparedIntervalsSend } from "../../../application/intervals/send-to-intervals-icu";
import { useIntervalsSend } from "../../../hooks/use-intervals-send";
import type { WorkoutRecord } from "../../../types/calendar-record";
import { useLossNoticeHold } from "../LossNotice/use-loss-notice-hold";

type IntervalsSendStatus =
  | { step: "idle" }
  | { step: "working" }
  | { step: "done" }
  | { step: "failed"; state: "signed-out" | "not-answering" }
  | { step: "not-written" };

/**
 * The send's steps on the athlete's side: prepare the Take, hold it on the
 * shared Loss notice when it drops anything, send on confirm, and land on
 * done or on the Connection state a failed send names.
 */
export const useIntervalsSendFlow = (workout: WorkoutRecord | undefined) => {
  const prepare = useIntervalsSend();
  const { hold, lossNotice } = useLossNoticeHold("intervals");
  const [status, setStatus] = useState<IntervalsSendStatus>({ step: "idle" });

  const send = useCallback(async (prepared: PreparedIntervalsSend) => {
    setStatus({ step: "working" });
    const outcome = await prepared.send();
    setStatus(
      outcome.ok ? { step: "done" } : { step: "failed", state: outcome.state }
    );
  }, []);

  const start = useCallback(async () => {
    if (!workout) return;
    setStatus({ step: "working" });
    const prepared = await prepare(workout).catch(() => null);
    if (!prepared) return setStatus({ step: "not-written" });
    if (prepared.lossNotice.items.length > 0) setStatus({ step: "idle" });
    await hold(prepared.lossNotice, () => send(prepared));
  }, [workout, prepare, hold, send]);

  return { status, start, lossNotice };
};
