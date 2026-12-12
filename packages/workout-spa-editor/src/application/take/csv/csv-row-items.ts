import { storedActivityKrd } from "../activity-krd";
import { toKrdDocument } from "../full-export-krd";

/** A stored row, or one item of it, as the CSV writer reads it. */
export type Row = Record<string, unknown>;

/** A row that is one item as it is stored. */
export const rowAsIs = (row: Row): Array<Row> => [row];

/** A Workout or Template row, its `krd` read as the current KRD version. */
export const workoutWithKrd = (row: Row): Array<Row> => {
  const krd = toKrdDocument(row.krd, { shape: "document" }, "");
  return [{ ...row, krd }];
};

/** A coach day note row: one item per comment, with the row's Day. */
export const commentsOf = (row: Row): Array<Row> =>
  ((row.comments ?? []) as Array<Row>).map((comment) => ({
    date: row.date,
    source: row.source,
    ...comment,
  }));

/** An Activity row with the KRD it is taken as. */
export const activityWithKrd = (row: Row): Array<Row> => [
  { ...row, krd: storedActivityKrd(row) },
];
