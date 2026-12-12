import type { SnapshotPort } from "../../ports/snapshot-port";
import { readAthleteTables } from "./athlete-tables";
import type { DayRange, FullExportKind, KrdCarrier } from "./full-export-kinds";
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
): Promise<Array<KindTable>> =>
  (await readAthleteTables(port, kinds, range)).map(
    ({ table, kind, carrier, rows }) => {
      const split = rows.map((row) => splitRow(table, row, carrier, created));
      return {
        table,
        kind,
        carrier,
        rows: split.map((s) => s.row),
        krdItems: split.flatMap((s) => (s.item ? [s.item] : [])),
      };
    }
  );
