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

## Which points are read

- Track points (`trk`/`trkseg`/`trkpt`). Several tracks or segments are joined in file order and distance continues across each join: the straight line between two parts counts as distance.
- Route points (`rte`/`rtept`), when the file has no track point.
- A point without `ele` has no `altitude`. Nothing is filled in.

## Files it refuses

The reader throws a `GpxParsingError`. Its `reason` says which rule refused the file:

| `reason`                  | When                                                           |
| ------------------------- | -------------------------------------------------------------- |
| `not_gpx`                 | The text has no `gpx` root, or is not XML                      |
| `too_large`               | The text is longer than `MAX_GPX_CHARACTERS` (20 000 000)      |
| `too_many_points`         | The file has more than `MAX_GPX_POINTS` (250 000) points       |
| `too_few_points`          | Fewer than two points: a course needs at least two             |
| `coordinate_out_of_range` | A latitude outside -90 to 90, or a longitude outside -180..180 |
| `zero_length`             | All the points coincide                                        |

Both limits are checked on the raw text, before the XML is parsed.

```typescript
import { GpxParsingError } from "@kaiord/gpx";

try {
  await fromText(text, gpxReader);
} catch (error) {
  if (error instanceof GpxParsingError) error.reason; // "not_gpx", ...
}
```

## What it tells the logger

Content a course does not carry is reported with `logger.warn`, once per kind present in the file: waypoints (`kind: "waypoints"`), per-point times (`"point_times"`), descriptions and metadata beyond the name (`"metadata"`) and extensions (`"extensions"`). A kind the file does not have produces no warning.

When two joined parts are more than 200 m apart, one warning says how many such jumps the file has. The file is still read.

## License

MIT
