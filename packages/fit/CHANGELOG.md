# @kaiord/fit

## 10.6.0

### Patch Changes

- e1b6176: State the license precisely: the package's own code is MIT, and it depends on Garmin's FIT SDK (`@garmin/fitsdk`), which Garmin licenses under its FIT Protocol License Agreement, not MIT. The README's License section and the package description say so.
- b11935e: The landing and the READMEs say only what the code makes true, and every claim on them points to its proof in the claims register (`claims/landing.json`, `claims/readme.json`). Kaiord is described as two products, the Kaiord SDK and the Kaiord App, and KRD as the SDK's internal canonical model. "No backend" and "nothing leaves your device" give way to the real statement: no accounts and no user data stored on Kaiord's servers, and data leaves the device only to destinations the athlete set up. "Lossless" and "round-trip safe" are withdrawn until each format has a Round-trip test. The landing's code example now imports `fromBinary` and `toText` from `@kaiord/core`, where they live.
- 222a105: Every format the Kaiord SDK reads and writes has a Round-trip test. `@kaiord/core` exports `diffRoundTrip`, which compares every value of two KRDs within `DECLARED_TOLERANCES` (time ±1 s, distance ±1 m, power ±1 W or ±1 % FTP, heart rate ±1 bpm or ±0.5 % of maximum, cadence ±1 rpm, pace ±0.01 m/s), and one Round-trip contract per format (`FIT_ROUND_TRIP`, `TCX_ROUND_TRIP`, `ZWO_ROUND_TRIP`, `GCN_ROUND_TRIP`) naming, with a reason, each field the format cannot carry; `@kaiord/core/test-utils` exports `buildRoundTripCases` and `roundTripReport` to run them. The tests found and fixed: FIT wrote the manufacturer `dynastream` as `dynastreamOem`, dropped a Garmin product name, did not write workout notes to the workout description, and failed to write a note longer than the 254 bytes of a FIT string (it is now cut on a character boundary); TCX and Garmin Connect dropped workout notes, now written as the TCX `Notes` and the Garmin Connect workout `description`. `@kaiord/core/test-utils` also exports `firstReadReport` and `sourceValuesOf`, which check that the first read of a real file keeps every field KRD can hold; that check found and fixed: TCX skipped lap-button (`UserInitiated_t`), calorie and heart-rate-below steps and read a custom heart-rate zone in beats per minute and a `Cadence_t` target as no target; Garmin Connect read a `cadence.zone` target as no target, dropped a stroke or equipment given only by its id, and replaced the workout's `createdDate` with the time it was read.
- Updated dependencies [6ed56a4]
- Updated dependencies [b11935e]
- Updated dependencies [222a105]
  - @kaiord/core@10.6.0

## 10.5.2

### Patch Changes

- 12ff1c6: Internal cleanup with no behaviour change: drop test-only helpers and an unused duration module from `@kaiord/zwo` (reusing core `isRepetitionBlock`/`zoneToPercentFtp`), derive `FitTargetData` from `FitWorkoutStep` and remove an unreachable equipment fallback in `@kaiord/fit`, and document that `@kaiord/tcx`'s `createXsdTcxValidator` only checks XML well-formedness. Writer output is unchanged for valid KRD; the only difference is that a malformed step carrying `repeatCount` but no `steps` is now encoded as a plain step by the Zwift writer instead of throwing a `TypeError`.
- Updated dependencies [b482dfe]
  - @kaiord/core@10.5.2

## 10.5.0

### Patch Changes

- c5070f0: Add an internal `maxOutputBytes` option to the FIT writer that bounds the
  encoder's output buffer. The Garmin SDK always reserves a resizable buffer
  with a 500 MB ceiling, which a Cloudflare Worker isolate refuses; the option
  needs the monorepo's patched `@garmin/fitsdk` and throws without it. Writers
  created without the option behave exactly as before.
- Updated dependencies [2fe08dc]
  - @kaiord/core@10.5.0

## 10.4.0

### Minor Changes

- aa47f14: FIT custom power ranges stored as percent FTP (raw values below the 1000 watts offset) are now read as power ranges with `basis: "percent_ftp"`, and such ranges are written without the +1000 watts offset, mirroring single `percent_ftp` targets. Previously a percent-FTP range was read as watts with the same numbers, and written back with the watts offset.

  Fractional percent-FTP values are rounded to FIT's integer encoding for single and ranged targets, and the reader drops (with a warning) a custom power range that mixes a %FTP bound with a watts bound, since KRD cannot represent it without changing its meaning.

