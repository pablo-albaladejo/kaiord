---
"@kaiord/gpx": minor
"@kaiord/core": minor
---

Export an Activity's track to GPX: `@kaiord/gpx` writes a recorded activity's positioned records as GPX 1.1 (`gpxWriter`, `createGpxWriter`) and reports, before writing, everything else it leaves out (`gpxLossReporter`). `LossKind` gains `activity_totals`, `laps`, `events`, `sample_values`, `unplaced_samples`, `device` and `extensions`.
