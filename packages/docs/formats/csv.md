---
title: "CSV Format"
description: "Write Activities to CSV with @kaiord/csv: one row per Activity with its totals, under a documented column contract tied to the KRD format version."
---

# CSV Format

The `@kaiord/csv` package writes KRD to CSV for spreadsheets: one table per kind, one row per item with its totals. It writes only; it does not read CSV.

Today it writes one table, **Activities**. Every writer reports what its rows cannot carry for a given KRD, so your tool can show its own Loss notice before writing.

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

| Export                        | Description                                                        |
| ----------------------------- | ------------------------------------------------------------------ |
| `activitiesCsvWriter`         | `TableWriter`: many KRDs in, the Activities CSV out                |
| `createActivitiesCsvWriter()` | Builds the same writer                                             |
| `activitiesCsvLossReporter`   | `LossReporter`: what the Activities CSV drops of one KRD           |
| `ACTIVITIES_CSV_COLUMNS`      | The column contract below, as data (`name`, `unit`, KRD `sources`) |
| `ACTIVITIES_CSV_KRD_VERSION`  | The KRD format version the columns derive from                     |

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

## Stability

Column names, units and order are a public contract. A new column is only ever added at the end. Renaming, reordering or changing the unit of a column happens only together with a new KRD format version, and this page says which version the columns derive from.
