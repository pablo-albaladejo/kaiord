import type { CsvColumn } from "@kaiord/csv";

import { col, DAY } from "./csv-column";

const COACHING_ACTIVITY: ReadonlyArray<CsvColumn> = [
  DAY,
  col("sport", "Platform sport", "sport"),
  col("title", "text", "title"),
  col("status", "pending, completed or skipped", "status"),
  col("duration", "text, as the Platform writes it", "duration"),
  col("workload", "Platform workload", "workload"),
  col("intensity", "1-5", "intensity"),
  col("completion_percent", "%", "completionPercent"),
  col("description", "text", "description"),
  col("source", "Platform", "source"),
];

/**
 * The columns of the App's kinds that have no KRD type yet, by store
 * table: one row per stored item. Names, units and order are a contract
 * (docs/csv-export.md); add columns at the end only.
 */
export const RECORDS_CSV_COLUMNS: Readonly<
  Record<string, ReadonlyArray<CsvColumn>>
> = {
  coachingActivities: COACHING_ACTIVITY,
  plannedSessions: COACHING_ACTIVITY,
  athleteNotes: [
    col("coaching_activity", "Kaiord id", "id"),
    col("updated_at", "ISO 8601 (UTC)", "updatedAt"),
    col("text", "text", "text"),
  ],
  coachingDayNotes: [
    DAY,
    col("source", "Platform", "source"),
    col("author", "text", "author"),
    col("is_own", "true or false", "isOwn"),
    col("timestamp", "text, as the Platform writes it", "timestamp"),
    col("text", "text", "text"),
  ],
  intakeEntries: [
    DAY,
    col("logged_at", "ISO 8601 (UTC)", "loggedAt"),
    col("meal_slot", "meal slot", "mealSlot"),
    col("label", "text", "label"),
    col("kcal", "kcal", "kcal"),
    col("protein_g", "g", "proteinG"),
    col("carb_g", "g", "carbG"),
    col("fat_g", "g", "fatG"),
  ],
  intakePresets: [
    col("label", "text", "label"),
    col("default_meal_slot", "meal slot", "defaultMealSlot"),
    col("kcal", "kcal", "kcal"),
    col("protein_g", "g", "proteinG"),
    col("carb_g", "g", "carbG"),
    col("fat_g", "g", "fatG"),
  ],
  energyTargets: [
    col("goal_type", "goal type", "goalType"),
    col("start_weight_kg", "kg", "startWeightKg"),
    col("target_weight_kg", "kg", "targetWeightKg"),
    col("target_date", "YYYY-MM-DD", "targetDate"),
    col("override_cap", "true or false", "overrideCap"),
  ],
  labReports: [
    DAY,
    col("lab_name", "text", "labName"),
    col("fasting", "true or false", "fasting"),
    col("draw_time", "text", "drawTime"),
    col("notes", "text", "notes"),
  ],
  labValues: [
    DAY,
    col("parameter", "Kaiord parameter key", "parameterKey"),
    col("value", "as reported", "valueRaw"),
    col("unit", "as reported", "unitRaw"),
    col("value_canonical", "canonical unit", "valueCanonical"),
    col("unit_canonical", "unit", "unitCanonical"),
    col("ref_low", "as reported", "refLow"),
    col("ref_high", "as reported", "refHigh"),
    col("ref_text", "text", "refText"),
    col("flag", "lab flag", "flag"),
  ],
};
