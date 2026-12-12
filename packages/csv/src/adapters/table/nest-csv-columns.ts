import type { CsvColumn } from "./csv-table";

const under = (field: string, leaves: ReadonlyMap<string, unknown>) => {
  const prefix = `${field}.`;
  return new Map(
    [...leaves]
      .filter(([path]) => path.startsWith(prefix))
      .map(([path, value]) => [path.slice(prefix.length), value])
  );
};

/**
 * The same columns, read from a value kept under one field of a row (a
 * KRD stored in a row's `krd`, say), so a row can add its own columns
 * beside a table's contract.
 */
export const nestCsvColumns = (
  field: string,
  columns: ReadonlyArray<CsvColumn>
): Array<CsvColumn> =>
  columns.map(({ derive, ...column }) => ({
    ...column,
    sources: column.sources.map((source) => `${field}.${source}`),
    ...(derive && {
      derive: (leaves, item) =>
        derive(
          under(field, leaves),
          (item as Record<string, unknown>)?.[field]
        ),
    }),
  }));
