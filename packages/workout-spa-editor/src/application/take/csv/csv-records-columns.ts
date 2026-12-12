import type { CsvColumn } from "@kaiord/csv";

import { DAY, fieldColumn } from "./csv-column";

const COACHING_ACTIVITY: ReadonlyArray<CsvColumn> = [
  DAY,
  fieldColumn("sport", "Platform sport", "sport"),
  fieldColumn("title", "text", "title"),
  fieldColumn("status", "pending, completed or skipped", "status"),
  fieldColumn("duration", "text, as the Platform writes it", "duration"),
  fieldColumn("workload", "Platform workload", "workload"),
  fieldColumn("intensity", "1-5", "intensity"),
  fieldColumn("completion_percent", "%", "completionPercent"),
  fieldColumn("description", "text", "description"),
  fieldColumn("source", "Platform", "source"),
];

/**
 * The columns of the App's kinds that have no KRD type yet, by store
 * table: one row per stored item. Names, units and order are a contract
 * (packages/docs/formats/csv-app.md); add columns at the end only.
 */
export const RECORDS_CSV_COLUMNS: Readonly<
  Record<string, ReadonlyArray<CsvColumn>>
> = {
  coachingActivities: COACHING_ACTIVITY,
  plannedSessions: COACHING_ACTIVITY,
  athleteNotes: [
    fieldColumn("coaching_activity", "Kaiord id", "id"),
    fieldColumn("updated_at", "ISO 8601 (UTC)", "updatedAt"),
    fieldColumn("text", "text", "text"),
  ],
  coachingDayNotes: [
    DAY,
    fieldColumn("source", "Platform", "source"),
    fieldColumn("author", "text", "author"),
    fieldColumn("is_own", "true or false", "isOwn"),
    fieldColumn("timestamp", "text, as the Platform writes it", "timestamp"),
    fieldColumn("text", "text", "text"),
  ],
  intakeEntries: [
    DAY,
    fieldColumn("logged_at", "ISO 8601 (UTC)", "loggedAt"),
    fieldColumn("meal_slot", "meal slot", "mealSlot"),
    fieldColumn("label", "text", "label"),
    fieldColumn("kcal", "kcal", "kcal"),
    fieldColumn("protein_g", "g", "proteinG"),
    fieldColumn("carb_g", "g", "carbG"),
    fieldColumn("fat_g", "g", "fatG"),
  ],
  intakePresets: [
    fieldColumn("label", "text", "label"),
    fieldColumn("default_meal_slot", "meal slot", "defaultMealSlot"),
    fieldColumn("kcal", "kcal", "kcal"),
    fieldColumn("protein_g", "g", "proteinG"),
    fieldColumn("carb_g", "g", "carbG"),
    fieldColumn("fat_g", "g", "fatG"),
  ],
  energyTargets: [
    fieldColumn("goal_type", "goal type", "goalType"),
    fieldColumn("start_weight_kg", "kg", "startWeightKg"),
    fieldColumn("target_weight_kg", "kg", "targetWeightKg"),
    fieldColumn("target_date", "YYYY-MM-DD", "targetDate"),
    fieldColumn("override_cap", "true or false", "overrideCap"),
  ],
  labReports: [
    DAY,
    fieldColumn("lab_name", "text", "labName"),
    fieldColumn("fasting", "true or false", "fasting"),
    fieldColumn("draw_time", "text", "drawTime"),
    fieldColumn("notes", "text", "notes"),
  ],
  labValues: [
    DAY,
    fieldColumn("parameter", "Kaiord parameter key", "parameterKey"),
    fieldColumn("value", "as reported", "valueRaw"),
    fieldColumn("unit", "as reported", "unitRaw"),
    fieldColumn("value_canonical", "canonical unit", "valueCanonical"),
    fieldColumn("unit_canonical", "unit", "unitCanonical"),
    fieldColumn("ref_low", "as reported", "refLow"),
    fieldColumn("ref_high", "as reported", "refHigh"),
    fieldColumn("ref_text", "text", "refText"),
    fieldColumn("flag", "lab flag", "flag"),
  ],
};