### Patch Changes

- Updated dependencies [69dfb8c]
- Updated dependencies [aa47f14]
  - @kaiord/core@10.4.0

## 10.3.0

### Patch Changes

- 28c51e2: Activity FIT files import again. The FIT reader rejected every recorded activity (`Activity.fit`, pool swims, multisport, files with developer data) with a ZodError, because the session, lap, record and event schemas expected `timestamp` and `startTime` as numbers while the Garmin SDK decoder returns them as `Date`. Session and lap durations were also divided by 1000 although the decoder already returns seconds (a one-hour activity came out as 3.6 s), and a lap's swim stroke, which the decoder returns as a name such as `freestyle`, was rejected. Records that carry no timestamp cannot be placed on the timeline, so they are now dropped with a warning instead of failing the whole import.
- 1f39d02: FIT workouts now use the profile's heart-rate and power offsets (absolute bpm + 100, absolute watts + 1000) for custom HR and power target ranges, for `hrLessThan`/`powerLessThan`/`powerGreaterThan` conditions and for repeat-until HR and power conditions. Before this fix, the writer emitted these values without the offset, so a Garmin device read a 200-250 W range as 200-250 % FTP and a 130 bpm condition as 130 %. The reader kept the raw value for HR ranges and every HR and power condition, so Garmin's `hrLessThan` 225 was read as 225 bpm instead of 125 bpm. A repeat-until step's `targetValue` holds its repeat condition, and the reader no longer reads that value as a target.
- 0baa275: FIT workouts written by kaiord keep their durations, targets and repeat blocks. The Garmin SDK encoder writes only main fields, so values the writer set under sub-field names (`durationDistance`, `targetPowerZone`, `repeatSteps`, custom target ranges) were silently dropped, and a re-imported workout lost its distances, targets and repeats. Messages are now written with their main fields filled and in profile field order (the encoder otherwise put values in the wrong slots when it reused a definition). Repeat-until conditions (time, distance, calories, heart rate, power) are written and read through the profile's `repeat*` sub-fields, a swim stroke target is read from the decoder's stroke name, and a single cadence or pace value reads back as a value rather than an equal range.
- Updated dependencies [791740f]
- Updated dependencies [8119609]
  - @kaiord/core@10.3.0

## 10.2.0

### Patch Changes

- 3b3f6be: Internal code reduction, no behavior change.

## 10.1.2

### Patch Changes

- 4e1e2f7: Bump runtime dependencies in the minor-and-patch group: @noble/hashes 2.3.0 (core), @garmin/fitsdk 21.213.0 (fit), @ai-sdk/anthropic 4.0.39 / @ai-sdk/google 4.0.44 / @ai-sdk/openai 4.0.41 / ai 7.0.66 (ai). Regenerated the Gemini model catalog, which now includes gemini-3.7-flash.
- Updated dependencies [4e1e2f7]
  - @kaiord/core@10.1.2

## 10.1.0

### Minor Changes

- 23974fe: Carry visceral fat rating and basal metabolic rate through body composition.
  The KRD `bodyComposition` schema gains optional `visceralFatRating` (unitless)
  and `basalMetabolicRateKcal` (kcal/day) fields, and the FIT `body_composition`
  converter now maps both directions (FIT `visceralFatRating`/`basalMet` ↔ KRD),
  so scales reporting them no longer silently drop the values. BMR is carried as
  real kcal because the @garmin/fitsdk Encoder/Decoder auto-applies the FIT
  profile scale (4) for `basal_met`.
- f3aed23: Add an encodable Garmin body-composition upload path. `encodeBodyCompositionFit`
  turns a KRD carrying weight and/or body composition into real FIT file bytes by
  emitting a `weight_scale` (mesgNum 30) message: the `@garmin/fitsdk` v21.208.0
  Profile has no `body_composition` (mesgNum 41), so a real `Encoder` throws on it.
  The `weight_scale` message carries weight plus the composition fields
  (percentFat, percentHydration, visceralFatRating, boneMass, muscleMass, basalMet,
  bmi) at real values — proven by a real-SDK byte round-trip. The FIT-encode entry
  now exposes a shared `encodeFitMessages` used by both the workout writer and this
  upload path.

### Patch Changes

