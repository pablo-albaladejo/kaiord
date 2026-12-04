---
"@kaiord/core": minor
---

`krdSchema` now accepts a `track` only on a KRD of type `course`: a `structured_workout` or a `recorded_activity` carrying one is rejected with the issue on `track`, as the six health types already were. `describeRoute` no longer reads two false tight turns on a straight track that crosses the antimeridian, no longer counts a turn between 89.5° and 90° as a tight turn (the bound is "at least 90°"), and no longer throws `RangeError` on a Route with a very long Stretch. `greatCircleDistance` is exported: it is the one distance function of the SDK, so a stored `track[].distance` and the loop check agree. `GpxParsingError`, `createGpxParsingError` and `GpxParsingReason` are exported beside the other formats' parsing errors, with a new reason `invalid_coordinate`.
