<!-- Parent: ../AGENTS.md -->

# @kaiord/csv - CSV Writer

## Purpose

Write-only CSV adapter for Kaiord: many KRDs of one kind become one table, one row per item with its totals. Each table states, for a given KRD, what its row cannot carry (a `LossReport` from `@kaiord/core`), so an application can show a Loss notice built from data. Today it holds the Activities table; more kinds are added as more tables.

## Key Files

| File                                            | Description                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------- |
| `src/index.ts`                                  | Public API: `activitiesCsvWriter`, `activitiesCsvLossReporter`, column contract |
| `src/adapters/table/csv-table.ts`               | The column model: `CsvTable` = kind + columns + loss rules                      |
| `src/adapters/table/write-csv-table.ts`         | Writes any table (RFC 4180, CRLF, header row)                                   |
| `src/adapters/table/report-csv-table-losses.ts` | Reports what any table drops of a KRD, from its columns and loss rules          |
| `src/adapters/activities/activities-columns.ts` | The Activities columns: names, units and order are a public contract            |

## For AI Agents

- The column contract is public and documented in `packages/docs/formats/csv.md`. Add columns at the end; never rename, reorder or change a unit without a KRD format version change and a docs update.
- `ACTIVITIES_CSV_KRD_VERSION` names the KRD format version the columns derive from; a test fails when `CURRENT_KRD_VERSION` moves, so the contract is reviewed with every version.
- Adding a kind means adding a `CsvTable`, not changing the writer or reporter.
- Depends on `@kaiord/core` only; no CSV library (escaping is ten lines of RFC 4180).