- e872f82: Internal code reduction, no behavior change.
- 3ef9b7f: Stop double-scaling bone/muscle/weight in the FIT body-composition and
  weight-scale converters. The `@garmin/fitsdk` Encoder/Decoder auto-applies the
  FIT profile scale (100) for the `weight`, `muscleMass`, and `boneMass` fields,
  so the mappers now carry real kilograms end-to-end. The previous manual ×100
  was a double scale that overflowed the uint16 raw and corrupted the value on a
  real byte encode (e.g. 58.2 kg decoded back as 577.12) — verified and locked
  with a live `@garmin/fitsdk` encode→decode probe.
- Updated dependencies [23974fe]
- Updated dependencies [e33f860]
- Updated dependencies [07a4939]
- Updated dependencies [ec4b349]
  - @kaiord/core@10.1.0

## 10.0.0

### Minor Changes

- 63c4cb6: Preserve Train2Go coach instructions (including YouTube/Dropbox links) through
  import → KRD → export.

  - **KRD**: `workoutSchema` gains an optional workout-level `notes` field for
    coach instructions (distinct from per-step `notes`), documented in the KRD
    format spec. No length cap in KRD; adapters truncate best-effort.
  - **ZWO**: workout-level `notes` round-trips as the ZWO workout `description`
    (legacy `extensions.zwift.description` still read for backward compatibility).
  - **FIT/Garmin**: workout-level `notes` are attached best-effort to the first
    step's note, truncated to the 256-char FIT limit (an acknowledged
    format constraint, surfaced via the existing truncation warning).
  - **SPA editor**: the coach description now flows into the converted workout's
    KRD `notes` (not just the sidebar `raw.description`), is prefetched on demand
    before AI/manual conversion when a weekly import left it unloaded, and is
    viewable/editable in the workout metadata editor.

### Patch Changes

- 6025135: chore(deps): bump the minor-and-patch group across 1 directory with 47 updates
- 32c4c1c: chore(deps-dev): bump @types/node from 25.7.0 to 26.1.0
- 95da9fa: Internal code-reduction sweep: remove dead files, unused re-exports and types,
  consolidate genuine duplication, and drop redundant constructs across packages.

  No public API or runtime behavior change — every removed symbol was unused
  (grep-confirmed across the monorepo) and none belonged to a package's published
  `src/index.ts` surface. The `@kaiord/zwo` `zod` dependency is dropped (its only
  users were the deleted schemas). All test suites stay green and coverage is at
  or above baseline in every package.

- 5618bf6: Internal code reduction, no behavior change.
- 0841993: Point every package's `homepage` at its kaiord.com docs page instead of the
  package's own npm page (a circular link), and broaden `keywords` with the
  search terms people actually use (fit-parser, fit-converter, zwift-workout,
  tcx-parser, garmin-connect-api, mcp-server, fit-to-tcx, …) so the packages
  surface in npm and search-engine queries. `@kaiord/mcp` also gains the
  `mcpName` field and a `server.json` so it can be published to the official
  MCP registry (registry.modelcontextprotocol.io).
- Updated dependencies [6025135]
- Updated dependencies [e167efe]
- Updated dependencies [32c4c1c]
- Updated dependencies [95da9fa]
- Updated dependencies [372db2c]
- Updated dependencies [dfa21e6]
- Updated dependencies [9f08136]
- Updated dependencies [d777295]
- Updated dependencies [0841993]
- Updated dependencies [63c4cb6]
- Updated dependencies [a2a5b12]
- Updated dependencies [78c1866]
  - @kaiord/core@10.0.0

## 9.2.0

### Patch Changes

- 73a2ce4: feat(cli): semantic failure exit codes. A single typed `mapErrorToExitCode` replaces the previous divergent mappers and message-substring matching; new `ENVIRONMENT_ERROR` (missing bundled schema/dependency → reinstall hint) and `SERVICE_ERROR` (Garmin Connect API/network) codes mean environmental and external-service failures no longer collapse into `UNKNOWN_ERROR`. A single `FORMAT_REGISTRY` now sources the format vocabulary.

  fix(garmin): `WorkoutSummary.sport` now carries KRD sport vocabulary (via the sport mapper) instead of the raw Garmin `sportTypeKey`.

  Internal semantic hardening with no other behavior changes: lossy adapter conversions (zwo watts→%FTP, garmin truncation / unknown-enum / REPS, tcx-zwo intensity narrowing) now emit named `Lossy conversion:` warnings with named assumed/fallback constants; duplicated domain rules are single-sourced (fit bpm offset and zone bounds, fit FIT-timestamp helper, core health version gate, garmin-connect retry policy); core round-trip methods gained honest port-level names (`validateBinaryRoundTrip`/`validateKrdRoundTrip`) with deprecated FIT-named aliases; MCP tool errors carry a machine-readable `structuredContent.error` classification and `kaiord_get_recovery_status` reports `skipped`.

