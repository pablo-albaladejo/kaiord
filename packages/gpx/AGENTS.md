<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-12-03 | Updated: 2026-12-03 -->

# @kaiord/gpx

## Purpose

GPX format adapter for Kaiord. Reader only: a GPX text becomes a KRD of type `course`, version 2.1, whose top-level `track` holds the path (ADR 0007). It does not write GPX. XML is parsed with `fast-xml-parser`.

## Key Files

| File                                | Description                                                                                                                                                                                        |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/index.ts`                      | Public API: `gpxReader`, `createGpxReader(logger?)`, `MAX_GPX_CHARACTERS`, `MAX_GPX_POINTS`, and `GpxParsingError` / `createGpxParsingError` / `GpxParsingReason` re-exported from `@kaiord/core`. |
| `src/adapters/gpx-reader.ts`        | The reader. The order of its steps is the order of the rules: limits on the text, parse, choose paths, limit on the chosen points, read, path checks, warnings.                                    |
| `src/adapters/gpx-limits.ts`        | Size and point limits, checked on the raw text before the XML is parsed.                                                                                                                           |
| `src/adapters/gpx-outline.ts`       | `outlineGpx`: one linear pass over the raw text giving the root prefix, the points that will be read, and whether the elements nest.                                                               |
| `src/adapters/xml-tags.ts`          | `xmlTags`: the element tags of a text, skipping comments, character data, processing instructions and declarations.                                                                                |
| `src/adapters/gpx-names.ts`         | The namespace prefix of the root, and the GPX name of an element that carries it.                                                                                                                  |
| `src/adapters/gpx-xml.ts`           | `parseGpxXml`: parser options and the XML node types. Values stay text. Refuses a text whose outline says the elements do not nest.                                                                |
| `src/adapters/gpx-paths.ts`         | `chooseGpxPaths`: track points, or route points when the file has no track point.                                                                                                                  |
| `src/adapters/gpx-point.ts`         | One point: coordinates validated, `ele` read as optional altitude.                                                                                                                                 |
| `src/adapters/gpx-time.ts`          | `readGpxTime`: `metadata/time` as a UTC ISO datetime, or `undefined`.                                                                                                                              |
| `src/adapters/gpx-name.ts`          | Which name the course takes, and whether another name is left out.                                                                                                                                 |
| `src/adapters/gpx-dropped.ts`       | `findDroppedKinds`: the closed list of lossy-conversion kinds.                                                                                                                                     |
| `src/adapters/track-from-points.ts` | Joins the parts and computes cumulative `distance` with the core's `greatCircleDistance`.                                                                                                          |
| `src/adapters/course-from-gpx.ts`   | Builds the KRD course.                                                                                                                                                                             |
| `src/test-utils/build-gpx.ts`       | Builders for synthetic GPX texts (`gpx`, `trk`, `trkseg`, `trkptAt`, ...).                                                                                                                         |

## For AI Agents

### Working In This Directory

- **Depends on `@kaiord/core` only.** Anything about the Earth (distance, heading) and every error class lives in the core. Do not add a second distance function or a local error class here.
- **No file is refused for something a course does not need.** Only the path decides: not GPX, over a limit, fewer than two points, a coordinate that is missing, not a number or out of range, zero length. A bad `ele`, a bad `metadata/time` or a second name is left out and reported.
- **No loss is silent.** Content present in the file and not carried into the course is reported once per kind through `logger.warn`, with `{ kind }`. A new way to drop content needs a new entry in `DROPPED_KINDS` (`gpx-dropped.ts`), a label in `gpx-reader.ts`, a row in `README.md` and a case in `gpx-reader-lossy.test.ts`.
- **A refusal is a `GpxParsingError` with a `reason`.** A new rule needs a new `GpxParsingReason` in `packages/core/src/domain/types/gpx-errors.ts`. Each reason says one thing: do not reuse one for a neighbouring case.
- **Limits come before the parser.** `assertGpxSize` and `assertOutlineWithinLimit` run on the raw text so a huge file never reaches `fast-xml-parser`. Keep the scan in `xml-tags.ts` linear: it skips comments, CDATA and quoted values with `indexOf`, not with a lazy regex, and a closer that is missing ends the scan.
- **The outline counts a point only where `chooseGpxPaths` reads one**: `gpx/trk/trkseg/trkpt`, or `gpx/rte/rtept`. Change the two together. `assertFewEnoughPoints` repeats the bound on the groups the parser gave, because the outline and the parser are two readers: a stray quote in a DOCTYPE hides the rest of the text from the outline and not from the parser.
- **`fast-xml-parser` does not check that closing tags match** (5.11.2 pops the open element at any closing tag), so nesting is checked on the outline. Its own validator (`parse(xml, true)`) is not used: it also refuses a bare `&` in a name and a blank line before `<?xml`, which a course does not need, and a well-formed DOCTYPE with `>` in a quoted entity.
- **`transformTagName` must be idempotent.** The parser applies it twice to a self-closing element, so `gpxNameIn` only ever removes the root prefix.
- **Parsed values stay text** (`parseTagValue: false`): a name like `2026` must not become a number. Convert at the point of use and check `typeof`.
- **`metadata.created` is UTC.** The core accepts only an ISO datetime ending in `Z`; `readGpxTime` is the one place that decides what a GPX time becomes.
- Open questions recorded for the human reviewer, not to be changed in passing: where the GPX name is stored (`extensions.course.name`), and `metadata.created` falling back to the moment of reading.

### Testing Requirements

- Coverage: 80%.
- Test only at the `fromText` seam, with the reader injected: `fromText(text, createGpxReader(logger))`. No test imports a module under `adapters/` other than the reader and exported constants.
- Fixtures are synthetic: built with `src/test-utils/build-gpx.ts`, or the small files under `test-fixtures/gpx/`. No third-party GPX and no real athlete data.
- Expected distances are worked out by hand (see `STEP_METERS` in `build-gpx.ts`), never computed with the function under test.
- `it()` titles start with `should `; bodies carry `// Arrange`, `// Act`, `// Assert`.

## Dependencies

### Internal

- `@kaiord/core`: `TextReader`, `Logger`, `KRD`, `KRDTrack`, `greatCircleDistance`, `krdMetadataSchema`, `GpxParsingError`.

### External

- `fast-xml-parser`: XML parsing.

<!-- MANUAL: -->
