<!-- Parent: ../AGENTS.md -->

# @kaiord/csv - CSV Writer

## Purpose

Write-only CSV adapter for Kaiord: many KRDs of one kind become one table, one row per item with its totals. Each table states, for a given KRD, what its row cannot carry (a `LossReport` from `@kaiord/core`), so an application can show a Loss notice built from data. It holds the Activities and Workouts tables, an Activity's per-second samples table, and a records writer for kinds with no KRD type yet, whose columns the application declares.

## Key Files

| File                                               | Description                                                                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `src/index.ts`                                     | Public API: writers, loss reporters and columns of every table; records writer; `nestCsvColumns`; column types |
| `src/adapters/table/csv-table.ts`                  | The column model: `CsvTable` = kind + columns + loss rules (+ rows per KRD)                                    |
| `src/adapters/table/write-csv-table.ts`            | Writes any table (RFC 4180, CRLF, header row)                                                                  |
| `src/adapters/table/report-csv-table-losses.ts`    | Reports what any table drops of a KRD, from its columns and loss rules                                         |
| `src/adapters/activities/activities-columns.ts`    | The Activities columns: names, units and order are a public contract                                           |
| `src/adapters/workouts/workouts-columns.ts`        | The Workouts columns, with planned totals (repeats expanded)                                                   |
| `src/adapters/samples/activity-samples-columns.ts` | The samples columns: one row per KRD record of one Activity                                                    |
| `src/adapters/records/records-csv.ts`              | Rows of kinds with no KRD type, from columns the caller declares                                               |

## For AI Agents

- The column contract is public and documented in `packages/docs/formats/csv.md`. Add columns at the end; never rename, reorder or change a unit without a KRD format version change and a docs update.
- `ACTIVITIES_CSV_KRD_VERSION` and `WORKOUTS_CSV_KRD_VERSION` name the KRD format version the columns derive from; a test fails when `CURRENT_KRD_VERSION` moves, so the contract is reviewed with every version.
- Adding a kind means adding a `CsvTable`, not changing the writer or reporter. A table whose KRD makes many rows (an Activity's samples) says so with `rows`. The one exception is the records writer: kinds with no KRD type have no `CsvTable.kind`, so the application passes their columns to `writeRecordsCsv` / `reportRecordsCsvLosses` directly.
- Depends on `@kaiord/core` only; no CSV library (escaping is ten lines of RFC 4180).
