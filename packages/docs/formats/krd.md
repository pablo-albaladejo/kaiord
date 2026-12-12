---
title: "KRD Format"
description: "KRD (Kaiord Representation Definition) is a public, versioned standard for training and health data: a JSON format with a published specification and a JSON Schema per format version."
---

# The KRD standard

**KRD** (Kaiord Representation Definition) is a public, versioned standard for training and health data: a JSON format with a published specification and a JSON Schema for each format version.

Kaiord is its reference implementation: every format adapter converts to and from KRD, and every KRD file Kaiord writes declares the current format version.

**MIME type**: `application/vnd.kaiord+json`

## Format versions

| Version | Status  | Specification                | JSON Schema                                                 |
| ------- | ------- | ---------------------------- | ----------------------------------------------------------- |
| 2.0     | Current | [KRD 2.0](/formats/krd/2.0/) | [krd.json](https://kaiord.com/docs/schema/krd/2.0/krd.json) |
| 1.0     | Read    | [KRD 1.0](/formats/krd/1.0/) | [krd.json](https://kaiord.com/docs/schema/krd/1.0/krd.json) |

The `version` field of a KRD document is its format version, independent of the version of any Kaiord package.

An older KRD file stays readable: every published format version keeps its frozen JSON Schema and a fixture of every type, and Kaiord upcasts a file of any published version to the current one when it reads it, without rewriting the file.

A change to what KRD accepts is published as a new format version beside the older ones: a new minor version when every older file stays valid, a new major version otherwise. The schema of a published version is never edited.

## Design principles

- **Round-trip tested** -- CI converts workouts from FIT, TCX, ZWO and GCN to KRD and back and compares every value within the declared tolerances; the fields each format cannot carry are listed in [What survives a conversion?](/convert/#what-survives-a-conversion)
- **Schema-validated** -- every KRD file validates against the JSON Schema of the format version it declares
- **Normalized** -- consistent units and naming across all source formats
- **Extensible** -- custom fields via the `extensions` object

## Core structure

```json
{
  "version": "2.0",
  "type": "recorded_activity",
  "metadata": {},
  "sessions": [],
  "laps": [],
  "records": []
}
```

### Required fields

- **version** (string): the format version, e.g. `"2.0"`
- **type** (string): `"structured_workout"`, `"recorded_activity"` or `"course"`, or one of the six health types of [KRD 2.0](/formats/krd/2.0/#types)
- **metadata** (object): file-level metadata; `created` is required, and `sport` too for the three workout-like types

### Optional fields

- **sessions** (array): training sessions
- **laps** (array): lap/interval data
- **records** (array): time-series data points
- **events** (array): workout events (start, stop, pause)
- **extensions** (object): the structured workout, health records and format-specific data

## Metadata

```json
{
  "metadata": {
    "created": "2025-01-15T10:30:00Z",
    "manufacturer": "garmin",
    "product": "fenix7",
    "sport": "running",
    "subSport": "trail"
  }
}
```

## Workout steps

Workouts are stored in `extensions.structured_workout.steps`:

```json
{
  "stepIndex": 0,
  "durationType": "time",
  "duration": { "type": "time", "seconds": 600 },
  "targetType": "heart_rate",
  "target": {
    "type": "heart_rate",
    "value": { "unit": "zone", "value": 2 }
  },
  "intensity": "warmup",
  "notes": "Easy warmup"
}
```

## Duration types

| Type                          | Example                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------ |
| `time`                        | `{ "type": "time", "seconds": 600 }`                                           |
| `distance`                    | `{ "type": "distance", "meters": 5000 }`                                       |
| `open`                        | `{ "type": "open" }`                                                           |
| `calories`                    | `{ "type": "calories", "calories": 200 }`                                      |
| `power_less_than`             | `{ "type": "power_less_than", "watts": 150 }`                                  |
| `power_greater_than`          | `{ "type": "power_greater_than", "watts": 300 }`                               |
| `heart_rate_less_than`        | `{ "type": "heart_rate_less_than", "bpm": 120 }`                               |
| `repeat_until_steps_complete` | `{ "type": "repeat_until_steps_complete", "repeatCount": 5, "repeatFrom": 0 }` |

Additional repeat types: `repeat_until_time`, `repeat_until_distance`, `repeat_until_calories`, `repeat_until_power_less_than`, `repeat_until_power_greater_than`, `repeat_until_heart_rate_less_than`, `repeat_until_heart_rate_greater_than`.

## Target types

| Type         | Units                                   |
| ------------ | --------------------------------------- |
| `power`      | `watts`, `percent_ftp`, `zone`, `range` |
| `heart_rate` | `bpm`, `percent_max`, `zone`, `range`   |
| `pace`       | `meters_per_second`, `zone`, `range`    |
| `cadence`    | `rpm`, `zone`, `range`                  |
| `open`       | No target                               |

A power `range` holds watts by default. Ranges in percent of FTP — a Zwift
warm-up ramp from 50 % to 75 % FTP, say — carry `"basis": "percent_ftp"`:
`{ "unit": "range", "min": 50, "max": 75, "basis": "percent_ftp" }`. Writers
that store watts (Garmin Connect) resolve those bounds with your FTP.

## Sessions

Sessions capture training session summaries:

```json
{
  "sessions": [
    {
      "startTime": "2025-01-15T10:30:00Z",
      "totalElapsedTime": 3600,
      "totalTimerTime": 3540,
      "totalDistance": 10000,
      "sport": "running",
      "avgHeartRate": 145,
      "maxHeartRate": 178,
      "avgCadence": 85,
      "avgPower": 250,
      "totalCalories": 650
    }
  ]
}
```

Key fields: `startTime` (ISO 8601), `totalElapsedTime` (seconds), `totalTimerTime` (active time, excludes pauses), `totalDistance` (meters), `sport`.

## Laps

Laps represent intervals within a session:

```json
{
  "laps": [
    {
      "startTime": "2025-01-15T10:30:00Z",
      "totalElapsedTime": 600,
      "totalDistance": 1000,
      "avgHeartRate": 142,
      "maxHeartRate": 155,
      "avgCadence": 84,
      "avgPower": 245
    }
  ]
}
```

## Records

Time-series data points (typically 1 Hz):

```json
{
  "records": [
    {
      "timestamp": "2025-01-15T10:30:00Z",
      "position": { "lat": 41.3851, "lon": 2.1734 },
      "altitude": 12.5,
      "heartRate": 145,
      "cadence": 85,
      "power": 250,
      "speed": 2.78,
      "distance": 100
    }
  ]
}
```

Fields: `timestamp` (ISO 8601), `position` (lat/lon in degrees), `altitude` (meters), `heartRate` (bpm), `cadence` (rpm), `power` (watts), `speed` (m/s), `distance` (cumulative meters). All fields except `timestamp` are optional.

## Units and conventions

| Measurement | Unit                 |
| ----------- | -------------------- |
| Time        | seconds              |
| Distance    | meters               |
| Speed       | meters per second    |
| Altitude    | meters               |
| Heart rate  | bpm                  |
| Cadence     | rpm (running: spm/2) |
| Power       | watts                |
| Timestamps  | ISO 8601 UTC         |

Field naming uses **camelCase** with prefixes: `total*`, `avg*`, `max*`, `min*`.

## Extensions

Format-specific data lives in `extensions`:

```json
{
  "extensions": {
    "fit": { "developerFields": [], "unknownMessages": {} },
    "tcx": { "extensions": {} },
    "zwift": { "originalDurationType": "distance" }
  }
}
```

FIT developer fields and unknown messages are preserved during round-trip conversions:

```json
{
  "extensions": {
    "fit": {
      "developerFields": [
        { "fieldDefinitionNumber": 0, "fieldName": "custom_field", "value": 42 }
      ]
    }
  }
}
```

## Validation rules

1. All KRD files MUST validate against the JSON Schema of the format version they declare
2. Timestamps MUST be in ISO 8601 format with UTC timezone
3. Numeric values MUST be finite (no NaN or Infinity)
4. Arrays MUST be sorted by timestamp where applicable
5. Required fields MUST be present; optional fields may be omitted (not null)

## Round-trip tolerances

Declared once, in `DECLARED_TOLERANCES` of `@kaiord/core`, for every format:

- Time: +/- 1 second
- Distance: +/- 1 meter
- Power: +/- 1 watt or +/- 1% FTP
- Heart rate: +/- 1 bpm or +/- 1% of maximum
- Cadence: +/- 1 rpm
- Pace: +/- 0.01 m/s

Every other number (a zone, a stroke, a repeat count, calories, a pool
length) must come back exactly.

## Example: minimal valid KRD

```json
{
  "version": "2.0",
  "type": "structured_workout",
  "metadata": {
    "created": "2025-01-15T10:30:00Z",
    "sport": "running"
  }
}
```

## Example: complete workout

```json
{
  "version": "2.0",
  "type": "structured_workout",
  "metadata": {
    "created": "2025-01-15T10:30:00Z",
    "manufacturer": "garmin",
    "product": "fenix7",
    "sport": "cycling",
    "subSport": "indoor_cycling"
  },
  "extensions": {
    "structured_workout": {
      "name": "FTP Intervals",
      "sport": "cycling",
      "steps": [
        {
          "stepIndex": 0,
          "durationType": "time",
          "duration": { "type": "time", "seconds": 600 },
          "targetType": "power",
          "target": {
            "type": "power",
            "value": { "unit": "percent_ftp", "value": 60 }
          },
          "intensity": "warmup",
          "notes": "Easy warmup"
        },
        {
          "stepIndex": 1,
          "durationType": "time",
          "duration": { "type": "time", "seconds": 300 },
          "targetType": "power",
          "target": {
            "type": "power",
            "value": { "unit": "percent_ftp", "value": 105 }
          },
          "intensity": "active",
          "notes": "Hard effort"
        },
        {
          "stepIndex": 2,
          "durationType": "time",
          "duration": { "type": "time", "seconds": 180 },
          "targetType": "power",
          "target": {
            "type": "power",
            "value": { "unit": "percent_ftp", "value": 50 }
          },
          "intensity": "rest",
          "notes": "Recovery"
        },
        {
          "stepIndex": 3,
          "durationType": "time",
          "duration": { "type": "time", "seconds": 300 },
          "targetType": "power",
          "target": {
            "type": "power",
            "value": { "unit": "percent_ftp", "value": 50 }
          },
          "intensity": "cooldown",
          "notes": "Easy cooldown"
        }
      ]
    }
  }
}
```

Ready to convert? Follow the [Quick Start](/guide/quick-start).
