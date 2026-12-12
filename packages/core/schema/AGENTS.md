<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-14 | Updated: 2026-05-14 -->

# schema

## Purpose

Published JSON Schema and XSD artifacts shipped with the `@kaiord/core` npm package (listed in `package.json`'s `files` array). Most JSON files are **generated** by `scripts/generate-schema.ts` from the Zod schemas in `src/domain/schemas/`; the XSDs are hand-maintained external specs vendored for offline validation by the `@kaiord/tcx` and `@kaiord/zwo` adapters.

## Key Files

| File                           | Description                                                                                                                                                     |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `krd.json`                     | GENERATED — JSON Schema for the full KRD envelope (`$id: https://kaiord.dev/schema/krd.json`), with `extensions.structured_workout` referencing `workout.json`. |
| `workout.json`                 | GENERATED — JSON Schema for the `Workout` shape that goes into `krd.extensions.structured_workout`.                                                             |
| `structured-workout-full.json` | GENERATED — self-contained inlined workout schema for LLM agents (sport/duration/target/intensity all expanded).                                                |
| `kaiord-extensions.xsd`        | Hand-maintained — XSD for custom `kaiord:*` extension elements injected into ZWO/TCX output.                                                                    |
| `TrainingCenterDatabasev2.xsd` | Vendored — official Garmin TCX v2 XSD used by the `@kaiord/tcx` validator.                                                                                      |
| `zwift-workout.xsd`            | Hand-maintained — XSD for Zwift's `.zwo` workout format used by the `@kaiord/zwo` validator.                                                                    |
| `krd/<version>/`               | FROZEN — the JSON Schema (`krd.json` + the `workout.json` it references) of each published KRD format version. Never edited, never regenerated.                 |

## For AI Agents

### Working In This Directory

- Do NOT hand-edit `krd.json`, `workout.json`, or `structured-workout-full.json`. They are regenerated on every build via the `prebuild` script (`pnpm generate:schema` → `scripts/generate-schema.ts`). Any manual edit will be overwritten.
- To change the published JSON Schema, edit the corresponding Zod schema under `src/domain/schemas/` (typically `krd/index.ts` or `workout.ts`), then run `pnpm generate:schema`.
- The XSD files (`kaiord-extensions.xsd`, `TrainingCenterDatabasev2.xsd`, `zwift-workout.xsd`) ARE hand-maintained and may be edited directly; the TCX XSD should mirror the upstream Garmin spec verbatim.

## Publishing a KRD format version

The `version` field of a KRD document is the KRD format version, independent of package semver. The published versions are listed once in `PUBLISHED_KRD_VERSIONS` (`src/domain/schemas/krd/format-version.ts`), oldest first, ending with `CURRENT_KRD_VERSION`, the version every writer stamps. Every published version keeps a frozen schema in `krd/<version>/` and one synthetic fixture per KRD type in `test-fixtures/krd/versions/<version>/<type>.krd`. `src/domain/validation/krd-compatibility.test.ts` validates every fixture against its own frozen schema, upcasts it with `upcastKrd` and validates the result against today's `krdSchema`.

Any change to what `krdSchema` accepts is a new format version: a new minor (`2.1`) when every older document stays valid, a new major (`3.0`) otherwise. Publish it in one change:

1. Change the Zod schema and run `pnpm generate:schema`.
2. Copy the generated `krd.json` and `workout.json` into `krd/<new>/`. From now on these copies are frozen: never edit or regenerate them, even after a Zod upgrade changes the generated output.
3. Set `CURRENT_KRD_VERSION` to `<new>`; `PUBLISHED_KRD_VERSIONS` keeps every older version and ends with it. Every writer picks the new version up from `CURRENT_KRD_VERSION`; no writer carries its own version string.
4. Add one synthetic fixture per KRD type the new frozen schema accepts, under `test-fixtures/krd/versions/<new>/`. Synthetic data only; never anyone's real export.
5. Add an upcast step for the previous version in `UPCAST_STEPS` (`src/domain/validation/upcast-krd.ts`). It returns a new document one version up and never mutates its input. For an additive minor the step only restamps `version`.
6. Add a changeset for `@kaiord/core` and every adapter whose output changes.
7. Publish it: add the specification page `packages/docs/formats/krd/<new>/index.md` (linking `https://kaiord.com/docs/schema/krd/<new>/krd.json`), a row in the "Format versions" table of `packages/docs/formats/krd.md` and of `docs/krd-format.md`, and the register entry for that row in `claims/docs.json`. The docs build copies every `krd/<version>/` to `https://kaiord.com/docs/schema/krd/<version>/` with that address as its `$id` (`packages/docs/scripts/publish-krd-schemas.mjs`); `packages/docs/scripts/publish-krd-schemas.test.mjs` fails while a frozen version has no page.

Never delete or edit a published version's frozen schema or fixtures to make a test pass. If an older fixture stops upcasting to valid current KRD, the change broke files people already have: fix the change or the upcast step.

<!-- MANUAL: -->