- Updated dependencies [73a2ce4]
- Updated dependencies [bad73d3]
- Updated dependencies [cfb1b06]
  - @kaiord/core@9.2.0

## 9.1.0

### Minor Changes

- 2678d66: Widen the KRD sport vocabulary to the full Garmin FIT taxonomy

  The KRD domain `sport` enum is widened from 4 values (cycling/running/swimming/
  generic) to the full FIT `Sport` taxonomy (snake_case), so workouts can carry
  their real sport (training, rowing, hiking, tennis, cross-country skiing, …)
  instead of collapsing to `generic`. The change is additive — every prior value
  stays valid.
  - **core**: full FIT-anchored `sportSchema` + a new `sportCategory()` classifier
    (cycling/running/swimming/other) that drives all capability-dependent logic.
  - **fit**: bidirectional camelCase↔snake_case sport mapper wired into the
    metadata/session/lap read+write paths, so multi-word sports encode without
    throwing and decode without falling back to cycling.
  - **tcx/zwo**: lossy-format sport collapse now derives from `sportCategory()`
    (TCX → Running/Biking/Other; ZWO → bike/run) instead of exhaustive tables, so
    growing the vocabulary never breaks these adapters.
  - **workout-spa-editor**: coaching activities map onto a real (sport, subSport)
    pair (e.g. Stretching → training/flexibility_training, Gym →
    training/strength_training, Rowing → rowing/indoor_rowing); the editor heading
    shows the humanized sport. Non-endurance sports behave like `generic` for zones.

### Patch Changes

- 45a788a: Audit hardening: stricter domain validation and internal robustness.
  - `@kaiord/core`: range targets (power/heart-rate/pace/cadence) now enforce
    `min <= max`; physical bounds added (watts 0-5000, percent FTP 0-1000,
    bpm 0-300, percent max 0-100, pace 0-30 m/s, cadence 0-300 rpm, pool
    length 1-655 m). Inputs outside these bounds — previously accepted
    silently — now fail schema validation. Internal layout: the round-trip
    validation use case moved into the `application` layer and the Profile
    Snapshot protocol contract into a new guarded `protocol/` layer; the
    public API surface is unchanged.
  - `@kaiord/fit`, `@kaiord/zwo`, `@kaiord/garmin`, `@kaiord/garmin-connect`,
    `@kaiord/cli`: internal hardening under `noUncheckedIndexedAccess`
    (defensive guards on indexed access), converter renames, and test
    coverage expansion. No public API changes.

- Updated dependencies [45a788a]
- Updated dependencies [2678d66]
  - @kaiord/core@9.1.0

## 9.0.0

### Major Changes

- a015501: KRD v2.0 — adds six health metrics (sleep, weight, HRV, daily wellness, body composition, stress) as first-class KRD types with bidirectional FIT adapter support.
  - **@kaiord/core**: new health sub-schemas (`sleepRecordSchema`, `weightMeasurementSchema`, `hrvSummarySchema`, `dailyWellnessSchema`, `bodyCompositionSchema`, `stressEpisodeSchema`); six new KRD `type` enum values (`sleep_record`, `weight_measurement`, `hrv_summary`, `daily_wellness`, `body_composition`, `stress_episode`); health sub-schemas enforce `version` ∈ `2.x` (root `krdSchema.version` remains `\d+\.\d+`).
  - **@kaiord/fit**: bidirectional converters for the six health metrics; seven new FIT message numbers registered (`WEIGHT_SCALE`, `MONITORING`, `MONITORING_INFO`, `SLEEP_LEVEL`, `HRV_STATUS_SUMMARY`, `HRV_VALUE`, `STRESS_LEVEL`, `BODY_COMPOSITION`); round-trip tests for sleep / weight / HRV / daily / stress against real Garmin fixtures (`test-fixtures/fit/`).
  - **@kaiord/tcx, @kaiord/zwo, @kaiord/garmin**: workout-only writers now throw `UnsupportedKrdTypeError` when fed a health KRD instead of silently discarding it. **Breaking** for callers that fed unsupported KRDs to these writers.
  - **@kaiord/mcp**: five new tools — `kaiord_get_health_summary`, `kaiord_get_sleep_history`, `kaiord_get_weight_history`, `kaiord_get_hrv_history`, `kaiord_get_recovery_status` — stateless, file-array input, parse FIT health files via the standard pipeline.
  - **@kaiord/workout-spa-editor**: Dexie v16 with six health repositories (`healthSleep`, `healthWeight`, `healthHrv`, `healthDaily`, `healthBodyComposition`, `healthStress`); Health Hub routes under `/health/*`; FIT health files now route to the health pipeline instead of being ignored.

