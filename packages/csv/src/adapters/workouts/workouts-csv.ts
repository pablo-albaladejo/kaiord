import type { LossReporter, TableWriter } from "@kaiord/core";

import type { CsvLossRule, CsvTable } from "../table/csv-table";
import { reportCsvTableLosses } from "../table/report-csv-table-losses";
import { writeCsvTable } from "../table/write-csv-table";
import { WORKOUTS_CSV_COLUMNS } from "./workouts-columns";

export { WORKOUTS_CSV_COLUMNS } from "./workouts-columns";

/**
 * The KRD format version the Workouts columns are read from. When KRD
 * moves to a new version, review the columns and docs, then raise this.
 */
export const WORKOUTS_CSV_KRD_VERSION = "2.0";

const ONE_ROW = "one row holds the totals of a Workout";
const STEP = String.raw`^extensions\.structured_workout\.(steps\.\d+(?:\.steps\.\d+)?)\.`;
const step = (what: CsvLossRule["what"], fields: string, why: string) => ({
  what,
  pattern: new RegExp(`${STEP}(?:${fields})(?:\\.|$)`),
  reason: `${ONE_ROW}, not ${why}`,
});

const WORKOUTS_CSV_TABLE: CsvTable = {
  kind: "structured_workout",
  columns: WORKOUTS_CSV_COLUMNS,
  implied: ["extensions.structured_workout.poolLengthUnit"],
  losses: [
    {
      what: "sport",
      pattern: /^metadata\.sport$/,
      reason: `${ONE_ROW}; sport is the workout sport`,
    },
    {
      what: "sub_sport",
      pattern: /^metadata\.subSport$/,
      reason: `${ONE_ROW}; sub_sport is the workout sub-sport`,
    },
    {
      what: "device",
      pattern: /^metadata\.\w+$/,
      reason: `${ONE_ROW}, not the device that made it`,
    },
    step("step_names", "name", "the name of each step"),
    step("step_notes", "notes", "the notes of each step"),
    step(
      "step_ends",
      "duration|durationType|repeatCount",
      "how each step ends"
    ),
    step("step_targets", "target|targetType", "the target of each step"),
    step("step_intensities", "intensity", "the intensity of each step"),
    step("step_details", "[^.]+", "the other details of each step"),
    {
      what: "format_extensions",
      pattern: /^extensions\./,
      reason: `${ONE_ROW}, not data kept for one format`,
    },
  ],
};

/** Writes structured workouts as the Workouts CSV, one row each. */
export const createWorkoutsCsvWriter = (): TableWriter => async (krds) =>
  writeCsvTable(WORKOUTS_CSV_TABLE, krds);

export const workoutsCsvWriter: TableWriter = createWorkoutsCsvWriter();

/** What the Workouts CSV drops of a KRD, stated before writing it. */
export const workoutsCsvLossReporter: LossReporter = (krd) =>
  reportCsvTableLosses(WORKOUTS_CSV_TABLE, krd);
