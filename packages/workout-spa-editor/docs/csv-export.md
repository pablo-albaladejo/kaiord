# Export to CSV layout

Export to CSV (Settings, Data) is one ZIP with one CSV file per store table,
`<table>.csv`, for every kind with equal weight: what the athlete planned,
what they did, their notes and their health. Code:
`src/application/take/csv/`. The tables are the Full export's
(`docs/full-export.md`); a table with no items still gets its header.

Every file has the shape `@kaiord/csv` writes (UTF-8, comma separated, CRLF,
header first, RFC 4180 quoting; an empty cell means no value). One row per
stored item, except `coachingDayNotes`: one row per comment of a Day's thread.

- `workouts`, `templates` and `activities` use the Workouts and Activities
  columns of `@kaiord/csv` (contract: `packages/docs/formats/csv.md`), read
  from the row's KRD (`krd.`). `workouts` adds the planned Day first. An
  Activity with no recorded KRD is written from its summary.
- Health tables read the stored measurement (`krd.`), whether or not it has a
  KRD type.
- Every other table has no KRD type yet: its columns are Kaiord's.

The per-second samples of one Activity are a separate Export, from the
Activity's dialog: `<sport>_<date>-samples.csv`, the samples columns of
`@kaiord/csv`.

## Loss notice

The notice adds up what every file drops: for a KRD, its `@kaiord/csv` loss
report (samples, laps, step details…); for every other row, each field no
column names (`record_fields`), ids and bookkeeping fields included.

## Columns

Every table's columns (names, units, order and source fields) are
documented on the docs site, `packages/docs/formats/csv-app.md`
(kaiord.com/docs/formats/csv-app). That page is the contract;
`csv-export-doc.test.ts` keeps it in step with `csv-export-tables.ts`. Add
columns at the end only.
