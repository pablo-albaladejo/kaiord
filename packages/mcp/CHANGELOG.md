# @kaiord/mcp

## 10.6.0

### Patch Changes

- 1ff45ff: The MCP server's instructions describe the Kaiord SDK instead of a "fitness data framework". `@kaiord/garmin-connect` says it is an unofficial Garmin Connect client, not a Garmin API. The landing's data statement names every destination of the athlete's data, intervals.icu included, and says separately what Umami analytics records. The App's page description no longer says data never leaves the browser or that it syncs with Garmin and WHOOP: it sends workouts to Garmin Connect and reads WHOOP recovery and sleep. The docs home, getting started and converters pages drop "framework", "lossless" and "round-trip safe".
- Updated dependencies [6ed56a4]
- Updated dependencies [e1b6176]
- Updated dependencies [b11935e]
- Updated dependencies [222a105]
- Updated dependencies [1ff45ff]
  - @kaiord/core@10.6.0
  - @kaiord/garmin@10.6.0
  - @kaiord/fit@10.6.0
  - @kaiord/tcx@10.6.0
  - @kaiord/zwo@10.6.0
  - @kaiord/garmin-connect@10.6.0

## 10.5.1

### Patch Changes

- f6d9ee8: `kaiord_get_sleep_history`, `kaiord_get_weight_history` and `kaiord_get_hrv_history` no longer count a matching KRD that lacks the requested health entry in `total`, so `total` always matches the records the tool can return.

## 10.5.0

### Minor Changes

- e07e1c2: `createServer` takes an optional `logger`. Without it the server logs to stderr as before; a host where stderr is not private, such as a Cloudflare Worker, can pass a quiet one.
- 2fe08dc: New `missing-max-hr` error type. `kaiord_convert` to GCN and `kaiord_garmin_push` fail with it when a workout has `percent_max` heart-rate targets, because the tools don't take a max heart rate yet. The suggestion tells the agent to rewrite those targets as bpm. Before this change, the percentages were silently written to Garmin as bpm.
- e33503a: `createServer(options?)` now takes `toolset` (`"local"` by default, or `"remote"`), `version`, `formatSpec`, `krdSchema` and `fitWriter`. Called with no arguments it behaves as before. The `"remote"` toolset registers only the eight stateless tools, no prompts and three resources. Its schemas have no file-path parameters, and a call that sends one fails with an error naming it. It accepts only structured workouts. Importing the server module no longer reads any file; the `kaiord-mcp` bin reads the version, the format spec and the schema at startup. `kaiord_inspect` and `kaiord_round_trip_validate` accept `input_content` (base64 for FIT), and `kaiord_diff` accepts `content1`/`format1` and `content2`/`format2`. `kaiord_convert` to FIT without `output_file` returns the FIT bytes as base64 text instead of failing.

### Patch Changes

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

- 69dfb8c: **Behaviour change:** `kaiord_convert` to GCN and `kaiord_garmin_push` now fail with the new `missing-ftp` error type when the workout has percent-of-FTP power targets and no `ftp` parameter is given (a `MissingFtpError`); previously the percentages were silently written as watts. Pass the new optional `ftp` parameter (watts) to resolve them.

### Patch Changes

- aeb20cc: Bump `@modelcontextprotocol/sdk` from `^1.30.0` to `^1.32.1`, clearing a HIGH advisory on the SDK itself (GHSA-6qxp-vccf-f47h) plus a CRITICAL `proxy-addr` IP-spoofing advisory (GHSA-jqcg-44mw-7w3h) and several moderate `hono`/`ip-address`/`fast-uri` advisories reached transitively through the SDK's `express`, `@hono/node-server`, `express-rate-limit`, and `ajv` dependencies. No OAuth client code or HTTP client transports are used by this package, so the 1.31.0 OAuth-issuer-binding and 1.32.0 same-origin-redirect changes documented in the SDK's upgrade notes do not apply here.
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

## 10.2.0

### Patch Changes

- 1da8384: Internal code reduction, no behavior change.
- Updated dependencies [3b3f6be]
  - @kaiord/fit@10.2.0

## 10.1.0

### Patch Changes

- 38ed8d0: Sync `server.json` with the released 10.0.0 version and shorten its
  description to the MCP registry 100-character limit.
- Updated dependencies [23974fe]
- Updated dependencies [e33f860]
- Updated dependencies [07a4939]
- Updated dependencies [f3aed23]
- Updated dependencies [e872f82]
- Updated dependencies [3ef9b7f]
- Updated dependencies [74af51d]
- Updated dependencies [74af51d]
- Updated dependencies [06765f0]
- Updated dependencies [ec4b349]
  - @kaiord/core@10.1.0
  - @kaiord/fit@10.1.0
  - @kaiord/tcx@10.1.0
  - @kaiord/zwo@10.1.0

