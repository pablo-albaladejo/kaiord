/**
 * Wires the intervals.icu send: the athlete's key, read from the device's
 * Connection record and decrypted with the device-bound passphrase; the ZWO
 * Take target resolved against the workout owner's profile; and the
 * official API adapter. `prepare` returns the Loss notice and the send.
 */
import { useCallback } from "react";

import { postIntervalsIcuWorkout } from "../adapters/connections/intervals-icu-send";
import { createDexieConnectionRepository } from "../adapters/dexie/dexie-connection-repository";
import { db } from "../adapters/dexie/dexie-database";
import {
  type PreparedIntervalsSend,
  prepareIntervalsSend,
} from "../application/intervals/send-to-intervals-icu";
import { useActiveLocale } from "../i18n/LocaleProvider";
import { getTranslate } from "../i18n/use-translate";
import { getDeviceId } from "../lib/cloud-sync/device-id";
import { createConnectionCredentials } from "../lib/connections/connection-credentials";
import type { WorkoutRecord } from "../types/calendar-record";
import { takeTargetFor } from "../utils/take-targets";
import { resolveExportProfile } from "./resolve-export-profile";

export const INTERVALS_PROVIDER_ID = "intervals";

const connections = createDexieConnectionRepository(db);
const credentials = createConnectionCredentials(getDeviceId);

const readKey = async (profileId: string): Promise<string | null> => {
  const record = await connections.get(profileId, INTERVALS_PROVIDER_ID);
  if (record?.status !== "connected" || !record.credentialRef) return null;
  return credentials.decrypt(record.credentialRef).catch(() => null);
};

export const useIntervalsSend = () => {
  const locale = useActiveLocale();
  return useCallback(
    async (workout: WorkoutRecord): Promise<PreparedIntervalsSend> => {
      const profile = await resolveExportProfile(workout.profileId);
      return prepareIntervalsSend(
        {
          readKey,
          target: await takeTargetFor("zwo", profile),
          post: postIntervalsIcuWorkout,
          unnamed: getTranslate(
            "workout-detail",
            locale
          )("footer.intervalsUnnamed"),
        },
        workout.profileId,
        [workout]
      );
    },
    [locale]
  );
};
