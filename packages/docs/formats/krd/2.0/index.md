---
title: "KRD 2.0"
description: "KRD format version 2.0, the current version of the KRD standard: workouts, activities and courses plus six health record types. Frozen JSON Schema and fixtures."
---

# KRD 2.0

KRD 2.0 is the current version of the [KRD standard](/formats/krd): every KRD file Kaiord writes declares `"version": "2.0"`. It is frozen: its JSON Schema never changes, and a later version can only be published beside it.

|                 |                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Status          | Current                                                                                                                                |
| `version` value | `"2.0"`                                                                                                                                |
| JSON Schema     | [https://kaiord.com/docs/schema/krd/2.0/krd.json](https://kaiord.com/docs/schema/krd/2.0/krd.json)                                     |
| Workout schema  | [https://kaiord.com/docs/schema/krd/2.0/workout.json](https://kaiord.com/docs/schema/krd/2.0/workout.json), referenced by `krd.json`   |
| Fixtures        | [`test-fixtures/krd/versions/2.0/`](https://github.com/pablo-albaladejo/kaiord/tree/main/test-fixtures/krd/versions/2.0), one per type |
| Previous        | [1.0](/formats/krd/1.0/)                                                                                                               |

## Types

A 2.0 document has one of nine `type` values: the three of [1.0](/formats/krd/1.0/) and six health record types.

| `type`               | What it holds                                                        |
| -------------------- | -------------------------------------------------------------------- |
| `structured_workout` | A planned workout; its steps live in `extensions.structured_workout` |
| `recorded_activity`  | A recorded session: `sessions`, `laps`, `records` and `events`       |
| `course`             | A course to follow                                                   |
| `sleep_record`       | A night's sleep, in `extensions.health.sleep`                        |
| `weight_measurement` | A weight reading, in `extensions.health.weight`                      |
| `hrv_summary`        | A heart rate variability summary, in `extensions.health.hrv`         |
| `daily_wellness`     | A day's wellness summary, in `extensions.health.daily`               |
| `body_composition`   | A body composition reading, in `extensions.health.bodyComposition`   |
| `stress_episode`     | A stress reading, in `extensions.health.stress`                      |

## Document

Required: `version`, `type` and `metadata`. `metadata.created` (ISO 8601) is required. `metadata.sport` is required for `structured_workout`, `recorded_activity` and `course`, and absent from the six health types.

Optional: `sessions`, `laps`, `records`, `events` and `extensions`. In `extensions`, `structured_workout` must validate against `workout.json`, `fit` holds FIT developer fields and unknown messages, and `health.<metric>` holds the health record of the document's type, with a `version` of its own matching `2.x`. Any other namespace is kept as it is.

Field by field, the shapes and units are described on the [KRD standard](/formats/krd) page; the JSON Schema is the normative definition.

## What changed from 1.0

- Six health types were added to `type`.
- `metadata.sport` became required only for the three workout-like types.
- `extensions` reserves the `health` namespace.

Every valid 1.0 document is a valid 2.0 document once its `version` reads `"2.0"`, which is what `upcastKrd` in `@kaiord/core` does on read.
