# @kaiord/garmin-connect

## 10.6.0

### Patch Changes

- b11935e: The landing and the READMEs say only what the code makes true, and every claim on them points to its proof in the claims register (`claims/landing.json`, `claims/readme.json`). Kaiord is described as two products, the Kaiord SDK and the Kaiord App, and KRD as the SDK's internal canonical model. "No backend" and "nothing leaves your device" give way to the real statement: no accounts and no user data stored on Kaiord's servers, and data leaves the device only to destinations the athlete set up. "Lossless" and "round-trip safe" are withdrawn until each format has a Round-trip test. The landing's code example now imports `fromBinary` and `toText` from `@kaiord/core`, where they live.
- 1ff45ff: The MCP server's instructions describe the Kaiord SDK instead of a "fitness data framework". `@kaiord/garmin-connect` says it is an unofficial Garmin Connect client, not a Garmin API. The landing's data statement names every destination of the athlete's data, intervals.icu included, and says separately what Umami analytics records. The App's page description no longer says data never leaves the browser or that it syncs with Garmin and WHOOP: it sends workouts to Garmin Connect and reads WHOOP recovery and sleep. The docs home, getting started and converters pages drop "framework", "lossless" and "round-trip safe".
- Updated dependencies [6ed56a4]
- Updated dependencies [b11935e]
- Updated dependencies [222a105]
  - @kaiord/core@10.6.0
  - @kaiord/garmin@10.6.0

## 10.5.0

### Patch Changes

- 2fe08dc: `push` now rethrows `MissingMaxHeartRateError` unwrapped, as it already does for `MissingFtpError`. A `percent_max` heart-rate target pushed without a max heart rate is reported as a caller input error instead of a retryable `ServiceApiError` ("retry later"). The error name is checked as well, so a second copy of `@kaiord/core` is still recognised.
- Updated dependencies [2fe08dc]
- Updated dependencies [414f931]
- Updated dependencies [2fe08dc]
- Updated dependencies [2fe08dc]
  - @kaiord/core@10.5.0
  - @kaiord/garmin@10.5.0

## 10.4.0

### Minor Changes

- 69dfb8c: **Behaviour change:** `push(krd)` of a workout with percent-of-FTP power targets now rejects with `MissingFtpError` before any request is sent unless an FTP is passed as `push(krd, { ftpWatts })`; previously the percentages reached Garmin Connect as watts. With `ftpWatts` they are sent as the right watts.

### Patch Changes

- Updated dependencies [69dfb8c]
- Updated dependencies [69dfb8c]
- Updated dependencies [aa47f14]
- Updated dependencies [aa47f14]
  - @kaiord/core@10.4.0
  - @kaiord/garmin@10.4.0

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

- fb4f13f: Internal code reduction, no behavior change.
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
- Updated dependencies [9de0335]
- Updated dependencies [d777295]
- Updated dependencies [0841993]
- Updated dependencies [63c4cb6]
- Updated dependencies [a2a5b12]
- Updated dependencies [78c1866]
  - @kaiord/core@10.0.0
  - @kaiord/garmin@10.0.0

## 9.2.0

### Patch Changes

- 73a2ce4: feat(cli): semantic failure exit codes. A single typed `mapErrorToExitCode` replaces the previous divergent mappers and message-substring matching; new `ENVIRONMENT_ERROR` (missing bundled schema/dependency → reinstall hint) and `SERVICE_ERROR` (Garmin Connect API/network) codes mean environmental and external-service failures no longer collapse into `UNKNOWN_ERROR`. A single `FORMAT_REGISTRY` now sources the format vocabulary.

  fix(garmin): `WorkoutSummary.sport` now carries KRD sport vocabulary (via the sport mapper) instead of the raw Garmin `sportTypeKey`.

  Internal semantic hardening with no other behavior changes: lossy adapter conversions (zwo watts→%FTP, garmin truncation / unknown-enum / REPS, tcx-zwo intensity narrowing) now emit named `Lossy conversion:` warnings with named assumed/fallback constants; duplicated domain rules are single-sourced (fit bpm offset and zone bounds, fit FIT-timestamp helper, core health version gate, garmin-connect retry policy); core round-trip methods gained honest port-level names (`validateBinaryRoundTrip`/`validateKrdRoundTrip`) with deprecated FIT-named aliases; MCP tool errors carry a machine-readable `structuredContent.error` classification and `kaiord_get_recovery_status` reports `skipped`.

