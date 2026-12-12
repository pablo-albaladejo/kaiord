import type { FileType } from "@kaiord/core";

/** The four kinds of ADR 0006, each taken out with equal weight. */
export const FULL_EXPORT_KINDS = [
  "planned",
  "done",
  "notes",
  "health",
] as const;

export type FullExportKind = (typeof FULL_EXPORT_KINDS)[number];

/** Inclusive local dates (YYYY-MM-DD) of the Days a partial export keeps. */
export type DayRange = { from: string; to: string };

/**
 * How a store table's `krd` field becomes a KRD file: the whole field is
 * the document (`document`), or it is a health payload that a document
 * wraps under `extensions.health.<healthKey>`.
 */
export type KrdCarrier =
  | { shape: "document" }
  | { shape: "health"; type: FileType; healthKey: string };

const DOCUMENT: KrdCarrier = { shape: "document" };
const health = (type: FileType, healthKey: string): KrdCarrier => ({
  shape: "health",
  type,
  healthKey,
});

/**
 * Every store table that holds the athlete's data, by kind. A table with a
 * carrier has a KRD type and its rows go out as KRD files; a table without
 * one has no KRD type yet and its rows go out whole in its records file.
 */
export const FULL_EXPORT_TABLES: Readonly<
  Record<FullExportKind, Readonly<Record<string, KrdCarrier | null>>>
> = {
  planned: {
    workouts: DOCUMENT,
    templates: DOCUMENT,
    coachingActivities: null,
    plannedSessions: null,
  },
  done: { activities: DOCUMENT },
  notes: { athleteNotes: null, coachingDayNotes: null },
  health: {
    healthSleep: health("sleep_record", "sleep"),
    healthWeight: health("weight_measurement", "weight"),
    healthHrv: health("hrv_summary", "hrv"),
    healthDaily: health("daily_wellness", "daily"),
    healthBodyComposition: health("body_composition", "bodyComposition"),
    healthStress: health("stress_episode", "stress"),
    healthStrain: null,
    healthVitals: null,
    healthHeartRateSeries: null,
    intakeEntries: null,
    intakePresets: null,
    energyTargets: null,
    labReports: null,
    labValues: null,
  },
};
