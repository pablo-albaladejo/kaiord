---
title: "CSV Format"
description: "Write Activities, Workouts, per-second samples and records to CSV with @kaiord/csv, under documented column contracts tied to the KRD format version."
---

# CSV Format

The `@kaiord/csv` package writes KRD to CSV for spreadsheets: one table per kind, one row per item with its totals. It writes only; it does not read CSV.

It writes **Activities** and **Workouts**, the **per-second samples** of one Activity, and **records** of kinds that have no KRD type yet, from columns you declare. Every writer reports what its rows cannot carry for a given KRD, so your tool can show its own Loss notice before writing.

## Installation

```bash
pnpm add @kaiord/core @kaiord/csv
```

## Usage

```ts
import { activitiesCsvLossReporter, activitiesCsvWriter } from "@kaiord/csv";
import { writeFile } from "node:fs/promises";

// activities: KRD[] of type "recorded_activity"
const losses = activities.flatMap(
  (krd) => activitiesCsvLossReporter(krd).items
);
const csv = await activitiesCsvWriter(activities);
await writeFile("activities.csv", csv);
```

## API

| Export                           | Description                                                        |
| -------------------------------- | ------------------------------------------------------------------ |
| `activitiesCsvWriter`            | `TableWriter`: many KRDs in, the Activities CSV out                |
| `createActivitiesCsvWriter()`    | Builds the same writer                                             |
| `activitiesCsvLossReporter`      | `LossReporter`: what the Activities CSV drops of one KRD           |
| `ACTIVITIES_CSV_COLUMNS`         | The column contract below, as data (`name`, `unit`, KRD `sources`) |
| `ACTIVITIES_CSV_KRD_VERSION`     | The KRD format version the columns derive from                     |
| `workoutsCsvWriter`              | `TableWriter`: many KRDs in, the Workouts CSV out                  |
| `workoutsCsvLossReporter`        | `LossReporter`: what the Workouts CSV drops of one KRD             |
| `WORKOUTS_CSV_COLUMNS`           | The Workouts column contract, as data                              |
| `WORKOUTS_CSV_KRD_VERSION`       | The KRD format version the Workouts columns derive from            |
| `activitySamplesCsvWriter`       | `TextWriter`: one Activity in, its samples CSV out                 |
| `activitySamplesCsvLossReporter` | `LossReporter`: what the samples CSV drops of one Activity         |
| `ACTIVITY_SAMPLES_CSV_COLUMNS`   | The samples column contract, as data                               |
| `writeRecordsCsv`                | Rows of a kind with no KRD type, from columns you declare          |
| `reportRecordsCsvLosses`         | What a records CSV drops of one row: every field no column names   |

## File shape

- UTF-8 text, comma separated, every line ends in CRLF (RFC 4180).
- The first line is the header: the column names below, in this order.
- A cell holding a comma, a double quote or a line break is quoted, with quotes doubled.
- An empty cell means the KRD has no value for it. Numbers are written as in the KRD, with `.` as the decimal mark and no thousands separator.

## Activities columns

Columns derive from KRD format version **2.0**. One row per KRD of type `recorded_activity`, read from its first session (`sessions[0]`); when the KRD has no session, `start_time`, `date` and `sport` come from `metadata`.

| #   | Column               | Unit             | KRD source                                       |
| --- | -------------------- | ---------------- | ------------------------------------------------ |
| 1   | `date`               | YYYY-MM-DD (UTC) | date part of `start_time`                        |
| 2   | `start_time`         | ISO 8601 (UTC)   | `sessions[0].startTime`, else `metadata.created` |
| 3   | `sport`              | KRD sport        | `sessions[0].sport`, else `metadata.sport`       |
| 4   | `sub_sport`          | KRD sub-sport    | `sessions[0].subSport`, else `metadata.subSport` |
| 5   | `duration_s`         | s                | `sessions[0].totalElapsedTime`                   |
| 6   | `timer_time_s`       | s                | `sessions[0].totalTimerTime`                     |
| 7   | `distance_m`         | m                | `sessions[0].totalDistance`                      |
| 8   | `ascent_m`           | m                | `sessions[0].totalAscent`                        |
| 9   | `descent_m`          | m                | `sessions[0].totalDescent`                       |
| 10  | `avg_speed_mps`      | m/s              | `sessions[0].avgSpeed`                           |
| 11  | `max_speed_mps`      | m/s              | `sessions[0].maxSpeed`                           |
| 12  | `avg_heart_rate_bpm` | bpm              | `sessions[0].avgHeartRate`                       |
| 13  | `max_heart_rate_bpm` | bpm              | `sessions[0].maxHeartRate`                       |
| 14  | `avg_cadence_rpm`    | rpm              | `sessions[0].avgCadence`                         |
| 15  | `max_cadence_rpm`    | rpm              | `sessions[0].maxCadence`                         |
| 16  | `avg_power_w`        | W                | `sessions[0].avgPower`                           |
| 17  | `max_power_w`        | W                | `sessions[0].maxPower`                           |
| 18  | `normalized_power_w` | W                | `sessions[0].normalizedPower`                    |
| 19  | `load_tss`           | TSS              | `sessions[0].trainingStressScore`                |
| 20  | `intensity_factor`   | ratio            | `sessions[0].intensityFactor`                    |
| 21  | `calories_kcal`      | kcal             | `sessions[0].totalCalories`                      |

