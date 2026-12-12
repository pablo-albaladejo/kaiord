---
title: "KRD 1.0"
description: "KRD format version 1.0: the first published version of the KRD standard, for structured workouts, recorded activities and courses. Frozen JSON Schema and fixtures."
---

# KRD 1.0

KRD 1.0 is the first published version of the [KRD standard](/formats/krd). It is frozen: its JSON Schema never changes. A file that declares `"version": "1.0"` is read by every later version of Kaiord, which upcasts it to the [current version](/formats/krd/2.0/) on read and never rewrites the file.

|                 |                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Status          | Superseded by [2.0](/formats/krd/2.0/), still read                                                                                     |
| `version` value | `"1.0"`                                                                                                                                |
| JSON Schema     | [https://kaiord.com/docs/schema/krd/1.0/krd.json](https://kaiord.com/docs/schema/krd/1.0/krd.json)                                     |
| Workout schema  | [https://kaiord.com/docs/schema/krd/1.0/workout.json](https://kaiord.com/docs/schema/krd/1.0/workout.json), referenced by `krd.json`   |
| Fixtures        | [`test-fixtures/krd/versions/1.0/`](https://github.com/pablo-albaladejo/kaiord/tree/main/test-fixtures/krd/versions/1.0), one per type |

## Types

A 1.0 document has one of three `type` values:

| `type`               | What it holds                                                        |
| -------------------- | -------------------------------------------------------------------- |
| `structured_workout` | A planned workout; its steps live in `extensions.structured_workout` |
| `recorded_activity`  | A recorded session: `sessions`, `laps`, `records` and `events`       |
| `course`             | A course to follow                                                   |

## Document

Required: `version`, `type` and `metadata`. `metadata.created` (ISO 8601) and `metadata.sport` are required; `manufacturer`, `product`, `serialNumber` and `subSport` are optional.

Optional: `sessions`, `laps`, `records`, `events` and `extensions`. In `extensions`, `structured_workout` must validate against `workout.json` and `fit` holds FIT developer fields and unknown messages; any other namespace is kept as it is.

Field by field, the shapes and units are described on the [KRD standard](/formats/krd) page; the JSON Schema is the normative definition.

## Reading a 1.0 file today

2.0 only added types, so a 1.0 document is a valid 2.0 document once its `version` reads `"2.0"`. `upcastKrd` in `@kaiord/core` does exactly that and returns a new document; the file stays as it was.

```typescript
import { upcastKrd } from "@kaiord/core";

const current = upcastKrd(JSON.parse(text)); // version "2.0"
```
