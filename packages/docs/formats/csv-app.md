---
title: "CSV in the Kaiord App"
description: "The columns of every file the Kaiord App's Export to CSV writes, one per kind: what the athlete planned, what they did, their notes and their health."
---

# CSV in the Kaiord App

Export to CSV in the Kaiord App (Settings, Data) is one ZIP with one CSV file per store table, `<table>.csv`, for every kind with equal weight: what the athlete planned, what they did, their notes and their health. A table with no items still gets its header.

Every file has the [file shape](/formats/csv#file-shape) `@kaiord/csv` writes. One row per stored item, except `coachingDayNotes`: one row per comment of a Day's thread.

- `workouts`, `templates` and `activities` use the [Workouts](/formats/csv#workouts-columns) and [Activities](/formats/csv#activities-columns) columns, read from the row's KRD (`krd.`). `workouts` adds the planned Day first. An Activity with no recorded KRD is written from its summary.
- Health tables read the stored measurement (`krd.`), whether or not it has a KRD type.
- Every other table has no KRD type yet: its columns are Kaiord's, written with `writeRecordsCsv`.

The per-second samples of one Activity are a separate Export, from the Activity's dialog, with the [samples columns](/formats/csv#samples-columns).

Before writing, the App shows a Loss notice that adds up what every file drops: for a KRD, its `@kaiord/csv` loss report; for every other row, each field no column names (`record_fields`).

Names, units and order below are a contract, kept in step with the App's code by a test. A column is only ever added at the end.

## planned

### `workouts`

| #   | Column          | Unit                          | Source                                                                     |
| --- | --------------- | ----------------------------- | -------------------------------------------------------------------------- |
| 1   | `planned_date`  | YYYY-MM-DD (local Day)        | `date`                                                                     |
| 2   | `date`          | YYYY-MM-DD (UTC)              | derived                                                                    |
| 3   | `created`       | ISO 8601 (UTC)                | `krd.metadata.created`                                                     |
| 4   | `name`          | text                          | `krd.extensions.structured_workout.name`                                   |
| 5   | `sport`         | KRD sport                     | `krd.extensions.structured_workout.sport`, else `krd.metadata.sport`       |
| 6   | `sub_sport`     | KRD sub-sport                 | `krd.extensions.structured_workout.subSport`, else `krd.metadata.subSport` |
| 7   | `pool_length_m` | m                             | `krd.extensions.structured_workout.poolLength`                             |
| 8   | `steps`         | count                         | derived                                                                    |
| 9   | `time_s`        | s, steps that end on time     | derived                                                                    |
| 10  | `distance_m`    | m, steps that end on distance | derived                                                                    |
| 11  | `notes`         | text                          | `krd.extensions.structured_workout.notes`                                  |

### `templates`

| #   | Column          | Unit                          | Source                                                                     |
| --- | --------------- | ----------------------------- | -------------------------------------------------------------------------- |
| 1   | `date`          | YYYY-MM-DD (UTC)              | derived                                                                    |
| 2   | `created`       | ISO 8601 (UTC)                | `krd.metadata.created`                                                     |
| 3   | `name`          | text                          | `krd.extensions.structured_workout.name`                                   |
| 4   | `sport`         | KRD sport                     | `krd.extensions.structured_workout.sport`, else `krd.metadata.sport`       |
| 5   | `sub_sport`     | KRD sub-sport                 | `krd.extensions.structured_workout.subSport`, else `krd.metadata.subSport` |
| 6   | `pool_length_m` | m                             | `krd.extensions.structured_workout.poolLength`                             |
| 7   | `steps`         | count                         | derived                                                                    |
| 8   | `time_s`        | s, steps that end on time     | derived                                                                    |
| 9   | `distance_m`    | m, steps that end on distance | derived                                                                    |
| 10  | `notes`         | text                          | `krd.extensions.structured_workout.notes`                                  |

### `coachingActivities`

| #   | Column               | Unit                            | Source              |
| --- | -------------------- | ------------------------------- | ------------------- |
| 1   | `date`               | YYYY-MM-DD (local Day)          | `date`              |
| 2   | `sport`              | Platform sport                  | `sport`             |
| 3   | `title`              | text                            | `title`             |
| 4   | `status`             | pending, completed or skipped   | `status`            |
| 5   | `duration`           | text, as the Platform writes it | `duration`          |
| 6   | `workload`           | Platform workload               | `workload`          |
| 7   | `intensity`          | 1-5                             | `intensity`         |
| 8   | `completion_percent` | %                               | `completionPercent` |
| 9   | `description`        | text                            | `description`       |
| 10  | `source`             | Platform                        | `source`            |

### `plannedSessions`

| #   | Column               | Unit                            | Source              |
| --- | -------------------- | ------------------------------- | ------------------- |
| 1   | `date`               | YYYY-MM-DD (local Day)          | `date`              |
| 2   | `sport`              | Platform sport                  | `sport`             |
| 3   | `title`              | text                            | `title`             |
| 4   | `status`             | pending, completed or skipped   | `status`            |
| 5   | `duration`           | text, as the Platform writes it | `duration`          |
| 6   | `workload`           | Platform workload               | `workload`          |
| 7   | `intensity`          | 1-5                             | `intensity`         |
| 8   | `completion_percent` | %                               | `completionPercent` |
| 9   | `description`        | text                            | `description`       |
| 10  | `source`             | Platform                        | `source`            |

## done

### `activities`

| #   | Column               | Unit             | Source                                                  |
| --- | -------------------- | ---------------- | ------------------------------------------------------- |
| 1   | `date`               | YYYY-MM-DD (UTC) | derived                                                 |
| 2   | `start_time`         | ISO 8601 (UTC)   | `krd.sessions.0.startTime`, else `krd.metadata.created` |
| 3   | `sport`              | KRD sport        | `krd.sessions.0.sport`, else `krd.metadata.sport`       |
| 4   | `sub_sport`          | KRD sub-sport    | `krd.sessions.0.subSport`, else `krd.metadata.subSport` |
| 5   | `duration_s`         | s                | `krd.sessions.0.totalElapsedTime`                       |
| 6   | `timer_time_s`       | s                | `krd.sessions.0.totalTimerTime`                         |
| 7   | `distance_m`         | m                | `krd.sessions.0.totalDistance`                          |
| 8   | `ascent_m`           | m                | `krd.sessions.0.totalAscent`                            |
| 9   | `descent_m`          | m                | `krd.sessions.0.totalDescent`                           |
| 10  | `avg_speed_mps`      | m/s              | `krd.sessions.0.avgSpeed`                               |
| 11  | `max_speed_mps`      | m/s              | `krd.sessions.0.maxSpeed`                               |
| 12  | `avg_heart_rate_bpm` | bpm              | `krd.sessions.0.avgHeartRate`                           |
| 13  | `max_heart_rate_bpm` | bpm              | `krd.sessions.0.maxHeartRate`                           |
| 14  | `avg_cadence_rpm`    | rpm              | `krd.sessions.0.avgCadence`                             |
| 15  | `max_cadence_rpm`    | rpm              | `krd.sessions.0.maxCadence`                             |
| 16  | `avg_power_w`        | W                | `krd.sessions.0.avgPower`                               |
| 17  | `max_power_w`        | W                | `krd.sessions.0.maxPower`                               |
| 18  | `normalized_power_w` | W                | `krd.sessions.0.normalizedPower`                        |
| 19  | `load_tss`           | TSS              | `krd.sessions.0.trainingStressScore`                    |
| 20  | `intensity_factor`   | ratio            | `krd.sessions.0.intensityFactor`                        |
| 21  | `calories_kcal`      | kcal             | `krd.sessions.0.totalCalories`                          |

## notes

### `athleteNotes`

| #   | Column              | Unit           | Source      |
| --- | ------------------- | -------------- | ----------- |
| 1   | `coaching_activity` | Kaiord id      | `id`        |
| 2   | `updated_at`        | ISO 8601 (UTC) | `updatedAt` |
| 3   | `text`              | text           | `text`      |

### `coachingDayNotes`

| #   | Column      | Unit                            | Source      |
| --- | ----------- | ------------------------------- | ----------- |
| 1   | `date`      | YYYY-MM-DD (local Day)          | `date`      |
| 2   | `source`    | Platform                        | `source`    |
| 3   | `author`    | text                            | `author`    |
| 4   | `is_own`    | true or false                   | `isOwn`     |
| 5   | `timestamp` | text, as the Platform writes it | `timestamp` |
| 6   | `text`      | text                            | `text`      |

## health

### `healthSleep`

| #   | Column                   | Unit                   | Source                     |
| --- | ------------------------ | ---------------------- | -------------------------- |
| 1   | `date`                   | YYYY-MM-DD (local Day) | `date`                     |
| 2   | `start_time`             | ISO 8601               | `krd.startTime`            |
| 3   | `end_time`               | ISO 8601               | `krd.endTime`              |
| 4   | `total_duration_s`       | s                      | `krd.totalDurationSeconds` |
| 5   | `score`                  | 0-100                  | `krd.score`                |
| 6   | `resting_heart_rate_bpm` | bpm                    | `krd.restingHeartRate`     |

### `healthWeight`

| #   | Column        | Unit                   | Source                |
| --- | ------------- | ---------------------- | --------------------- |
| 1   | `date`        | YYYY-MM-DD (local Day) | `date`                |
| 2   | `measured_at` | ISO 8601               | `krd.measuredAt`      |
| 3   | `weight_kg`   | kg                     | `krd.weightKilograms` |

### `healthHrv`

| #   | Column        | Unit                   | Source                  |
| --- | ------------- | ---------------------- | ----------------------- |
| 1   | `date`        | YYYY-MM-DD (local Day) | `date`                  |
| 2   | `measured_at` | ISO 8601               | `krd.measuredAt`        |
| 3   | `rmssd_ms`    | ms                     | `krd.rMSSD`             |
| 4   | `window`      | overnight or spot      | `krd.measurementWindow` |
| 5   | `score`       | 0-100                  | `krd.score`             |

### `healthDaily`

| #   | Column         | Unit                   | Source                          |
| --- | -------------- | ---------------------- | ------------------------------- |
| 1   | `date`         | YYYY-MM-DD (local Day) | `date`                          |
| 2   | `steps`        | count                  | `krd.steps`                     |
| 3   | `active_kcal`  | kcal                   | `krd.activeCalories`            |
| 4   | `resting_kcal` | kcal                   | `krd.restingCalories`           |
| 5   | `moderate_min` | min                    | `krd.intensityMinutes.moderate` |
| 6   | `vigorous_min` | min                    | `krd.intensityMinutes.vigorous` |
| 7   | `floors`       | count                  | `krd.floorsClimbed`             |

### `healthBodyComposition`

| #   | Column           | Unit                   | Source                       |
| --- | ---------------- | ---------------------- | ---------------------------- |
| 1   | `date`           | YYYY-MM-DD (local Day) | `date`                       |
| 2   | `measured_at`    | ISO 8601               | `krd.measuredAt`             |
| 3   | `body_fat_pct`   | %                      | `krd.bodyFatPercent`         |
| 4   | `lean_mass_kg`   | kg                     | `krd.leanMassKilograms`      |
| 5   | `bone_mass_kg`   | kg                     | `krd.boneMassKilograms`      |
| 6   | `body_water_pct` | %                      | `krd.bodyWaterPercent`       |
| 7   | `bmi`            | kg/m²                  | `krd.bmi`                    |
| 8   | `visceral_fat`   | rating                 | `krd.visceralFatRating`      |
| 9   | `bmr_kcal`       | kcal                   | `krd.basalMetabolicRateKcal` |

### `healthStress`

| #   | Column          | Unit                   | Source             |
| --- | --------------- | ---------------------- | ------------------ |
| 1   | `date`          | YYYY-MM-DD (local Day) | `date`             |
| 2   | `start_time`    | ISO 8601               | `krd.startTime`    |
| 3   | `end_time`      | ISO 8601               | `krd.endTime`      |
| 4   | `average_level` | 0-100                  | `krd.averageLevel` |
| 5   | `peak_level`    | 0-100                  | `krd.peakLevel`    |

### `healthStrain`

| #   | Column               | Unit                   | Source                    |
| --- | -------------------- | ---------------------- | ------------------------- |
| 1   | `date`               | YYYY-MM-DD (local Day) | `date`                    |
| 2   | `strain_score`       | 0-21                   | `krd.strainScore`         |
| 3   | `avg_heart_rate_bpm` | bpm                    | `krd.dayAverageHeartRate` |
| 4   | `max_heart_rate_bpm` | bpm                    | `krd.dayMaxHeartRate`     |
| 5   | `energy_kj`          | kJ                     | `krd.energyKilojoules`    |

### `healthVitals`

| #   | Column                   | Unit                   | Source                 |
| --- | ------------------------ | ---------------------- | ---------------------- |
| 1   | `date`                   | YYYY-MM-DD (local Day) | `date`                 |
| 2   | `measured_at`            | ISO 8601               | `krd.measuredAt`       |
| 3   | `respiratory_rate_brpm`  | breaths/min            | `krd.respiratoryRate`  |
| 4   | `skin_temp_c`            | °C                     | `krd.skinTempCelsius`  |
| 5   | `resting_heart_rate_bpm` | bpm                    | `krd.restingHeartRate` |

### `healthHeartRateSeries`

| #   | Column               | Unit                   | Source                |
| --- | -------------------- | ---------------------- | --------------------- |
| 1   | `date`               | YYYY-MM-DD (local Day) | `date`                |
| 2   | `start_time`         | ISO 8601               | `krd.startTime`       |
| 3   | `interval_s`         | s                      | `krd.intervalSeconds` |
| 4   | `samples`            | count                  | derived               |
| 5   | `avg_heart_rate_bpm` | bpm                    | derived               |
| 6   | `min_heart_rate_bpm` | bpm                    | derived               |
| 7   | `max_heart_rate_bpm` | bpm                    | derived               |

### `intakeEntries`

| #   | Column      | Unit                   | Source     |
| --- | ----------- | ---------------------- | ---------- |
| 1   | `date`      | YYYY-MM-DD (local Day) | `date`     |
| 2   | `logged_at` | ISO 8601 (UTC)         | `loggedAt` |
| 3   | `meal_slot` | meal slot              | `mealSlot` |
| 4   | `label`     | text                   | `label`    |
| 5   | `kcal`      | kcal                   | `kcal`     |
| 6   | `protein_g` | g                      | `proteinG` |
| 7   | `carb_g`    | g                      | `carbG`    |
| 8   | `fat_g`     | g                      | `fatG`     |

### `intakePresets`

| #   | Column              | Unit      | Source            |
| --- | ------------------- | --------- | ----------------- |
| 1   | `label`             | text      | `label`           |
| 2   | `default_meal_slot` | meal slot | `defaultMealSlot` |
| 3   | `kcal`              | kcal      | `kcal`            |
| 4   | `protein_g`         | g         | `proteinG`        |
| 5   | `carb_g`            | g         | `carbG`           |
| 6   | `fat_g`             | g         | `fatG`            |

### `energyTargets`

| #   | Column             | Unit          | Source           |
| --- | ------------------ | ------------- | ---------------- |
| 1   | `goal_type`        | goal type     | `goalType`       |
| 2   | `start_weight_kg`  | kg            | `startWeightKg`  |
| 3   | `target_weight_kg` | kg            | `targetWeightKg` |
| 4   | `target_date`      | YYYY-MM-DD    | `targetDate`     |
| 5   | `override_cap`     | true or false | `overrideCap`    |

### `labReports`

| #   | Column      | Unit                   | Source     |
| --- | ----------- | ---------------------- | ---------- |
| 1   | `date`      | YYYY-MM-DD (local Day) | `date`     |
| 2   | `lab_name`  | text                   | `labName`  |
| 3   | `fasting`   | true or false          | `fasting`  |
| 4   | `draw_time` | text                   | `drawTime` |
| 5   | `notes`     | text                   | `notes`    |

### `labValues`

| #   | Column            | Unit                   | Source           |
| --- | ----------------- | ---------------------- | ---------------- |
| 1   | `date`            | YYYY-MM-DD (local Day) | `date`           |
| 2   | `parameter`       | Kaiord parameter key   | `parameterKey`   |
| 3   | `value`           | as reported            | `valueRaw`       |
| 4   | `unit`            | as reported            | `unitRaw`        |
| 5   | `value_canonical` | canonical unit         | `valueCanonical` |
| 6   | `unit_canonical`  | unit                   | `unitCanonical`  |
| 7   | `ref_low`         | as reported            | `refLow`         |
| 8   | `ref_high`        | as reported            | `refHigh`        |
| 9   | `ref_text`        | text                   | `refText`        |
| 10  | `flag`            | lab flag               | `flag`           |