## What the Activities CSV drops

The loss report names each concept with a count:

| Loss kind           | What                                                                |
| ------------------- | ------------------------------------------------------------------- |
| `samples`           | the per-second records (`records[]`), counted per record            |
| `laps`              | the laps (`laps[]`)                                                 |
| `events`            | the events (`events[]`)                                             |
| `extra_sessions`    | every session after the first                                       |
| `device`            | `metadata.manufacturer`, `product`, `serialNumber`                  |
| `created_time`      | `metadata.created` when it differs from the session start           |
| `sport`/`sub_sport` | `metadata.sport`/`subSport` when they differ from the session's     |
| `format_extensions` | data kept for one format (`extensions.*`)                           |
| `whole_item`        | a KRD that is not a `recorded_activity`: it is left out of the file |

## Workouts columns

Columns derive from KRD format version **2.0**. One row per KRD of type `structured_workout`, read from `extensions.structured_workout` (shortened to `w` below). Totals expand repeats: a block of 4 × (5 min + 1 km) counts 8 steps, 20 min and 4 km.

| #   | Column          | Unit             | KRD source                                        |
| --- | --------------- | ---------------- | ------------------------------------------------- |
| 1   | `date`          | YYYY-MM-DD (UTC) | date part of `metadata.created`                   |
| 2   | `created`       | ISO 8601 (UTC)   | `metadata.created`                                |
| 3   | `name`          | text             | `w.name`                                          |
| 4   | `sport`         | KRD sport        | `w.sport`, else `metadata.sport`                  |
| 5   | `sub_sport`     | KRD sub-sport    | `w.subSport`, else `metadata.subSport`            |
| 6   | `pool_length_m` | m                | `w.poolLength`                                    |
| 7   | `steps`         | count            | steps done, repeats expanded                      |
| 8   | `time_s`        | s                | sum of steps that end on time (empty if none)     |
| 9   | `distance_m`    | m                | sum of steps that end on distance (empty if none) |
| 10  | `notes`         | text             | `w.notes`                                         |

The Workouts CSV drops each step's own fields, counted per step: `step_names`, `step_notes`, `step_ends` (duration, repeat count), `step_targets`, `step_intensities` and `step_details` (anything else, such as `stepIndex` or equipment); also `device`, `sport`/`sub_sport` when `metadata` differs, `format_extensions`, and `whole_item` for a KRD that is not a `structured_workout`.

## Samples columns

One row per KRD record (`records[]`) of one `recorded_activity`, typically one per second. An Activity with no records gives a file with only the header.

| #   | Column                    | Unit                     | KRD source            |
| --- | ------------------------- | ------------------------ | --------------------- |
| 1   | `timestamp`               | ISO 8601 (UTC)           | `timestamp`           |
| 2   | `elapsed_s`               | s since the first sample | from `timestamp`      |
| 3   | `lat`                     | degrees (WGS 84)         | `position.lat`        |
| 4   | `lon`                     | degrees (WGS 84)         | `position.lon`        |
| 5   | `altitude_m`              | m                        | `altitude`            |
| 6   | `distance_m`              | m                        | `distance`            |
| 7   | `speed_mps`               | m/s                      | `speed`               |
| 8   | `heart_rate_bpm`          | bpm                      | `heartRate`           |
| 9   | `cadence_rpm`             | rpm                      | `cadence`             |
| 10  | `power_w`                 | W                        | `power`               |
| 11  | `temperature_c`           | °C                       | `temperature`         |
| 12  | `vertical_oscillation_mm` | mm                       | `verticalOscillation` |
| 13  | `stance_time_ms`          | ms                       | `stanceTime`          |
| 14  | `step_length_mm`          | mm                       | `stepLength`          |

The samples CSV drops everything but the samples: `activity_totals` (sessions; the Activities CSV holds them), `laps`, `events`, `created_time`, `sport`, `sub_sport`, `device`, `format_extensions`, and `sample_values` for any record field no column names.

## Records of kinds with no KRD type

`writeRecordsCsv(columns, rows)` writes any rows with the file shape above, each cell read from the row's dotted field named in `sources`. The caller owns those columns and documents them; `reportRecordsCsvLosses(columns, row)` names every field no column writes as `record_fields`. The Kaiord App uses it for Coaching Activities, notes, strain, vitals, nutrition and lab results; the columns of every file the App writes, one per kind, are on [CSV in the Kaiord App](/formats/csv-app).

## Stability

Column names, units and order are a public contract. A new column is only ever added at the end. Renaming, reordering or changing the unit of a column happens only together with a new KRD format version, and this page says which version the columns derive from.
