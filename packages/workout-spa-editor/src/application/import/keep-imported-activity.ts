import { deriveExternalId } from "@kaiord/core";

import type { PersistencePort } from "../../ports/persistence-port";
import {
  type ActivityRecord,
  buildActivityRecord,
} from "../../types/activity-record";
import type { KRD } from "../../types/krd";
import { stampProvenance } from "./stamp-provenance";

/** Files the athlete brings themselves share one provenance. */
const FILE_IMPORT_SOURCE = "fit-import";

export type KeepImportedActivityInput = {
  krd: KRD;
  date: string;
  profileId: string;
  sport: string;
};

export type KeepImportedActivityResult = {
  activity: ActivityRecord;
  created: boolean;
};

/**
 * Keeps a recorded Activity read from a file. Its external id is a hash of
 * its content, so the same file kept twice (one at a time or inside a
 * Platform export) writes one row.
 */
export const keepImportedActivity = async (
  persistence: PersistencePort,
  input: KeepImportedActivityInput
): Promise<KeepImportedActivityResult> => {
  const externalId = deriveExternalId({
    payload: input.krd as unknown as Record<string, unknown>,
    measuredAt: input.krd.metadata.created,
  });
  const provenance = stampProvenance(FILE_IMPORT_SOURCE, externalId);
  const activity = buildActivityRecord({
    profileId: input.profileId,
    date: input.date,
    sport: input.sport,
    sourceBridgeId: provenance.sourceBridgeId,
    externalId: provenance.externalId,
    linkedWorkoutId: null,
    krd: input.krd,
  });
  const { created } = await persistence.activities.upsertByExternalId(activity);
  return { activity, created };
};
