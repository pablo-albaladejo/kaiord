---
"@kaiord/csv": minor
"@kaiord/core": minor
---

`@kaiord/csv` writes more kinds. `workoutsCsvWriter` (a `TableWriter`) writes one row per KRD `structured_workout` with its planned totals: steps, time and distance, repeats expanded (`WORKOUTS_CSV_COLUMNS`). `activitySamplesCsvWriter` (a `TextWriter`) writes the per-second samples of one recorded activity, one row per KRD record (`ACTIVITY_SAMPLES_CSV_COLUMNS`). `writeRecordsCsv` writes rows of kinds that have no KRD type yet from columns the caller declares. Each has a loss reporter (`workoutsCsvLossReporter`, `activitySamplesCsvLossReporter`, `reportRecordsCsvLosses`). `LossKind` in `@kaiord/core` gains `step_details` and `record_fields`.
