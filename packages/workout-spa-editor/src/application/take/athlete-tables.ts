import type { SnapshotPort } from "../../ports/snapshot-port";
import {
  type DayRange,
  FULL_EXPORT_TABLES,
  type FullExportKind,
  type KrdCarrier,
} from "./full-export-kinds";

type Row = Record<string, unknown>;

const activeProfileId = (meta: ReadonlyArray<unknown>): unknown =>
  (meta as Array<Row>).find((row) => row.key === "activeProfileId")?.value;

/** A row with no `profileId` is the athlete's library, shared by every profile. */
const isAthletes = (row: Row, profileId: unknown) =>
  profileId === undefined ||
  row.profileId === undefined ||
  row.profileId === profileId;

/** A row with no Day is only taken when no range is chosen. */
const inRange = (row: Row, range?: DayRange) =>
  !range ||
  (typeof row.date === "string" &&
    row.date >= range.from &&
    row.date <= range.to);

/** The athlete's rows of one store table, as stored. */
export type AthleteTable = {
  table: string;
  kind: FullExportKind;
  carrier: KrdCarrier | null;
  rows: Array<Row>;
};

/**
 * The athlete's rows of every table of the chosen kinds the store holds,
 * within the chosen Days (every Day when none is given), as stored.
 */
export const readAthleteTables = async (
  port: SnapshotPort,
  kinds: ReadonlyArray<FullExportKind>,
  range?: DayRange
): Promise<Array<AthleteTable>> => {
  const all = await port.exportTables();
  const profileId = activeProfileId(all.meta ?? []);
  return kinds.flatMap((kind) =>
    Object.entries(FULL_EXPORT_TABLES[kind])
      .filter(([table]) => all[table] !== undefined)
      .map(([table, carrier]) => ({
        table,
        kind,
        carrier,
        rows: (all[table] as Array<Row>).filter(
          (row) => isAthletes(row, profileId) && inRange(row, range)
        ),
      }))
  );
};