- 4f712ef: fix(tcx): cadence and pace targets now survive the TCX round-trip. The wired reader decodes native `Cadence_t`/`Speed_t` targets (previously degraded to `open`), running cadence converts between TCX steps-per-minute and KRD rpm (SPM = 2 × RPM) on both legs, and the writer matches the canonical `mps` pace unit. The orphaned parallel converter chain was removed.

  Internal hardening with no public API changes: mcp derives `BINARY_FORMATS` from `FORMAT_REGISTRY` and rejects unsupported `output_format` values with an explicit error; zwo/garmin logic-bearing mapper files are now converters with co-located tests; garmin-connect auth internals use pronounceable names; cli internals renamed.

- Updated dependencies [73a2ce4]
- Updated dependencies [bad73d3]
- Updated dependencies [cfb1b06]
- Updated dependencies [4f712ef]
  - @kaiord/garmin@9.2.0
  - @kaiord/core@9.2.0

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

- Updated dependencies [45a788a]
- Updated dependencies [2678d66]
  - @kaiord/core@9.1.0
  - @kaiord/garmin@9.1.0

## 9.0.0

### Patch Changes

- Updated dependencies [a015501]
- Updated dependencies [82a7467]
- Updated dependencies [275c221]
- Updated dependencies [d597cb4]
  - @kaiord/core@9.0.0
  - @kaiord/garmin@9.0.0

## 8.0.0

### Patch Changes

- Updated dependencies [581239f]
  - @kaiord/core@8.0.0
  - @kaiord/garmin@8.0.0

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
  - @kaiord/garmin@7.1.1

## 7.0.0

### Major Changes

- 99271a8: Drop Node.js 20 support. Minimum required runtime is now Node.js 22.12.0.

  Node.js 20 reaches end-of-life on 30 April 2026. Upstream dependencies (cspell v10, jsdom 29.0.2, @eslint/js v10) have already dropped support. Bump your Node.js toolchain to 22.x (Maintenance LTS) or 24.x (Active LTS).

### Patch Changes

- Updated dependencies [99271a8]
  - @kaiord/core@7.0.0
  - @kaiord/garmin@7.0.0

## 6.0.0

### Major Changes

- 89896ab: Redesign Garmin auth provider with separated concerns
  - **TokenManager**: encapsulated token state with generation counter, best-effort persistence, and subscriber-pattern concurrent refresh
  - **Retry wrapper**: `withRetry(fetchFn)` with exponential backoff and full jitter for transient failures (429, 5xx, network errors)
  - **Two fetch paths**: raw fetch for SSO login (no retry), retry-wrapped fetch for API calls
  - **Auth provider decoupled**: no longer creates/returns HTTP client; accepts TokenManager as dependency
  - **HTTP client refactored**: receives narrowed `TokenReader` type; uses token generation to prevent redundant refreshes on concurrent 401s
  - **Client factory**: sync `createGarminConnectClient()` with `await client.init()` for token auto-restore; returns named `GarminConnectClient` type

  BREAKING: `createGarminAuthProvider` signature changed, `createGarminConnectClient` returns new shape, `GarminHttpClient` no longer public.

## 5.0.0

### Patch Changes

- Updated dependencies [22f13a0]
  - @kaiord/garmin@5.0.0

## 4.9.0

### Patch Changes

- 23c788c: feat: natural language to Garmin Connect web integration
  - Add AI workout generation UI with multi-provider support (Anthropic, OpenAI, Google)
  - Add Garmin Connect push flow via self-hostable Lambda proxy
  - Add Settings panel with AI provider, Garmin credentials, and privacy tabs
  - Add LLM eval suite with 22 curated benchmarks
  - Add Playwright E2E tests for AI generation, Garmin push, and settings flows
  - Add @kaiord/infra package for self-hostable AWS CDK stack

- Updated dependencies [23c788c]
  - @kaiord/core@4.9.0

## 4.8.1

### Patch Changes

- 2bb0ffd: Internal: lint fixes, vitest config, and type import cleanup across adapter packages
- Updated dependencies [2bb0ffd]
  - @kaiord/garmin@4.8.1

## 4.6.0

### Minor Changes

- 7a7a4fe: Add @kaiord/garmin-connect package: Garmin Connect API client with SSO authentication, workout listing, and workout pushing via KRD format
