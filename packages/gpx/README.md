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

| KRD field                | From                                                                                                      |
| ------------------------ | --------------------------------------------------------------------------------------------------------- |
| `track[].lat`, `lon`     | `trkpt` `lat` and `lon`, in file order                                                                    |
| `track[].altitude`       | `ele`, in meters                                                                                          |
| `track[].distance`       | Computed: cumulative great-circle meters from the first point (`greatCircleDistance` from `@kaiord/core`) |
| `metadata.sport`         | Always `cycling`                                                                                          |
| `metadata.created`       | `metadata/time` in UTC, or the moment of reading when the file has none or it cannot be read              |
| `extensions.course.name` | `metadata/name`, or the first track's `name`                                                              |

A track point carries no time: a KRD `track` describes a path, not a ride.

## Which points are read

- Track points (`trk`/`trkseg`/`trkpt`). Several tracks or segments are joined in file order and distance continues across each join: the straight line between two parts counts as distance.
- Route points (`rte`/`rtept`), when the file has no track point. Beside a track, a route is left out and reported.
- Elements may carry a namespace prefix (`<g:gpx xmlns:g="http://www.topografix.com/GPX/1/1">`). The prefix of the root element is the GPX one; an element with another prefix is not read as GPX.
- A point without `ele` has no `altitude`. Nothing is filled in. An `ele` that is empty or not a number also reads as no altitude, and is reported.
- A `metadata/time` with an offset (`2024-05-01T10:00:00+02:00`) is converted to UTC. One that cannot be placed in time (words, another notation, no zone) reads as no time, and is reported. No file is refused for its time.

## Files it refuses

The reader throws a `GpxParsingError`. Its `reason` says which rule refused the file:

| `reason`                  | When                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `not_gpx`                 | The text has no `gpx` root, is not XML, or its elements do not nest: a closing tag that does not match, or an element left open |
| `too_large`               | The text is longer than `MAX_GPX_CHARACTERS` (20 000 000)                                                                       |
| `too_many_points`         | More than `MAX_GPX_POINTS` (250 000) points would be read                                                                       |
| `too_few_points`          | Fewer than two points: a course needs at least two                                                                              |
| `invalid_coordinate`      | A latitude or longitude that is missing or not a number                                                                         |
| `coordinate_out_of_range` | A latitude outside -90 to 90, or a longitude outside -180..180                                                                  |
| `zero_length`             | All the points coincide                                                                                                         |

Both limits are checked on the raw text, before the XML is parsed. Only the points that will be read count against `MAX_GPX_POINTS`: the points inside track segments, or the points inside routes when the file has none of those. A point tag anywhere else does not count: inside `extensions`, a comment, character data or a document type declaration, or a `trkpt` outside a track segment.

`GpxParsingError` is defined in `@kaiord/core` beside the other formats' parsing errors, and re-exported here.

```typescript
import { GpxParsingError } from "@kaiord/gpx";

try {
  await fromText(text, gpxReader);
} catch (error) {
  if (error instanceof GpxParsingError) error.reason; // "not_gpx", ...
}
```

## What it tells the logger

Content a course does not carry is reported with `logger.warn`, once per kind present in the file. A kind the file does not have produces no warning.

| `kind`                 | What was left out                                                    |
| ---------------------- | -------------------------------------------------------------------- |
| `waypoints`            | Waypoints (`wpt`)                                                    |
| `route`                | A route in a file that is read from its track                        |
| `point_times`          | Per-point times                                                      |
| `unreadable_elevation` | An `ele` that is empty or not a number                               |
| `other_names`          | A track or route name that differs from the name the course is given |
| `unreadable_time`      | A `metadata/time` that cannot be placed in time                      |
| `metadata`             | Descriptions and metadata beyond the name                            |
| `extensions`           | Extensions                                                           |

When two joined parts are more than 200 m apart, one warning says how many such jumps the file has. The file is still read.

## License

MIT
