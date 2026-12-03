## Context

The target experience is "given a workout, suggest a route". The coach's
sessions that motivated it are RPE-based road sessions whose demands are about
terrain: a sustained climb or descent of a given duration, short ramps, a
gentle 2–3 % slope, linked turns, rolling terrain, and whether the road is
known. Most of those are properties of a **stretch** of a route, not of the
route as a whole, and several ("low traffic", "a quiet place for drills")
cannot be computed from a GPX at all.

Facts about the codebase this design rests on:

- KRD `type` already admits `"course"`. `krdRecordSchema` types
  `position {lat, lon}`, `altitude` (m) and cumulative `distance` (m), but its
  `timestamp` is **required** (`z.iso.datetime()`), and a planned GPX route has
  no times. `extensions.course` is reserved as `z.unknown()`.
- `TextReader` in `core/ports/format-strategy.ts` already names GPX as an
  intended format. No GPX code exists.
- `@kaiord/fit` writes courses by copying `krd.records` verbatim into FIT
  record messages, so a Garmin export needs timestamped records at write time.
- `fast-xml-parser` is already a dependency of `@kaiord/tcx` and `@kaiord/zwo`.
- The SPA has no map library and no geographic code.

## Goals / Non-Goals

- **Goal**: a GPX becomes a persisted route with a terrain description that a
  later change can match a workout demand against.
- **Goal**: the description works anywhere in the world, offline, from the GPX
  alone.
- **Goal**: the tag vocabulary can grow without invalidating stored routes.
- **Non-goal**: anything that depends on the athlete (time, familiarity,
  manual tags), on a workout (demand, matching), or on a network service
  (DEM, OpenStreetMap, maps).

## Decisions

### A route is a KRD course; geometry lives in a typed track under `extensions.course` (domain)

The GPX reader emits `type: "course"` and writes
`extensions.course.track`: an ordered list of points, each
`{ lat, lon, altitude?, distance }` with `distance` cumulative in metres. Core
exports a `courseTrackSchema` for that content. `krdSchema` keeps
`extensions.course` as `unknown`, so nothing that parses KRD today changes.

`records` was the first choice and was measured out: every record requires a
`timestamp`, and a planned route has none. The three ways through it:

| Option                                              | Cost                                                                                                                    |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Typed track under `extensions.course` (**chosen**)  | Step 5 needs a small track → records conversion at FIT export time                                                      |
| Make `record.timestamp` optional                    | Changes the exported `KRDRecord` type for every consumer of a published package; a breaking change for one new use case |
| Keep `records` and let the reader invent timestamps | The canonical format would carry times nobody recorded                                                                  |

The export-time conversion is where synthetic times belong anyway: by step 5
the athlete's time estimate exists, so the course sent to Garmin can carry a
meaningful virtual-partner pace instead of an arbitrary one.

Also rejected: a separate `Route` type outside KRD — it would sit outside "all
conversions go through KRD".

Approved on 2026-12-03, before implementation, because it fixes the shape of a
KRD extension.

### Analysis is a pure domain function, separate from the reader (domain)

`analyzeRoute(krd)` lives in `core/src/domain/route/` and takes a KRD course
with a valid course track.
It is not part of `@kaiord/gpx`, so a route arriving later from a FIT course or
an account import is analysed by the same code. It imports nothing but domain
modules.

### Elevation comes from the file, smoothed (domain)

Altitude is taken from the GPX and resampled to a fixed 25 m step, then gain
and loss are accumulated with a 3 m hysteresis so GPS and barometer jitter does
not inflate them. A route with no altitude, or altitude on fewer than half its
points, is imported with relief `unknown`: distance, loop and turns are still
computed, climbs and descents are not. Rejected for now: recomputing against a
national DEM — it gives one criterion across sources but needs the network and
covers one country; it can be added later as an optional adapter behind a port
without changing stored routes' shape.

### Segments are first-class output (domain)

The analysis returns an ordered list of segments, each with `kind`,
`start_distance_m`, `length_m`, `average_grade_pct` and `max_grade_pct`.
Initial thresholds, to be tuned against real routes:

| Kind                | Length        | Average grade |
| ------------------- | ------------- | ------------- |
| `sustained_climb`   | ≥ 500 m       | ≥ 3 %         |
| `short_climb`       | 100 m – 500 m | ≥ 4 %         |
| `sustained_descent` | ≥ 500 m       | ≤ −3 %        |
| `gentle_grade`      | ≥ 200 m       | 1 % – 3.5 %   |

Thresholds are named constants in one module. Segment **duration** is not
computed here: it depends on the athlete and belongs to step 2.

### Tags are a closed, versioned vocabulary shared with future demands (domain)

Tags are snake_case identifiers, never display text, so the same vocabulary can
later label a workout demand in any language. A tag is `{ id, measure? }`.
Computed tags in vocabulary version 1:

- one relief class from gain per kilometre: `flat` (< 5 m/km), `rolling`
  (5–10), `hilly` (10–15), `mountainous` (> 15);
- `sustained_climb`, `short_climb`, `sustained_descent`, `gentle_grade` when
  at least one such segment exists, with the longest segment's length as
  measure;
- `tight_turns` when the route has turns whose heading changes ≥ 90° within
  25 m, with the count as measure.

The stored analysis records `vocabulary_version`. When the app's version is
newer, the analysis is recomputed from the stored KRD — the KRD is the source
of truth, the analysis is a cache. Manual tags (step 2) will share the id space
but are stored separately so recomputation never erases them.

### Loop detection (domain)

A route is a loop when start and end are within 200 m. Otherwise it is
`point_to_point`. Out-and-back detection is deferred.

### GPX reading rules (adapter)

- `trk`/`trkseg`/`trkpt` and `rte`/`rtept` are both read. Multiple tracks or
  segments are concatenated in file order.
- Waypoints (`wpt`) are ignored in this change; per `conversion-loss-honesty`
  the reader reports that they were dropped rather than staying silent.
- A file with fewer than two points, or coordinates out of range, is rejected
  with a typed error.
- Input is bounded (file size and point count) before parsing.
- `metadata.sport` is `cycling`; GPX `name` becomes the course name.

### Persistence (SPA adapter)

A new Dexie table `routes`, keyed by `id` with a `profileId` index, holds the
KRD course, the cached analysis and the import timestamp. It is reached through
a persistence port per `spa-persistence-port`; no Zustand store touches it
(`check-no-zustand-writethrough`). A route's name and file name are external
text: they are never interpolated into toasts or `console.*`
(`check-no-pii-leakage`).

### UI (SPA)

A lazily loaded `/routes` page, registered per `spa-routing`, with an import
control, a list, and a card per route. The elevation profile is drawn with the
existing chart conventions and palette roles; segments are marked on it. No map
dependency is introduced.

## Risks / Trade-offs

- **Elevation quality varies by source.** Two files of the same road can
  disagree on gain. Accepted for step 1; revisit when matching shows it hurts.
- **Thresholds come from thirteen beginner sessions.** Expert demands (long
  uninterrupted flats, chained passes) are not covered. The version field is
  the mitigation.
- **`tight_turns` from geometry is approximate.** Sparse tracks under-count.
- **Tag labels need translation.** Tag ids are not display text; their labels
  go through `@kaiord/i18n` like the rest of the SPA's strings.
- **Empty library.** Nothing is suggested or shown until the user imports
  files. External route sources are step 5.

## Privacy and licensing

Routes stay in the browser; nothing is uploaded. No third-party GPX and no real
athlete's session may be committed: fixtures are synthetic.
