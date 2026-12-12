<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-12-12 | Updated: 2026-12-12 -->

# @kaiord/gpx

## Purpose

GPX format adapter for Kaiord. Writes the track of a recorded activity (`records[]` with a position) as GPX 1.1, with a loss report for everything that is not the track and its times. XML is built with `fast-xml-parser`.

## Key Files

| File                                    | Description                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `src/index.ts`                          | Public API: `gpxWriter`, `createGpxWriter(logger?)`, `gpxLossReporter`, `hasGpxTrack`.            |
| `src/adapters/gpx-writer.ts`            | The writer: one `trkpt` per positioned record (`lat`, `lon`, `ele`, `time`), sport as `trk/type`. |
| `src/adapters/gpx-track.ts`             | `hasGpxTrack`, `placedRecordsOf`: what counts as a track.                                         |
| `src/adapters/gpx-refusal.ts`           | `assertHasGpxTrack`: a KRD with no track is refused with a `KrdValidationError`.                  |
| `src/adapters/gpx-loss-findings.ts`     | Every KRD part the file does not hold, as findings with their `LossKind` and dotted path.         |
| `src/adapters/gpx-loss-reporter.ts`     | `gpxLossReporter`: findings grouped per `LossKind`; `whole_item` when there is no track.          |
| `src/test-utils/build-activity.ts`      | Synthetic recorded activities (`buildActivity`, `placedRecord`, `unplacedRecord`).                |
| `src/test-utils/validate-gpx-schema.ts` | Validates a text against `schema/gpx-1.1.xsd` (Java subprocess; tests only).                      |
| `schema/gpx-1.1.xsd`                    | The official GPX 1.1 schema, vendored unchanged from topografix.com. Not published.               |

## For AI Agents

### Working In This Directory

- **Depends on `@kaiord/core` only.** Errors and `LossKind` live in the core.
- **The loss report and the file agree.** Carrying a new KRD value into the file means removing its finding in `gpx-loss-findings.ts`; `gpx-loss-honesty.test.ts` fails otherwise. A new concept needs a `LossKind` in `packages/core/src/ports/loss-report.ts` and a `lossNotice.items.<kind>` string in the App's `editor.json` (en and es).
- **Output validates against GPX 1.1.** Element order inside `trk` and `trkpt` follows the XSD (`type` before `trkseg`; `ele` before `time`).

### Testing Requirements

- Coverage: 80%.
- Test at the writer (`toText(krd, gpxWriter)`) and the reporter (`gpxLossReporter(krd)`).
- Fixtures are synthetic (`build-activity.ts`). No real athlete data.
- XSD validation needs Java (`xsd-schema-validator`, dev only), like `@kaiord/zwo`.
- `it()` titles start with `should `; bodies carry `// Arrange`, `// Act`, `// Assert`.

## Dependencies

### Internal

- `@kaiord/core`: `TextWriter`, `Logger`, `KRD`, `LossReporter`, `createKrdValidationError`.

### External

- `fast-xml-parser`: XML building.

<!-- MANUAL: -->
