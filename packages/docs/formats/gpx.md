---
title: "GPX Format"
description: "Write an Activity's track to GPX 1.1 with @kaiord/gpx: positions, altitudes and times, and a loss report of everything else."
---

# GPX Format

The `@kaiord/gpx` package writes the track of a recorded activity as [GPX 1.1](https://www.topografix.com/GPX/1/1/): one track point per sample with a position, with its altitude and time. Its output validates against the official GPX 1.1 schema. It writes only; reading GPX is not part of this package yet.

Before writing, the writer's loss reporter says what the file will not carry, so your tool can show its own Loss notice.

## Installation

```bash
pnpm add @kaiord/core @kaiord/gpx
```

## Usage

```ts
import { toText } from "@kaiord/core";
import { gpxLossReporter, gpxWriter, hasGpxTrack } from "@kaiord/gpx";
import { writeFile } from "node:fs/promises";

// activity: a KRD of type "recorded_activity"
if (hasGpxTrack(activity)) {
  const losses = gpxLossReporter(activity).items;
  await writeFile("track.gpx", await toText(activity, gpxWriter));
}
```

## API

| Export                    | Description                                                    |
| ------------------------- | -------------------------------------------------------------- |
| `gpxWriter`               | `TextWriter`: a recorded activity in, its track as GPX 1.1 out |
| `createGpxWriter(logger)` | Builds the same writer with your own logger                    |
| `gpxLossReporter`         | `LossReporter`: what a GPX file drops of one KRD               |
| `hasGpxTrack`             | Whether a KRD is a recorded activity with a positioned sample  |

## What the file carries

| GPX                             | KRD source                            |
| ------------------------------- | ------------------------------------- |
| `trk/trkseg/trkpt` `lat`, `lon` | `records[].position`, in record order |
| `trkpt/ele`                     | `records[].altitude`, when present    |
| `trkpt/time`                    | `records[].timestamp`                 |
| `trk/type`                      | `metadata.sport`                      |
| `metadata/time`                 | `metadata.created`                    |

The writer refuses, with a `KrdValidationError`, a KRD that is not a `recorded_activity` or that has no record with a position.

## What GPX drops

The loss report names each concept with a count:

| Loss kind           | What                                                                    |
| ------------------- | ----------------------------------------------------------------------- |
| `sample_values`     | heart rate, power, cadence, speed and every other value of a sample     |
| `unplaced_samples`  | samples with no position, whole                                         |
| `sub_sport`         | `metadata.subSport`                                                     |
| `device`            | `metadata.manufacturer`, `product`, `serialNumber`                      |
| `activity_totals`   | the sessions (`sessions[]`)                                             |
| `laps`              | the laps (`laps[]`)                                                     |
| `events`            | the events (`events[]`)                                                 |
| `format_extensions` | data kept for one format (`extensions.*`)                               |
| `whole_item`        | a KRD with no track: not a `recorded_activity`, or no positioned sample |

While writing, the same losses go to `logger.warn` as `Lossy conversion:` warnings with `{ loss, count }`.
