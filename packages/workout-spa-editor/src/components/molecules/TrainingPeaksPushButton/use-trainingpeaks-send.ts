import { useCallback, useState } from "react";

import {
  type TrainingPeaksPushOptions,
  useTrainingPeaksPush,
} from "../../../hooks/use-trainingpeaks-push";
import type { WorkoutRecord } from "../../../types/calendar-record";
import { useLossNoticeHold } from "../LossNotice/use-loss-notice-hold";
import type { TrainingPeaksPushFailure } from "./TrainingPeaksPushFeedback";

type PushStatus = "idle" | "pushing" | "done";

/**
 * The TrainingPeaks send control's state. `send` holds the first send
 * behind its Loss notice; `handlePush` is the retry a block offers (a copy,
 * or send anyway), which the athlete already confirmed.
 */
export const useTrainingPeaksSend = (
  workout: WorkoutRecord | undefined,
  onSent?: () => void
) => {
  const { push, reportLosses } = useTrainingPeaksPush(workout);
  const { hold, lossNotice } = useLossNoticeHold("trainingpeaks");
  const [status, setStatus] = useState<PushStatus>("idle");
  const [failure, setFailure] = useState<TrainingPeaksPushFailure | null>(null);

  const handlePush = useCallback(
    async (options?: TrainingPeaksPushOptions) => {
      setStatus("pushing");
      setFailure(null);
      const outcome = await push(options);
      if (outcome.ok) {
        setStatus("done");
        onSent?.();
        return;
      }
      setStatus("idle");
      setFailure(outcome);
    },
    [push, onSent]
  );

  const send = () => hold(reportLosses(), () => handlePush());

  return { status, failure, handlePush, send, lossNotice };
};
