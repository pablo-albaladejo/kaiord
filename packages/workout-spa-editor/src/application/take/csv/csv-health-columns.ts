import type { CsvColumn } from "@kaiord/csv";

import { DAY, fieldColumn } from "./csv-column";
import { HEART_RATE_SERIES_CSV_COLUMNS } from "./csv-heart-rate-columns";

const k = (name: string, unit: string, field: string) =>
  fieldColumn(name, unit, `krd.${field}`);

/**
 * The columns of every health table, by store table: one row per stored
 * measurement, read from its payload (`krd`). Names, units and order are a
 * contract (packages/docs/formats/csv-app.md); add columns at the end only.
 */
export const HEALTH_CSV_COLUMNS: Readonly<
  Record<string, ReadonlyArray<CsvColumn>>
> = {
  healthSleep: [
    DAY,
    k("start_time", "ISO 8601", "startTime"),
    k("end_time", "ISO 8601", "endTime"),
    k("total_duration_s", "s", "totalDurationSeconds"),
    k("score", "0-100", "score"),
    k("resting_heart_rate_bpm", "bpm", "restingHeartRate"),
  ],
  healthWeight: [
    DAY,
    k("measured_at", "ISO 8601", "measuredAt"),
    k("weight_kg", "kg", "weightKilograms"),
  ],
  healthHrv: [
    DAY,
    k("measured_at", "ISO 8601", "measuredAt"),
    k("rmssd_ms", "ms", "rMSSD"),
    k("window", "overnight or spot", "measurementWindow"),
    k("score", "0-100", "score"),
  ],
  healthDaily: [
    DAY,
    k("steps", "count", "steps"),
    k("active_kcal", "kcal", "activeCalories"),
    k("resting_kcal", "kcal", "restingCalories"),
    k("moderate_min", "min", "intensityMinutes.moderate"),
    k("vigorous_min", "min", "intensityMinutes.vigorous"),
    k("floors", "count", "floorsClimbed"),
  ],
  healthBodyComposition: [
    DAY,
    k("measured_at", "ISO 8601", "measuredAt"),
    k("body_fat_pct", "%", "bodyFatPercent"),
    k("lean_mass_kg", "kg", "leanMassKilograms"),
    k("bone_mass_kg", "kg", "boneMassKilograms"),
    k("body_water_pct", "%", "bodyWaterPercent"),
    k("bmi", "kg/m²", "bmi"),
    k("visceral_fat", "rating", "visceralFatRating"),
    k("bmr_kcal", "kcal", "basalMetabolicRateKcal"),
  ],
  healthStress: [
    DAY,
    k("start_time", "ISO 8601", "startTime"),
    k("end_time", "ISO 8601", "endTime"),
    k("average_level", "0-100", "averageLevel"),
    k("peak_level", "0-100", "peakLevel"),
  ],
  healthStrain: [
    DAY,
    k("strain_score", "0-21", "strainScore"),
    k("avg_heart_rate_bpm", "bpm", "dayAverageHeartRate"),
    k("max_heart_rate_bpm", "bpm", "dayMaxHeartRate"),
    k("energy_kj", "kJ", "energyKilojoules"),
  ],
  healthVitals: [
    DAY,
    k("measured_at", "ISO 8601", "measuredAt"),
    k("respiratory_rate_brpm", "breaths/min", "respiratoryRate"),
    k("skin_temp_c", "°C", "skinTempCelsius"),
    k("resting_heart_rate_bpm", "bpm", "restingHeartRate"),
  ],
  healthHeartRateSeries: HEART_RATE_SERIES_CSV_COLUMNS,
};
