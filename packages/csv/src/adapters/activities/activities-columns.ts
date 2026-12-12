import type { CsvColumn } from "../table/csv-table";

const session = (field: string) => `sessions.0.${field}`;

const column = (name: string, unit: string, field: string): CsvColumn => ({
  name,
  unit,
  sources: [session(field)],
});

const startTime = (leaves: ReadonlyMap<string, unknown>) =>
  (leaves.get(session("startTime")) ?? leaves.get("metadata.created")) as
    string | undefined;

/**
 * The columns of the Activities table, in order: one row per Activity
 * with the totals of its first session. Names, units and order are a
 * public contract (docs: formats/csv); add columns at the end only.
 */
export const ACTIVITIES_CSV_COLUMNS: ReadonlyArray<CsvColumn> = [
  {
    name: "date",
    unit: "YYYY-MM-DD (UTC)",
    sources: [],
    derive: (leaves) => startTime(leaves)?.slice(0, 10),
  },
  {
    name: "start_time",
    unit: "ISO 8601 (UTC)",
    sources: [session("startTime"), "metadata.created"],
  },
  {
    name: "sport",
    unit: "KRD sport",
    sources: [session("sport"), "metadata.sport"],
  },
  {
    name: "sub_sport",
    unit: "KRD sub-sport",
    sources: [session("subSport"), "metadata.subSport"],
  },
  column("duration_s", "s", "totalElapsedTime"),
  column("timer_time_s", "s", "totalTimerTime"),
  column("distance_m", "m", "totalDistance"),
  column("ascent_m", "m", "totalAscent"),
  column("descent_m", "m", "totalDescent"),
  column("avg_speed_mps", "m/s", "avgSpeed"),
  column("max_speed_mps", "m/s", "maxSpeed"),
  column("avg_heart_rate_bpm", "bpm", "avgHeartRate"),
  column("max_heart_rate_bpm", "bpm", "maxHeartRate"),
  column("avg_cadence_rpm", "rpm", "avgCadence"),
  column("max_cadence_rpm", "rpm", "maxCadence"),
  column("avg_power_w", "W", "avgPower"),
  column("max_power_w", "W", "maxPower"),
  column("normalized_power_w", "W", "normalizedPower"),
  column("load_tss", "TSS", "trainingStressScore"),
  column("intensity_factor", "ratio", "intensityFactor"),
  column("calories_kcal", "kcal", "totalCalories"),
];
