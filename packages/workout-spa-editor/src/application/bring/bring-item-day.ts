import type { KRD } from "../../types/krd";
import { getStructuredWorkout } from "../../utils/structured-workout";
import { localIsoDate } from "../shared/date-utils";

const FALLBACK_SPORT = "cycling";

/**
 * The Day an item belongs to, in the athlete's own time zone: when an
 * Activity started, or when a planned Workout was written. A Platform
 * export carries no other date for a planned Workout.
 */
export const bringItemDay = (krd: KRD): string =>
  localIsoDate(new Date(krd.sessions?.[0]?.startTime ?? krd.metadata.created));

export const bringItemSport = (krd: KRD): string =>
  krd.sessions?.[0]?.sport ??
  getStructuredWorkout(krd)?.sport ??
  krd.metadata.sport ??
  FALLBACK_SPORT;
