import type { KRD, LossReport } from "@kaiord/core";

import type { WorkoutRecord } from "../../types/calendar-record";
import { take, type TakeTarget } from "../take/take";
import type { PostIntervalsWorkout } from "./intervals-send.port";

type IntervalsSendDeps = {
  /** The athlete's decrypted intervals.icu key, or null with no Connection. */
  readKey: (profileId: string) => Promise<string | null>;
  /** The ZWO Take target: its writer and its loss reporter. */
  target: TakeTarget;
  post: PostIntervalsWorkout;
  /** The name a workout with none is sent under, in the athlete's language. */
  unnamed: string;
};

/** A failed send names the Connection's state, so the App shows one of the
    four Connection notice fixes: sign in (no key, or the key refused) or
    try again (intervals.icu not answering). */
export type IntervalsSendOutcome =
  | { ok: true; sent: number }
  | { ok: false; state: "signed-out" | "not-answering"; sent: number };

const STATE_FOR = {
  refused: "signed-out",
  "not-answering": "not-answering",
} as const;

export type PreparedIntervalsSend = {
  lossNotice: LossReport;
  send: () => Promise<IntervalsSendOutcome>;
};

const nameOf = (krd: KRD, unnamed: string): string =>
  (krd.extensions?.structured_workout as { name?: string } | undefined)?.name ||
  unnamed;

/**
 * Takes the workouts to ZWO, the file intervals.icu builds workouts from,
 * and returns the Loss notice of that exact Take before anything leaves the
 * device. The caller shows the notice when it has items and calls `send`
 * only once the athlete confirms.
 */
export const prepareIntervalsSend = async (
  deps: IntervalsSendDeps,
  profileId: string,
  workouts: ReadonlyArray<WorkoutRecord>
): Promise<PreparedIntervalsSend> => {
  const items = workouts.flatMap((w) => (w.krd ? [{ w, krd: w.krd }] : []));
  const selection = items.map(({ krd }) => ({
    krd,
    fileName: `${nameOf(krd, deps.unnamed)}.zwo`,
  }));
  const { files, lossNotice } = await take(selection, deps.target);
  const send = async (): Promise<IntervalsSendOutcome> => {
    const key = await deps.readKey(profileId);
    if (!key) return { ok: false, state: "signed-out", sent: 0 };
    let sent = 0;
    for (const [i, { w, krd }] of items.entries()) {
      const file = files[i];
      if (!file) break;
      const answer = await deps.post(key, {
        date: w.date,
        name: nameOf(krd, deps.unnamed),
        sport: w.sport,
        fileName: file.name,
        zwo: new TextDecoder().decode(file.bytes),
      });
      if (answer !== "sent")
        return { ok: false, state: STATE_FOR[answer], sent };
      sent += 1;
    }
    return { ok: true, sent };
  };
  return { lossNotice, send };
};
