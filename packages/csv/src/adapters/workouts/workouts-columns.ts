import type { CsvColumn } from "../table/csv-table";
import { stepsOf, totalsOf } from "./workout-totals";

const workout = (field: string) => `extensions.structured_workout.${field}`;

const created = (leaves: ReadonlyMap<string, unknown>) =>
  leaves.get("metadata.created") as string | undefined;

const nonZero = (value: number) => (value === 0 ? undefined : value);

/**
 * The columns of the Workouts table, in order: one row per Workout with
 * its planned totals, repeats expanded. Names, units and order are a
 * public contract (docs: formats/csv); add columns at the end only.
 */
export const WORKOUTS_CSV_COLUMNS: ReadonlyArray<CsvColumn> = [
  {
    name: "date",
    unit: "YYYY-MM-DD (UTC)",
    sources: [],
    derive: (leaves) => created(leaves)?.slice(0, 10),
  },
  { name: "created", unit: "ISO 8601 (UTC)", sources: ["metadata.created"] },
  { name: "name", unit: "text", sources: [workout("name")] },
  {
    name: "sport",
    unit: "KRD sport",
    sources: [workout("sport"), "metadata.sport"],
  },
  {
    name: "sub_sport",
    unit: "KRD sub-sport",
    sources: [workout("subSport"), "metadata.subSport"],
  },
  { name: "pool_length_m", unit: "m", sources: [workout("poolLength")] },
  {
    name: "steps",
    unit: "count",
    sources: [],
    derive: (_, item) => totalsOf(stepsOf(item)).steps,
  },
  {
    name: "time_s",
    unit: "s, steps that end on time",
    sources: [],
    derive: (_, item) => nonZero(totalsOf(stepsOf(item)).seconds),
  },
  {
    name: "distance_m",
    unit: "m, steps that end on distance",
    sources: [],
    derive: (_, item) => nonZero(totalsOf(stepsOf(item)).meters),
  },
  { name: "notes", unit: "text", sources: [workout("notes")] },
];
