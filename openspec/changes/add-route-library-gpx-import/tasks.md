## 1. GPX reader (`@kaiord/gpx`)

- [ ] 1.1 Scaffold the package from `@kaiord/tcx` (tsdown, vitest, tsconfig,
      `AGENTS.md`, `README.md`) with `fast-xml-parser` and `@kaiord/core`.
- [ ] 1.2 Add `courseTrackSchema` and its type to `@kaiord/core` domain
      schemas with tests (shape approved in `design.md`).
- [ ] 1.3 Test then implement point extraction for `trk`/`trkseg`/`trkpt` and
      `rte`/`rtept`, concatenating segments in file order.
- [ ] 1.4 Test then implement cumulative distance (haversine) and the
      track-point mapper.
- [ ] 1.5 Test then implement rejection: not GPX, fewer than two points,
      coordinates out of range, size and point limits.
- [ ] 1.6 Test then implement the `Lossy conversion:` warnings for waypoints
      and timestamps.
- [ ] 1.7 Export `gpxReader` and `createGpxReader`; add synthetic GPX fixtures
      (flat loop, climb and descent, no elevation, multi-segment).
- [ ] 1.8 Wire the new package into `.changeset/config.json`,
      `changeset-bot.yml`, `release.yml`, `ci.yml` (filter, skip chain, matrix,
      `THRESHOLD` arm, build verify), `codecov.yml`,
      `scripts/create-github-releases.js` and the `consume-build-artifacts`
      default; `pnpm test:scripts` passes.

## 2. Route analysis (`@kaiord/core`, domain)

- [ ] 2.1 Define the analysis types and the tag vocabulary with its version in
      `domain/route/`.
- [ ] 2.2 Test then implement resampling at a fixed step and hysteresis-based
      gain and loss.
- [ ] 2.3 Test then implement relief status (`unknown` below the altitude
      coverage threshold) and shape (`loop` / `point_to_point`).
- [ ] 2.4 Test then implement segment detection for the four kinds, with
      thresholds as named constants and no overlaps.
- [ ] 2.5 Test then implement tight-turn counting from heading change.
- [ ] 2.6 Test then implement tag derivation (one relief class, segment tags
      with measure, `tight_turns`).
- [ ] 2.7 Export `analyzeRoute`; reject non-course KRD.

## 3. Route library (`@kaiord/workout-spa-editor`)

- [ ] 3.1 Add the `routes` Dexie table in a new schema version and the
      persistence port with its Dexie adapter (list by profile, add, delete).
- [ ] 3.2 Test then implement the import use case: read, analyse, persist,
      and report per-file failures with static messages.
- [ ] 3.3 Test then implement recomputation when the stored vocabulary version
      is older.
- [ ] 3.4 Add the lazily loaded `/routes` page and its navigation entry.
- [ ] 3.5 Build the route card: metrics, tags with measures, segment list,
      empty-relief state.
- [ ] 3.6 Build the elevation profile with marked segments and a text
      alternative, using existing chart conventions and palette roles.
- [ ] 3.7 Add delete with confirmation.

## 4. Verification

- [ ] 4.1 `pnpm -r test`, `pnpm -r build`, `pnpm lint` and `pnpm test:scripts`
      pass with zero warnings.
- [ ] 4.2 `/opsx:verify` against the three specs.
- [ ] 4.3 Add changesets for `@kaiord/gpx` and `@kaiord/core`.
- [ ] 4.4 Manual check: import a real GPX of a known road and compare the card
      with what the rider knows of it; note threshold adjustments.
