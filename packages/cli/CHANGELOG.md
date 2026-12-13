# Changelog

## 10.6.0

### Patch Changes

- b11935e: The landing and the READMEs say only what the code makes true, and every claim on them points to its proof in the claims register (`claims/landing.json`, `claims/readme.json`). Kaiord is described as two products, the Kaiord SDK and the Kaiord App, and KRD as the SDK's internal canonical model. "No backend" and "nothing leaves your device" give way to the real statement: no accounts and no user data stored on Kaiord's servers, and data leaves the device only to destinations the athlete set up. "Lossless" and "round-trip safe" are withdrawn until each format has a Round-trip test. The landing's code example now imports `fromBinary` and `toText` from `@kaiord/core`, where they live.
- Updated dependencies [fbca74d]
- Updated dependencies [6ed56a4]
- Updated dependencies [4c46bd3]
- Updated dependencies [e1b6176]
- Updated dependencies [b11935e]
- Updated dependencies [222a105]
- Updated dependencies [1ff45ff]
  - @kaiord/i18n@0.0.1
  - @kaiord/core@10.6.0
  - @kaiord/garmin@10.6.0
  - @kaiord/fit@10.6.0
  - @kaiord/tcx@10.6.0
  - @kaiord/zwo@10.6.0
  - @kaiord/garmin-connect@10.6.0

## 10.5.1

### Patch Changes

