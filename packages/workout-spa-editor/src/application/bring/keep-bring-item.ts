import { deriveExternalId } from "@kaiord/core";

import type { PersistencePort } from "../../ports/persistence-port";
import { createStructuredWorkoutRecord } from "../../types/calendar-record";
import { namespaceSourceId } from "../../types/coaching-activity-record";
import type { KRD } from "../../types/krd";
import { importHealthFitFile } from "../health/import-health-fit-file.use-case";
import { keepImportedActivity } from "../import/keep-imported-activity";
import { bringItemDay, bringItemSport } from "./bring-item-day";
import type { BringKind } from "./platform-export-types";

export type KeepItemDeps = { persistence: PersistencePort; profileId: string };

/** Keeps one item on the device; `created` is false when it was there. */
export type KeepItem = (
  deps: KeepItemDeps,
  krd: KRD
) => Promise<{ created: boolean }>;

const contentId = (krd: KRD) =>
  deriveExternalId({
    payload: krd as unknown as Record<string, unknown>,
    measuredAt: krd.metadata.created,
  });

// The athlete's own Workouts carry source "kaiord", as a single imported
// file does. A planned Workout is keyed by a hash of its content, per
// athlete, so the same file kept twice is one Workout.
const WORKOUT_SOURCE = "kaiord";

const keepWorkout: KeepItem = async ({ persistence, profileId }, krd) => {
  const sourceId = namespaceSourceId(profileId, contentId(krd));
  const existing = await persistence.workouts.getBySourceId(
    WORKOUT_SOURCE,
    sourceId
  );
  if (existing) return { created: false };
  const workout = createStructuredWorkoutRecord({
    profileId,
    date: bringItemDay(krd),
    sport: bringItemSport(krd),
    source: WORKOUT_SOURCE,
    krd,
    tags: [],
    raw: null,
  });
  await persistence.workouts.put({ ...workout, sourceId });
  return { created: true };
};

const keepActivity: KeepItem = async ({ persistence, profileId }, krd) =>
  keepImportedActivity(persistence, {
    krd,
    profileId,
    date: bringItemDay(krd),
    sport: bringItemSport(krd),
  });

const keepHealth: KeepItem = (deps, krd) => importHealthFitFile(deps, krd);

/** Where each kind is kept, and how a second copy is recognised. */
export const KEEP_BY_KIND: Record<BringKind, KeepItem> = {
  workout: keepWorkout,
  activity: keepActivity,
  health: keepHealth,
};
