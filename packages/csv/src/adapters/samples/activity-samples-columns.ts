import type { CsvColumn } from "../table/csv-table";

const column = (name: string, unit: string, field: string): CsvColumn => ({
  name,
  unit,
  sources: [field],
});

/**
 * The columns of an Activity's samples table, in order: one row per KRD
 * record (typically one per second). Names, units and order are a public
 * contract (docs: formats/csv); add columns at the end only.
 */
export const ACTIVITY_SAMPLES_CSV_COLUMNS: ReadonlyArray<CsvColumn> = [
  column("timestamp", "ISO 8601 (UTC)", "timestamp"),
  column("elapsed_s", "s since the first sample", "elapsedSeconds"),
  column("lat", "degrees (WGS 84)", "position.lat"),
  column("lon", "degrees (WGS 84)", "position.lon"),
  column("altitude_m", "m", "altitude"),
  column("distance_m", "m", "distance"),
  column("speed_mps", "m/s", "speed"),
  column("heart_rate_bpm", "bpm", "heartRate"),
  column("cadence_rpm", "rpm", "cadence"),
  column("power_w", "W", "power"),
  column("temperature_c", "°C", "temperature"),
  column("vertical_oscillation_mm", "mm", "verticalOscillation"),
  column("stance_time_ms", "ms", "stanceTime"),
  column("step_length_mm", "mm", "stepLength"),
];