- 65d8b94: Fix `kaiord diff` exiting with 99 (unknown error) for every failure. It now maps errors like the other commands: a missing file exits 2, an unsupported format 1, and an invalid KRD 5.

  `kaiord diff` now applies `.kaiordrc.json` defaults (`json`, `verbose`, `quiet`, `logFormat`), so `json: true` in the config switches diff to JSON output, for its results as well as its failures, like the other commands. Options that fail validation are now reported through the normal error output instead of an unhandled rejection. `kaiord extract-workout --json` now reports failures as JSON on stdout instead of text on stderr. Invalid options now exit 1 (invalid argument) instead of 99 (unknown error), and `--json` (or the config's `json: true`) is honoured for that failure in `inspect`, `validate`, `extract-workout` and `diff`, so the error comes out as JSON on stdout. The exit-code change is not limited to those four: any option or config-file validation error now exits 1 instead of 99, including `convert`, `garmin push`/`login`/`list`, and an invalid `--tolerance-config` file in `validate`.

## 10.5.0

### Patch Changes

- 2fe08dc: `MissingMaxHeartRateError` (a `percent_max` heart-rate target written to Garmin without a max heart rate) now exits with `INVALID_ARGUMENT`, like `MissingFtpError`, instead of `UNKNOWN_ERROR`. It is matched by class and by error name.
- Updated dependencies [2fe08dc]
- Updated dependencies [c5070f0]
- Updated dependencies [2fe08dc]
- Updated dependencies [414f931]
- Updated dependencies [2fe08dc]
- Updated dependencies [2fe08dc]
- Updated dependencies [e33503a]
  - @kaiord/core@10.5.0
  - @kaiord/fit@10.5.0
  - @kaiord/garmin-connect@10.5.0
  - @kaiord/garmin@10.5.0
  - @kaiord/zwo@10.5.0

## 10.4.0

### Minor Changes

- 69dfb8c: **Behaviour change:** `kaiord convert` to GCN and `kaiord garmin push` now require `--ftp <watts>` when the workout has percent-of-FTP power targets. Without it the command exits with code 1 (`MissingFtpError`) and suggests `--ftp`; previously it silently wrote the percentages as watts. Workouts with only watts, watt ranges or power zones are unaffected. An `--ftp` that is not a positive number of watts (`0`, `-5`, `abc`) is rejected before any work with "--ftp must be a positive number of watts".

### Patch Changes

- Updated dependencies [69dfb8c]
- Updated dependencies [69dfb8c]
- Updated dependencies [69dfb8c]
- Updated dependencies [aa47f14]
- Updated dependencies [aa47f14]
- Updated dependencies [aa47f14]
- Updated dependencies [aa47f14]
- Updated dependencies [aa47f14]
  - @kaiord/core@10.4.0
  - @kaiord/garmin-connect@10.4.0
  - @kaiord/garmin@10.4.0
  - @kaiord/fit@10.4.0
  - @kaiord/tcx@10.4.0
  - @kaiord/zwo@10.4.0

## 10.3.0

### Patch Changes

- 791740f: `compareKRDs` (now exported) and `validateRoundTrip` compare structured workout steps: the step count, step vs repeat block, repeat counts, duration type and value, target type, unit and value, and intensity. Before, a workout round-trip compared only sessions, laps and records, so it passed even when a writer dropped or rewrote every step. Tolerances follow the round-trip guidelines (time ±1 s, power ±1 W, %FTP ±1, heart rate ±1 bpm, cadence ±1 rpm); counts, zones and categories must match exactly.

  Categorical mismatches are reported as violations with `tolerance: 0` and the real values in the new optional `expectedValue`/`actualValue` fields; `toleranceViolationSchema` now accepts a tolerance of 0, so a consumer validating violations with an older copy of the schema rejects these rows. The `kaiord validate` CLI and the `kaiord_round_trip_validate` MCP tool print those values instead of the numeric sentinel. `ToleranceChecker` gains an optional `checkPercentFtp`.

- Updated dependencies [791740f]
- Updated dependencies [28c51e2]
- Updated dependencies [1f39d02]
- Updated dependencies [0baa275]
- Updated dependencies [8119609]
- Updated dependencies [891f6e6]
- Updated dependencies [1c0e653]
- Updated dependencies [9199ae8]
  - @kaiord/core@10.3.0
  - @kaiord/fit@10.3.0
  - @kaiord/tcx@10.3.0
  - @kaiord/zwo@10.3.0

## 10.0.0

### Patch Changes

- 6025135: chore(deps): bump the minor-and-patch group across 1 directory with 47 updates
- 95da9fa: Internal code-reduction sweep: remove dead files, unused re-exports and types,
  consolidate genuine duplication, and drop redundant constructs across packages.

  No public API or runtime behavior change — every removed symbol was unused
  (grep-confirmed across the monorepo) and none belonged to a package's published
  `src/index.ts` surface. The `@kaiord/zwo` `zod` dependency is dropped (its only
  users were the deleted schemas). All test suites stay green and coverage is at
  or above baseline in every package.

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
- Updated dependencies [5618bf6]
- Updated dependencies [9de0335]
- Updated dependencies [fb4f13f]
- Updated dependencies [d777295]
- Updated dependencies [0841993]
- Updated dependencies [34e1a07]
- Updated dependencies [63c4cb6]
- Updated dependencies [a2a5b12]
- Updated dependencies [78c1866]
  - @kaiord/core@10.0.0
  - @kaiord/fit@10.0.0
  - @kaiord/tcx@10.0.0
  - @kaiord/zwo@10.0.0
  - @kaiord/garmin@10.0.0
  - @kaiord/garmin-connect@10.0.0

## 9.2.0

### Minor Changes

- 73a2ce4: feat(cli): semantic failure exit codes. A single typed `mapErrorToExitCode` replaces the previous divergent mappers and message-substring matching; new `ENVIRONMENT_ERROR` (missing bundled schema/dependency → reinstall hint) and `SERVICE_ERROR` (Garmin Connect API/network) codes mean environmental and external-service failures no longer collapse into `UNKNOWN_ERROR`. A single `FORMAT_REGISTRY` now sources the format vocabulary.

  fix(garmin): `WorkoutSummary.sport` now carries KRD sport vocabulary (via the sport mapper) instead of the raw Garmin `sportTypeKey`.

  Internal semantic hardening with no other behavior changes: lossy adapter conversions (zwo watts→%FTP, garmin truncation / unknown-enum / REPS, tcx-zwo intensity narrowing) now emit named `Lossy conversion:` warnings with named assumed/fallback constants; duplicated domain rules are single-sourced (fit bpm offset and zone bounds, fit FIT-timestamp helper, core health version gate, garmin-connect retry policy); core round-trip methods gained honest port-level names (`validateBinaryRoundTrip`/`validateKrdRoundTrip`) with deprecated FIT-named aliases; MCP tool errors carry a machine-readable `structuredContent.error` classification and `kaiord_get_recovery_status` reports `skipped`.

### Patch Changes

- 4f712ef: fix(tcx): cadence and pace targets now survive the TCX round-trip. The wired reader decodes native `Cadence_t`/`Speed_t` targets (previously degraded to `open`), running cadence converts between TCX steps-per-minute and KRD rpm (SPM = 2 × RPM) on both legs, and the writer matches the canonical `mps` pace unit. The orphaned parallel converter chain was removed.

  Internal hardening with no public API changes: mcp derives `BINARY_FORMATS` from `FORMAT_REGISTRY` and rejects unsupported `output_format` values with an explicit error; zwo/garmin logic-bearing mapper files are now converters with co-located tests; garmin-connect auth internals use pronounceable names; cli internals renamed.

- Updated dependencies [a0c22e6]
- Updated dependencies [73a2ce4]
- Updated dependencies [bad73d3]
- Updated dependencies [cfb1b06]
- Updated dependencies [4f712ef]
  - @kaiord/tcx@9.2.0
  - @kaiord/garmin@9.2.0
  - @kaiord/core@9.2.0
  - @kaiord/fit@9.2.0
  - @kaiord/zwo@9.2.0
  - @kaiord/garmin-connect@9.2.0

## 9.1.0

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

- dec32e9: Internal hardening: the CLI package now runs ESLint in CI (a missing
  `lint` script meant it never had), with all pre-existing violations
  fixed — including `cause` chaining on re-thrown filesystem errors and
  complexity-reducing helper extractions in the convert/diff/validate
  commands. No behavior or API changes.
- Updated dependencies [45a788a]
- Updated dependencies [2678d66]
  - @kaiord/core@9.1.0
  - @kaiord/fit@9.1.0
  - @kaiord/zwo@9.1.0
  - @kaiord/garmin@9.1.0
  - @kaiord/garmin-connect@9.1.0
  - @kaiord/tcx@9.1.0

## 9.0.0

### Patch Changes

- Updated dependencies [a015501]
- Updated dependencies [82a7467]
- Updated dependencies [275c221]
- Updated dependencies [d597cb4]
  - @kaiord/core@9.0.0
  - @kaiord/fit@9.0.0
  - @kaiord/tcx@9.0.0
  - @kaiord/zwo@9.0.0
  - @kaiord/garmin@9.0.0
  - @kaiord/garmin-connect@9.0.0

## 8.0.0

### Patch Changes

- Updated dependencies [581239f]
  - @kaiord/core@8.0.0
  - @kaiord/fit@8.0.0
  - @kaiord/garmin@8.0.0
  - @kaiord/garmin-connect@8.0.0
  - @kaiord/tcx@8.0.0
  - @kaiord/zwo@8.0.0

## 7.3.1

### Patch Changes

- 68660b5: Apply Prettier formatting to `cli/krd-converter.ts` (no behavior changes).

## 7.3.0

### Patch Changes

- 7eb9172: perf(cli, mcp): defer adapter loading via tsup splitting + dynamic imports

  CLI's `krd-converter.ts` and MCP's `format-registry.ts` no longer statically import all four format adapters (fit, tcx, zwo, garmin) at module load. Each `case` now `await import("@kaiord/<adapter>")` only the format the user requests. Combined with `splitting: true` in both tsup configs, this lets each invocation load only the requested adapter chunk at runtime. (The published package still contains the generated chunks for all adapters; the win is in cold-start runtime cost, which is what `total_js_bytes` measures because the metric counts every `.js` file in `dist/` regardless of which is dynamically imported — when one adapter is dropped from the eager dist, that chunk shrinks).

  Public API unchanged — both consumer-facing convert functions were already async. `cli` dist drops 4.5%; `mcp` grows 2.3% (per-chunk overhead, well within K007's 5% per-package tolerance). Net SPA monorepo-wide savings of −1,877 bytes from this change alone, contributing to a cumulative −93,176 byte (−3.86%) reduction in this PR.

- Updated dependencies [8aca79c]
  - @kaiord/garmin@7.3.0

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
  - @kaiord/fit@7.1.1
  - @kaiord/tcx@7.1.1
  - @kaiord/zwo@7.1.1
  - @kaiord/garmin@7.1.1
  - @kaiord/garmin-connect@7.1.1

## 7.0.0

### Major Changes

- 99271a8: Drop Node.js 20 support. Minimum required runtime is now Node.js 22.12.0.

  Node.js 20 reaches end-of-life on 30 April 2026. Upstream dependencies (cspell v10, jsdom 29.0.2, @eslint/js v10) have already dropped support. Bump your Node.js toolchain to 22.x (Maintenance LTS) or 24.x (Active LTS).

### Patch Changes

- Updated dependencies [99271a8]
  - @kaiord/core@7.0.0
  - @kaiord/fit@7.0.0
  - @kaiord/tcx@7.0.0
  - @kaiord/zwo@7.0.0
  - @kaiord/garmin@7.0.0
  - @kaiord/garmin-connect@7.0.0

## 6.0.0

### Patch Changes

- Updated dependencies [89896ab]
  - @kaiord/garmin-connect@6.0.0

## 5.0.0

### Patch Changes

- Updated dependencies [22f13a0]
  - @kaiord/garmin@5.0.0
  - @kaiord/garmin-connect@5.0.0

## 4.8.1

### Patch Changes

- 2bb0ffd: Internal: lint fixes, vitest config, and type import cleanup across adapter packages
- Updated dependencies [2bb0ffd]
  - @kaiord/fit@4.8.1
  - @kaiord/tcx@4.8.1
  - @kaiord/zwo@4.8.1
  - @kaiord/garmin@4.8.1
  - @kaiord/garmin-connect@4.8.1

## 4.7.0

### Minor Changes

- 35c927e: Add Garmin Connect integration to CLI and MCP with login, logout, list, and push commands/tools

## 4.5.3

### Patch Changes

- 6cc9ccb: Add comprehensive unit tests for target converters, duration converters, workout converters, and CLI utilities to close coverage gaps
- Updated dependencies [6cc9ccb]
  - @kaiord/fit@4.5.3
  - @kaiord/tcx@4.5.3
  - @kaiord/zwo@4.5.3
  - @kaiord/garmin@4.5.3

## 4.5.1

### Patch Changes

- 9dfe279: Extract validate command into directory structure and slim kaiord.ts
  - Split validate command into `validate/index.ts`, `types.ts`, `execute-validation.ts`, `format-results.ts`
  - Extract yargs configs for convert, validate, and diff commands
  - Fix logFormat inconsistency: use `"structured"` instead of `"json"`
  - Remove dead code (identical ternary branches) in kaiord.ts
  - kaiord.ts reduced from 290 to ~110 lines

- Updated dependencies [9dfe279]
  - @kaiord/garmin@4.5.1

## 4.5.0

### Patch Changes

- 2ab2077: Harden CLI path security by consolidating dangerous character detection into a single comprehensive regex
- Updated dependencies [2ab2077]
- Updated dependencies [2ab2077]
  - @kaiord/core@4.5.0
  - @kaiord/garmin@4.5.0

## 4.3.0

### Minor Changes

- 3cea716: feat(mcp): add MCP server package exposing Kaiord tools to AI agents
  - New `@kaiord/mcp` package with 6 tools, 3 resources, and 2 prompts for Claude Desktop/Code integration
  - Upgrade Zod from v3 to v4 across all packages (`z.uuid()`, `z.iso.datetime()`, native `z.toJSONSchema()`)
  - Remove `zod-to-json-schema` dependency in favor of native Zod v4 JSON schema generation

### Patch Changes

- Updated dependencies [3cea716]
  - @kaiord/core@4.3.0
  - @kaiord/fit@4.3.0
  - @kaiord/tcx@4.3.0
  - @kaiord/zwo@4.3.0
  - @kaiord/garmin@4.3.0

## 4.1.0

### Minor Changes

- 19a12ba: Add Garmin Connect API (GCN) format support with bidirectional KRD conversion, CLI integration, and web editor integration

### Patch Changes

- Updated dependencies [19a12ba]
  - @kaiord/garmin@4.1.0
  - @kaiord/core@4.1.0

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
  - @kaiord/fit@4.0.0
  - @kaiord/tcx@4.0.0
  - @kaiord/zwo@4.0.0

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

- Updated dependencies [9cfdf44]
- Updated dependencies [9cfdf44]
  - @kaiord/core@3.0.0
  - @kaiord/all@3.0.0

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
  - @kaiord/all@2.0.1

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
  - @kaiord/all@2.0.0

## 1.0.3

### Patch Changes

- a85f62b: Improve CLI UX with better error handling and consistency
  - Add semantic exit codes: DIFFERENCES_FOUND (10) for diff command, PARTIAL_SUCCESS (11) for batch operations
  - Fix diff command to use proper exit code semantics (10 = differences found, not an error)
  - Add -1/-2 aliases for diff command --file1/--file2 arguments
  - Validate mutual exclusivity of --output and --output-dir flags
  - Separate directory creation errors from file write errors for clearer debugging
  - Add actionable suggestions for common error patterns (file not found, permission denied, etc.)
  - Add config file discovery logging in verbose mode for all commands
  - Update validate command description to clarify FIT-only support

- Updated dependencies
- Updated dependencies [791d3b2]
  - @kaiord/core@1.0.3

## 1.0.2

### Patch Changes

- Automated release from commit 1dcb02097af637da6b253d0238fb46f872f5f801
- Updated dependencies
  - @kaiord/core@1.0.2

## 1.0.1

### Patch Changes

- Automated release from commit b9d70b4232c66c73581f860f0714d51763cc8aca
- Updated dependencies
  - @kaiord/core@1.0.1

## 1.0.0

### Major Changes

- **Production Release**: First stable release of @kaiord/cli
- Updated dependencies
  - @kaiord/core@1.0.0

All notable changes to the @kaiord/cli package will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2025-01-22

### Changed

- Version bump to align with core package updates

## [0.1.0] - 2025-01-22

### Added

#### Core Commands

- **Convert Command**: Convert workout files between FIT, KRD, TCX, and ZWO formats
  - Single file conversion with automatic format detection
  - Batch conversion support using glob patterns (e.g., `*.fit`)
  - Format override flags (`--input-format`, `--output-format`)
  - Progress indicators with ora spinners
  - Batch conversion summary with success/failure counts and timing

- **Validate Command**: Round-trip validation for data integrity verification
  - Automatic round-trip conversion (e.g., FIT → KRD → FIT)
  - Custom tolerance configuration via JSON file
  - Detailed tolerance violation reporting with field names, expected/actual values, and deviations

#### CLI Features

- Global installation support via npm/pnpm (`npm install -g @kaiord/cli`)
- Automatic format detection from file extensions (.fit, .krd, .tcx, .zwo)
- Comprehensive error handling with descriptive messages and exit codes
- Version flag (`--version`) displays current package version
- Help flag (`--help`) displays usage information and examples

#### Output Control

- **Verbosity Flags**:
  - `--verbose`: Detailed logging with debug information
  - `--quiet`: Suppress all output except errors
- **Output Formats**:
  - `--json`: Machine-readable JSON output to stdout
  - `--log-format pretty`: Colored terminal output with emoji prefixes
  - `--log-format json`: Structured JSON logs to stderr
- **Environment Detection**:
  - Automatic TTY detection for color/spinner control
  - CI environment detection (CI=true, NODE_ENV=production)
  - Automatic structured logging in non-interactive environments

#### Logging System

- Pretty terminal logger with chalk colors and emoji prefixes (ℹ, ⚠, ✖, 🐛)
- Structured JSON logger with winston for CI/CD pipelines
- Logger factory with automatic environment detection
- Configurable log levels (debug, info, warn, error)

#### Error Handling

- Comprehensive error formatting for terminal and JSON output
- Domain error type handling (FitParsingError, KrdValidationError, ToleranceExceededError)
- Helpful error messages with suggestions for common issues
- Proper exit codes:
  - 0: Success
  - 1: Invalid arguments, file not found, parsing error, validation error
  - 6: Tolerance exceeded (internal)

#### Utilities

- Format detector with Zod schema validation
- File handler with binary/text file support and glob pattern expansion
- Error formatter with pretty terminal and JSON output modes
- TTY detection helper for automatic feature toggling

### Testing

- **98 tests passing** across 8 test files
- **Unit tests**: Format detection, file handling, logger factory, error formatting
- **Integration tests**: Convert command, validate command, batch conversion
- **Smoke tests**: CLI help, version, invalid commands
- **Test coverage**: Comprehensive coverage of all core functionality
- **Test utilities**: Shared fixtures, CLI test helpers, temporary directory management

### Documentation

- Complete README.md with installation, usage, and troubleshooting guides
- Inline code documentation and JSDoc comments
- Example commands for all features
- Troubleshooting section for common issues

### Dependencies

- **Production**:
  - @kaiord/core (workspace:^) - Core conversion library
  - yargs (^17.7.2) - CLI argument parsing
  - chalk (^5.3.0) - Terminal colors
  - ora (^8.0.1) - Terminal spinners
  - winston (^3.11.0) - Structured logging
  - glob (^10.3.10) - File pattern matching
  - zod (^3.22.4) - Schema validation
- **Development**:
  - vitest (^1.2.0) - Testing framework
  - execa (^8.0.1) - CLI testing
  - tmp-promise (^3.0.3) - Temporary directories
  - strip-ansi (^7.1.0) - ANSI code removal for testing
  - license-checker (^25.0.1) - License compliance

### Package Configuration

- Configured for npm publishing at [@kaiord/cli](https://www.npmjs.com/package/@kaiord/cli)
- Public scoped package with MIT license
- Binary entry point: `kaiord` command
- Includes only dist/ directory in published package
- Pre-publish hooks: build and test
- License compliance checking with automated validation

### Build System

- tsup configuration with ESM output
- Shebang banner for CLI executable
- TypeScript strict mode compilation
- Source maps for debugging

## [Unreleased]

### Planned Features

- Watch mode for automatic file conversion on changes
- Config file support (.kaiordrc.json)
- Plugin system for custom format converters
- Interactive mode with prompts
- Diff command to compare workout files
- Merge command to combine workouts

---

## Release Notes

### Version 0.1.0 - Initial Release

This is the first public release of @kaiord/cli, providing a complete command-line interface for workout file conversion. The CLI wraps the @kaiord/core library with a user-friendly interface that supports both interactive terminal usage and CI/CD automation.

**Key Highlights:**

- ✅ Convert between FIT, KRD, TCX, and ZWO formats
- ✅ Batch conversion with glob patterns
- ✅ Round-trip validation with custom tolerances
- ✅ Beautiful terminal output with colors and spinners
- ✅ Structured JSON logging for CI/CD pipelines
- ✅ Comprehensive error handling and helpful messages
- ✅ 98 tests passing with high coverage
- ✅ Ready for npm publishing

**Installation:**

```bash
npm install -g @kaiord/cli
```

**Quick Start:**

```bash
# Convert a single file
kaiord convert --input workout.fit --output workout.krd

# Batch convert multiple files
kaiord convert --input "workouts/*.fit" --output-dir converted/

# Validate round-trip conversion
kaiord validate --input workout.fit
```

For detailed documentation, see the [README.md](./README.md).

---

[0.1.1]: https://github.com/pablo-albaladejo/kaiord/releases/tag/cli-v0.1.1
[0.1.0]: https://github.com/pablo-albaladejo/kaiord/releases/tag/cli-v0.1.0
