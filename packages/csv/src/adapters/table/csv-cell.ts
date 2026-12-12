/** A value of one cell: text, a number, or nothing (an empty cell). */
export type CsvCell = string | number | undefined;

/** A leaf as a cell: text and numbers as they are, anything else as text. */
export const toCell = (value: unknown): CsvCell =>
  value === undefined || typeof value === "string" || typeof value === "number"
    ? value
    : String(value);

const NEEDS_QUOTES = /[",\r\n]/;

/** Writes one cell as RFC 4180 asks: quoted, quotes doubled, when needed. */
export const formatCell = (cell: CsvCell): string => {
  if (cell === undefined) return "";
  const text = String(cell);
  return NEEDS_QUOTES.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** Joins rows into a CSV text, every line ending in CRLF. */
export const formatRows = (rows: ReadonlyArray<ReadonlyArray<CsvCell>>) =>
  rows.map((row) => `${row.map(formatCell).join(",")}\r\n`).join("");
