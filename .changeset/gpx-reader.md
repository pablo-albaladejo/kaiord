---
"@kaiord/gpx": minor
---

New package: `@kaiord/gpx` reads a GPX file into KRD with the same call as the other text formats, `fromText(gpxString, gpxReader)`. A GPX 1.1 track becomes a KRD 2.1 course whose `track` holds one point per GPX point, in order, each with latitude, longitude, altitude and the cumulative distance from the first point. The course's sport is cycling and its name, in `extensions.course.name`, is the GPX name. `createGpxReader(logger?)` builds a reader with your own logger. Reader only: it does not write GPX.