### Patch Changes

- Updated dependencies [a015501]
- Updated dependencies [82a7467]
- Updated dependencies [275c221]
- Updated dependencies [d597cb4]
  - @kaiord/core@9.0.0

## 8.0.0

### Patch Changes

- Updated dependencies [581239f]
  - @kaiord/core@8.0.0

## 7.1.1

### Patch Changes

- 4fc4308: Internal build + CI hardening release. No public API changes, no runtime behavior changes.
  - **TypeScript 6.0.3**: toolchain migrated from TS 5.9.3 across all packages. Consumers can now opt into TS 6 without hitting `baseUrl` deprecation warnings in shipped type declarations.
  - **Dedupe vite to 8.x**: removed the dual-vite-major state in the lockfile (vite 7.3 was coming in via vitepress alpha). `pnpm.overrides` forces a single major.
  - **Dependabot sweep**: @garmin/fitsdk 21.200→21.201, vitest 4.1.4→4.1.5, tailwindcss 4.2.2→4.2.4, lucide-react 1.8→1.11, vue 3.5.32→3.5.33, ora 9.3→9.4, @codecov/vite-plugin 1.9→2.0, @fission-ai/openspec 1.3.0→1.3.1, plus 3 GitHub Actions version bumps.
  - **CI hardening**: Link-checker is now a required status check + lychee pinned to v0.24; `enforce_admins` enabled on main branch protection; CHANGELOG.md excluded from cspell; `pnpm-lock.yaml` excluded from prettier (eliminates a recurring push-time reformat loop).
  - **Build watchdog**: `scripts/check-tsup-ignoredeprecations.mjs` auto-fails lint the day tsup fixes [egoist/tsup#1388](https://github.com/egoist/tsup/issues/1388), so the repo self-heals to drop the last remaining `ignoreDeprecations` silencer without manual tracking.

  No API additions, removals, or behavioral changes. Published packages consume the same surface as 7.0.0.

- Updated dependencies [4fc4308]
  - @kaiord/core@7.1.1

## 7.0.0

### Major Changes

- 99271a8: Drop Node.js 20 support. Minimum required runtime is now Node.js 22.12.0.

  Node.js 20 reaches end-of-life on 30 April 2026. Upstream dependencies (cspell v10, jsdom 29.0.2, @eslint/js v10) have already dropped support. Bump your Node.js toolchain to 22.x (Maintenance LTS) or 24.x (Active LTS).

### Patch Changes

- Updated dependencies [99271a8]
  - @kaiord/core@7.0.0

## 4.8.1

### Patch Changes

- 2bb0ffd: Internal: lint fixes, vitest config, and type import cleanup across adapter packages

## 4.7.2

### Patch Changes

- 2377eaa: Update production dependencies: @garmin/fitsdk 21.194.0, fast-xml-parser 5.3.6

## 4.7.1

### Patch Changes

- a4cb756: Fix zone validation for power and pace targets during FIT import

## 4.5.3

### Patch Changes

- 6cc9ccb: Add comprehensive unit tests for target converters, duration converters, workout converters, and CLI utilities to close coverage gaps

## 4.3.0

### Minor Changes

- 3cea716: feat(mcp): add MCP server package exposing Kaiord tools to AI agents
  - New `@kaiord/mcp` package with 6 tools, 3 resources, and 2 prompts for Claude Desktop/Code integration
  - Upgrade Zod from v3 to v4 across all packages (`z.uuid()`, `z.iso.datetime()`, native `z.toJSONSchema()`)
  - Remove `zod-to-json-schema` dependency in favor of native Zod v4 JSON schema generation

### Patch Changes

- Updated dependencies [3cea716]
  - @kaiord/core@4.3.0

## 4.1.3

### Patch Changes

- 74edc44: Update package description to reflect health & fitness data framework branding
- Updated dependencies [74edc44]
  - @kaiord/core@4.1.3

## 4.0.0

### Major Changes

- d3fa555: BREAKING: Rename KRD types for explicit separation (workout -> structured_workout, activity -> recorded_activity)

  This is a breaking change to the KRD format schema:
  - **Type field values changed**: `"workout"` -> `"structured_workout"`, `"activity"` -> `"recorded_activity"`
  - **Extension key renamed**: `extensions.workout` -> `extensions.structured_workout`
  - **Metadata field removed**: `metadata.fileType` removed (redundant with root `type`)
  - **Event types prefixed**: All event types now use `event_` prefix (e.g., `"start"` -> `"event_start"`, `"workout_step"` -> `"event_workout_step_change"`)
  - **Activity data relocated**: Recorded activity data (sessions, laps, records, events) moved from `extensions.recorded_activity` to top-level KRD fields

  Old KRD files will need to be re-exported. No backward compatibility migration is provided.

### Patch Changes

- Updated dependencies [d3fa555]
  - @kaiord/core@4.0.0

## 3.0.0

### Major Changes

- 9cfdf44: Extract format adapters from @kaiord/core into separate packages for modular installation.

  Breaking changes:
  - `createDefaultProviders()` now accepts an optional `AdapterProviders` parameter
  - Provider properties for adapters are now optional (undefined when adapter not installed)
  - Format adapter code moved from `@kaiord/core` to `@kaiord/fit`, `@kaiord/tcx`, `@kaiord/zwo`

  New packages:
  - `@kaiord/fit` - FIT format adapter with Garmin FIT SDK
  - `@kaiord/tcx` - TCX format adapter with fast-xml-parser
  - `@kaiord/zwo` - ZWO format adapter with fast-xml-parser and XSD validation
  - `@kaiord/all` - Meta-package for backward compatibility (includes all adapters)

  Migration: Replace `@kaiord/core` with `@kaiord/all` for identical behavior, or install adapters selectively for smaller bundles.

### Patch Changes

- 9cfdf44: Consolidate test fixtures to shared monorepo location
  - Moved all test fixtures to `/test-fixtures/` directory
  - Updated fixture loaders in @kaiord/core/test-utils
  - Removed fixture duplication across adapter packages
  - Fixed @kaiord/core to not publish fixtures to npm
  - Reduced package sizes by ~120KB

- Updated dependencies [9cfdf44]
- Updated dependencies [9cfdf44]
  - @kaiord/core@3.0.0

## 2.0.1

### Patch Changes

- 0a756dd: feat: add Node.js 24 Active LTS support

  Add comprehensive Node.js 24.x (Active LTS) support to all packages and CI workflows while maintaining backward compatibility with Node.js 20.x and 22.x.

  **Changes:**
  - Add Node.js 24.x to CI test matrices (lint, test, test-frontend)
  - Upgrade @types/node from ^20.11.0 to ^24.0.0 across all packages
  - Update deployment workflows to use Node.js 24.x (release, deploy-spa-editor, security)
  - Update documentation to recommend Node.js 24.x as the preferred version
  - Maintain Node.js >=20.0.0 engine requirement for backward compatibility

  **Breaking Changes:** None

- Updated dependencies [0a756dd]
  - @kaiord/core@2.0.1

## 2.0.0

### Major Changes

- dcc0cac: Extract format adapters from @kaiord/core into separate packages for modular installation.

  Breaking changes:
  - `createDefaultProviders()` now accepts an optional `AdapterProviders` parameter
  - Provider properties for adapters are now optional (undefined when adapter not installed)
  - Format adapter code moved from `@kaiord/core` to `@kaiord/fit`, `@kaiord/tcx`, `@kaiord/zwo`

  New packages:
  - `@kaiord/fit` - FIT format adapter with Garmin FIT SDK
  - `@kaiord/tcx` - TCX format adapter with fast-xml-parser
  - `@kaiord/zwo` - ZWO format adapter with fast-xml-parser and XSD validation
  - `@kaiord/all` - Meta-package for backward compatibility (includes all adapters)

  Migration: Replace `@kaiord/core` with `@kaiord/all` for identical behavior, or install adapters selectively for smaller bundles.

### Patch Changes

- Updated dependencies [dcc0cac]
  - @kaiord/core@2.0.0
