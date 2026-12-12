import type { CsvModule } from "../application/take/csv/csv-export-tables";

/** The CSV writers, loaded on demand like every other format's. */
export const loadCsv = (): Promise<CsvModule> => import("@kaiord/csv");
