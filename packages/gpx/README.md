# @kaiord/gpx

[![npm version](https://img.shields.io/npm/v/@kaiord/gpx.svg)](https://www.npmjs.com/package/@kaiord/gpx)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

GPX format adapter for the Kaiord SDK. Writes the track of a recorded activity as GPX 1.1, and says before writing what the file will not carry.

## Installation

```bash
pnpm add @kaiord/core @kaiord/gpx
```

## Writing an Activity's track

```typescript
import { toText } from "@kaiord/core";
import { gpxLossReporter, gpxWriter, hasGpxTrack } from "@kaiord/gpx";

if (hasGpxTrack(activity)) {
  const report = gpxLossReporter(activity); // what the file will drop
  const gpx = await toText(activity, gpxWriter);
}
```

`createGpxWriter(logger)` takes your own logger.

## What the file carries

| GPX                             | From the KRD                          |
| ------------------------------- | ------------------------------------- |
| `trk/trkseg/trkpt` `lat`, `lon` | `records[].position`, in record order |
| `trkpt/ele`                     | `records[].altitude`, when present    |
| `trkpt/time`                    | `records[].timestamp`                 |
| `trk/type`                      | `metadata.sport`                      |
| `metadata/time`                 | `metadata.created`                    |

The writer refuses (with a `KrdValidationError`) a KRD that is not a `recorded_activity`, or one with no record that has a position.

## What the loss report names

Everything else, once per concept, with how many values and the KRD paths:

| `what`              | What is left out                                                                        |
| ------------------- | --------------------------------------------------------------------------------------- |
| `sample_values`     | Heart rate, power, cadence, speed, distance and the other values of a positioned record |
| `unplaced_samples`  | Records with no position, whole                                                         |
| `sub_sport`         | `metadata.subSport`                                                                     |
| `device`            | `metadata.manufacturer`, `product`, `serialNumber`                                      |
| `activity_totals`   | `sessions`                                                                              |
| `laps`              | `laps`                                                                                  |
| `events`            | `events`                                                                                |
| `format_extensions` | Each KRD `extensions` namespace (data kept for one format)                              |
| `whole_item`        | The whole KRD, when it has no track to write                                            |

While writing, the same losses go to `logger.warn` as `Lossy conversion:` warnings with `{ loss, count }`.

## License

MIT
