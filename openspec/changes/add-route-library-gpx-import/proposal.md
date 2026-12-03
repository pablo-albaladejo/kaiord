## Why

An athlete with a coached bike session has to work out alone which road fits
it. The coach writes the demand in prose — "2 × 3–4' on a known descent", "15'
sustained climb", "a quiet flat street for standing starts" — and no consumer
tool takes a session and returns a real route that satisfies it. Kaiord already
holds both halves that such a suggestion needs: the coach's sessions (Train2Go)
and the athlete's profile (FTP, weight, power zones). What it has no notion of
is a route. There is no GPX reader, no geographic metric, and the KRD `course`
type is reserved but unused outside the FIT adapter.

This change is the first of a ladder that ends at "given a workout, suggest a
route from my library". It delivers the base every later step reads: import a
GPX, keep it, and describe its terrain in a vocabulary a workout can later be
matched against.

The ladder, for context (only step 1 is in scope here):

1. **Import a GPX and see its terrain card** — this change.
2. Personal time estimate (power, weight, comfortable descent speed) and manual
   tags, including "known".
3. Suggestion from a hand-written demand: top three routes with the reason.
4. AI reads the coach's session and proposes the demand for the athlete to
   correct.
5. Reverse direction, send to Garmin as a course, account imports, routes from
   other riders.
6. A beginner plan as a portable template (a sequence of demands).

## What Changes

- Add **`@kaiord/gpx`**, a new published format adapter: a `TextReader` that
  turns a GPX 1.1 track or route into a KRD of `type: "course"`, carrying the
  geometry as a typed track (latitude, longitude, altitude, cumulative
  distance) under `extensions.course`. Reader only; no writer.
- Add **route analysis to `@kaiord/core`** (domain, pure): distance, smoothed
  elevation gain and loss, loop detection, climb/descent segment detection, and
  a **closed, versioned tag vocabulary** computed from the geometry
  (`sustained_climb`, `short_climb`, `sustained_descent`, `gentle_grade`,
  `tight_turns`, and one relief class of `flat` / `rolling` / `hilly` /
  `mountainous`). Tags that need one carry a measure.
- Add a **Routes page to the SPA**: import one or more GPX files, persist each
  route per profile in Dexie, and show a card with its metrics, tags, segment
  list and an elevation profile with the segments marked. No map.

## Impact

- **Affected packages**: `@kaiord/gpx` (new, published), `@kaiord/core`
  (domain only — no new port, the existing `TextReader` strategy is reused),
  `@kaiord/workout-spa-editor` (new page, new Dexie table, new persistence
  port method set).
- **Hexagonal layers**: adapter (`@kaiord/gpx`), domain (`core/domain/route`),
  SPA application + Dexie adapter + UI.
- **New publishable package**: requires `.changeset/config.json` (`linked`),
  `changeset-bot.yml` (`PUBLISHABLE`), `release.yml` (`paths`), `ci.yml`
  (detect-changes filter, docs-only skip chain, `test` matrix, `THRESHOLD` arm,
  `build` verify loop), `codecov.yml` (flag), `scripts/create-github-releases.js`
  and the `consume-build-artifacts` default. `check-bridge-ci-coverage.test.mjs`
  fails until all are present.
- **No breaking change** to the public API. `extensions.course` is `unknown`
  today; this change adds an exported schema for its content and leaves
  `krdSchema` itself as it is. See the first decision in `design.md` for the
  alternative that was measured and rejected.
- **Existing specs referenced**: `krd-format`, `adapter-contracts`,
  `hexagonal-arch`, `spa-persistence-port`, `spa-routing`,
  `conversion-loss-honesty`.
- **Not in scope**: time estimates, manual tags, familiarity, suggestion,
  AI demand extraction, maps, reverse direction, Garmin export, DEM elevation
  correction, surface or traffic data, gravel, standalone places, GPX writing.
