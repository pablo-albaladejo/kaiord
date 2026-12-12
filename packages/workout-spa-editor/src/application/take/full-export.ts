import { CURRENT_KRD_VERSION, type KRD } from "@kaiord/core";

import type { SnapshotPort } from "../../ports/snapshot-port";
import {
  type DayRange,
  FULL_EXPORT_KINDS,
  type FullExportKind,
} from "./full-export-kinds";
import { readKindTables } from "./full-export-rows";
import { take, type TakeItem, type TakeResult, type TakeTarget } from "./take";

export type FullExportInput = {
  port: SnapshotPort;
  /** Defaults to every kind. */
  kinds?: ReadonlyArray<FullExportKind>;
  /** Inclusive local dates (YYYY-MM-DD); defaults to the whole range. */
  range?: DayRange;
  now?: () => Date;
};

/** Identifies the Full export layout; bumped only when that layout changes. */
const FULL_EXPORT_LAYOUT = "kaiord-full-export";
const FULL_EXPORT_LAYOUT_VERSION = 1;

const encode = (value: unknown) =>
  new TextEncoder().encode(JSON.stringify(value, null, 2));

/** KRD carries everything Kaiord holds: its Loss notice is always empty. */
const KRD_TARGET: TakeTarget = {
  write: async (krd: KRD) => encode(krd),
  reportLosses: () => ({ items: [] }),
};

/**
 * Full export: the Take use case with every kind (or the chosen ones) and
 * the whole range (or the chosen Days), targeting KRD. Rows with a KRD type
 * go out as KRD files stamped with the current format version; each table
 * also gets a records file holding its rows, with a pointer to the KRD file
 * in place of the `krd` field, so re-reading the Full export yields the store.
 * Layout: `docs/full-export.md`.
 */
export const fullExport = async ({
  port,
  kinds = FULL_EXPORT_KINDS,
  range,
  now = () => new Date(),
}: FullExportInput): Promise<TakeResult> => {
  const exportedAt = now().toISOString();
  const stamp = {
    fullExport: FULL_EXPORT_LAYOUT,
    fullExportVersion: FULL_EXPORT_LAYOUT_VERSION,
    krdVersion: CURRENT_KRD_VERSION,
  };
  const tables = await port.transaction("r", () =>
    readKindTables(port, kinds, range, exportedAt)
  );
  const krdItems: Array<TakeItem> = tables.flatMap((t) => t.krdItems);
  const { files, lossNotice } = await take(krdItems, KRD_TARGET);
  const records = tables.map(({ table, kind, carrier, rows }) => ({
    name: `records/${table}.json`,
    bytes: encode({
      ...stamp,
      table,
      kind,
      ...(carrier?.shape === "health"
        ? { krdHealthKey: carrier.healthKey }
        : {}),
      rows,
    }),
  }));
  const manifest = {
    ...stamp,
    exportedAt,
    kinds: FULL_EXPORT_KINDS.filter((k) => kinds.includes(k)),
    range: range ?? null,
    tables: Object.fromEntries(tables.map((t) => [t.table, t.rows.length])),
    notYetKrd: tables.filter((t) => !t.carrier).map((t) => t.table),
  };
  return {
    files: [
      { name: "manifest.json", bytes: encode(manifest) },
      ...records,
      ...files,
    ],
    lossNotice,
  };
};
