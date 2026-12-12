import type { LossReport } from "@kaiord/core";
import { useCallback, useState } from "react";

import type { LossNoticeProps } from "./LossNotice";
import type { SendPlatform } from "./send-platform";

type HeldSend = {
  notice: LossReport;
  platform: SendPlatform;
  send: () => unknown;
};

/**
 * Holds a Send to a Platform behind its Loss notice: `hold(notice, send)`
 * sends straight away when nothing is lost, returning what `send` returns,
 * and otherwise only once the athlete confirms; a confirmed send that fails
 * says so through its own feedback. Spread `lossNotice` onto `<LossNotice />`.
 */
export const useLossNoticeHold = (platform: SendPlatform) => {
  const [held, setHeld] = useState<HeldSend | null>(null);

  const hold = useCallback(
    <T>(notice: LossReport, send: () => T): T | undefined => {
      if (notice.items.length === 0) return send();
      setHeld({ notice, platform, send });
      return undefined;
    },
    [platform]
  );

  const lossNotice: LossNoticeProps = {
    pending: held,
    onConfirm: () => {
      setHeld(null);
      void Promise.resolve(held?.send()).catch(() => undefined);
    },
    onCancel: () => setHeld(null),
  };

  return { hold, lossNotice };
};