## 10.0.0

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

- 1ba4dc3: Internal code reduction, no behavior change.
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

### Patch Changes

- 73a2ce4: feat(cli): semantic failure exit codes. A single typed `mapErrorToExitCode` replaces the previous divergent mappers and message-substring matching; new `ENVIRONMENT_ERROR` (missing bundled schema/dependency → reinstall hint) and `SERVICE_ERROR` (Garmin Connect API/network) codes mean environmental and external-service failures no longer collapse into `UNKNOWN_ERROR`. A single `FORMAT_REGISTRY` now sources the format vocabulary.

  fix(garmin): `WorkoutSummary.sport` now carries KRD sport vocabulary (via the sport mapper) instead of the raw Garmin `sportTypeKey`.

  Internal semantic hardening with no other behavior changes: lossy adapter conversions (zwo watts→%FTP, garmin truncation / unknown-enum / REPS, tcx-zwo intensity narrowing) now emit named `Lossy conversion:` warnings with named assumed/fallback constants; duplicated domain rules are single-sourced (fit bpm offset and zone bounds, fit FIT-timestamp helper, core health version gate, garmin-connect retry policy); core round-trip methods gained honest port-level names (`validateBinaryRoundTrip`/`validateKrdRoundTrip`) with deprecated FIT-named aliases; MCP tool errors carry a machine-readable `structuredContent.error` classification and `kaiord_get_recovery_status` reports `skipped`.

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

## 9.0.0

### Major Changes

- a015501: KRD v2.0 — adds six health metrics (sleep, weight, HRV, daily wellness, body composition, stress) as first-class KRD types with bidirectional FIT adapter support.
  - **@kaiord/core**: new health sub-schemas (`sleepRecordSchema`, `weightMeasurementSchema`, `hrvSummarySchema`, `dailyWellnessSchema`, `bodyCompositionSchema`, `stressEpisodeSchema`); six new KRD `type` enum values (`sleep_record`, `weight_measurement`, `hrv_summary`, `daily_wellness`, `body_composition`, `stress_episode`); health sub-schemas enforce `version` ∈ `2.x` (root `krdSchema.version` remains `\d+\.\d+`).
  - **@kaiord/fit**: bidirectional converters for the six health metrics; seven new FIT message numbers registered (`WEIGHT_SCALE`, `MONITORING`, `MONITORING_INFO`, `SLEEP_LEVEL`, `HRV_STATUS_SUMMARY`, `HRV_VALUE`, `STRESS_LEVEL`, `BODY_COMPOSITION`); round-trip tests for sleep / weight / HRV / daily / stress against real Garmin fixtures (`test-fixtures/fit/`).
  - **@kaiord/tcx, @kaiord/zwo, @kaiord/garmin**: workout-only writers now throw `UnsupportedKrdTypeError` when fed a health KRD instead of silently discarding it. **Breaking** for callers that fed unsupported KRDs to these writers.
  - **@kaiord/mcp**: five new tools — `kaiord_get_health_summary`, `kaiord_get_sleep_history`, `kaiord_get_weight_history`, `kaiord_get_hrv_history`, `kaiord_get_recovery_status` — stateless, file-array input, parse FIT health files via the standard pipeline.
  - **@kaiord/workout-spa-editor**: Dexie v16 with six health repositories (`healthSleep`, `healthWeight`, `healthHrv`, `healthDaily`, `healthBodyComposition`, `healthStress`); Health Hub routes under `/health/*`; FIT health files now route to the health pipeline instead of being ignored.

### Minor Changes

- 275c221: feat(core): introduce MANAGED_DATA_REGISTRY single-source-of-truth for kaiord-managed data kinds; add deterministic external-id hash projection; tighten ManualHealthMetric and HealthKrdType to derive from ManagedDataType.

  Foundational for the integration-policy-per-profile-routing feature (PR 1 of 7). No runtime behavior change yet — subsequent PRs wire policy resolution, Dexie migration, and the Data Flows UI on top of this registry.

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

## 4.5.1

### Patch Changes

- 9dfe279: Replace non-null assertion with explicit guard in resolve-input.ts
- Updated dependencies [9dfe279]
  - @kaiord/garmin@4.5.1

## 4.4.0

### Minor Changes

- 61e2a85: feat(mcp): add kaiord_get_format_spec tool and server instructions for KRD discoverability

## 4.3.3

### Patch Changes

- 4e11d43: test(mcp): add build artifact test to detect shebang and ESM issues

## 4.3.2

### Patch Changes

- 3d404a1: fix(mcp): remove duplicate shebang that caused SyntaxError on npx

## 4.3.1

### Patch Changes

- af548fa: fix(mcp): republish with resolved workspace dependencies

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
