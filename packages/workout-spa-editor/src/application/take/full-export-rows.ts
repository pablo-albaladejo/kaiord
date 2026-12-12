import type { SnapshotPort } from "../../ports/snapshot-port";
import {
  type DayRange,
  FULL_EXPORT_TABLES,
  type FullExportKind,
  type KrdCarrier,
} from "./full-export-kinds";
import { toKrdDocument } from "./full-export-krd";
import type { TakeItem } from "./take";

type Row = Record<string, unknown>;

export type KindTable = {
  table: string;
  kind: FullExportKind;
  carrier: KrdCarrier | null;
  /** The table's rows, `krd` swapped for `krdFile` where a KRD file holds it. */
  rows: Array<Row>;
  krdItems: Array<TakeItem>;
};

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

const fileSafe = (id: unknown) => String(id).replace(/[^\w.-]/g, "_");

const splitRow = (
  table: string,
  row: Row,
  carrier: KrdCarrier | null,
  created: string
): { row: Row; item?: TakeItem } => {
  const krd = carrier ? toKrdDocument(row.krd, carrier, created) : undefined;
  if (!krd) return { row };
  const rest = Object.fromEntries(
    Object.entries(row).filter(([key]) => key !== "krd")
  );
  const fileName = `krd/${table}/${fileSafe(row.id)}.krd`;
  return { row: { ...rest, krdFile: fileName }, item: { krd, fileName } };
};

/** The athlete's rows of every table of the chosen kinds the store holds. */
export const readKindTables = async (
  port: SnapshotPort,
  kinds: ReadonlyArray<FullExportKind>,
  range: DayRange | undefined,
  created: string
): Promise<Array<KindTable>> => {
  const all = await port.exportTables();
  const profileId = activeProfileId(all.meta ?? []);
  return kinds.flatMap((kind) =>
    Object.entries(FULL_EXPORT_TABLES[kind])
      .filter(([table]) => all[table] !== undefined)
      .map(([table, carrier]) => {
        const split = (all[table] as Array<Row>)
          .filter((row) => isAthletes(row, profileId) && inRange(row, range))
          .map((row) => splitRow(table, row, carrier, created));
        return {
          table,
          kind,
          carrier,
          rows: split.map((s) => s.row),
          krdItems: split.flatMap((s) => (s.item ? [s.item] : [])),
        };
      })
  );
};
