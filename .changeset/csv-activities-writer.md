---
"@kaiord/csv": minor
---

New package: `@kaiord/csv` writes Activities to CSV, one row per KRD `recorded_activity` with the totals of its first session (date, start time, sport, duration, distance, ascent, speed, heart rate, cadence, power, load, intensity factor, calories). `activitiesCsvWriter` is a `TableWriter`; `activitiesCsvLossReporter` is a `LossReporter` that names what a row drops of a KRD: per-second samples, laps, events, sessions after the first, device, format extensions, a creation time or sport the row does not repeat, or the whole item when the KRD is not an Activity. Column names, units and order are a public contract (`ACTIVITIES_CSV_COLUMNS`), derived from the KRD format version in `ACTIVITIES_CSV_KRD_VERSION`. Write only.
