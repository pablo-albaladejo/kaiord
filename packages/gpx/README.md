# @kaiord/gpx

[![npm version](https://img.shields.io/npm/v/@kaiord/gpx.svg)](https://www.npmjs.com/package/@kaiord/gpx)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

GPX format adapter for the Kaiord SDK. Reads a GPX track into a KRD course whose `track` holds the path. Reader only: this package does not write GPX.

## Installation

```bash
pnpm add @kaiord/core @kaiord/gpx
```

## Usage

```typescript
import { fromText } from "@kaiord/core";
import { gpxReader } from "@kaiord/gpx";

const krd = await fromText(gpxString, gpxReader);

krd.type; // "course"
krd.version; // "2.1"
krd.track; // [{ lat, lon, distance, altitude }, ...]
```

With your own logger:

```typescript
import { createGpxReader } from "@kaiord/gpx";

const krd = await fromText(gpxString, createGpxReader(logger));
```

## What you get

| KRD field                | From                                                             |
| ------------------------ | ---------------------------------------------------------------- |
| `track[].lat`, `lon`     | `trkpt` `lat` and `lon`, in file order                           |
| `track[].altitude`       | `ele`, in meters                                                 |
| `track[].distance`       | Computed: cumulative haversine meters from the first point       |
| `metadata.sport`         | Always `cycling`                                                 |
| `metadata.created`       | `metadata/time`, or the moment of reading when the file has none |
| `extensions.course.name` | `metadata/name`, or the first track's `name`                     |

A track point carries no time: a KRD `track` describes a path, not a ride.

## License

MIT
