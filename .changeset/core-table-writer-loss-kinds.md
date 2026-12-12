---
"@kaiord/core": minor
---

`TableWriter` is a new port type for formats that write many KRDs into one table, such as CSV: `(krds: ReadonlyArray<KRD>) => Promise<string>`. `LossKind` gains `samples`, `laps`, `events`, `extra_sessions`, `device` and `format_extensions`, so a loss report can name what a table row drops of a recorded activity.
