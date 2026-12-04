---
"@kaiord/core": minor
---

KRD format version 2.1: a KRD of type `course` can carry the path of a Route in a top-level `track`, an ordered list of two or more points with `lat`, `lon`, cumulative `distance` in metres and optional `altitude`, and no time. `krdSchema` rejects a coordinate out of range (naming the point and the field), a distance smaller than the point before it, a `track` on any of the six health types, and a `track` in a document declaring a version before 2.1. Every 1.0 and 2.0 document stays valid unchanged. The published JSON Schema (`schema/krd.json`) describes `track`, and `krdTrackSchema`, `krdTrackPointSchema`, `KRDTrack` and `KRDTrackPoint` are exported.
