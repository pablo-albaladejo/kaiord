<!-- Parent: ../AGENTS.md -->
<!-- Generated: 2026-05-14 | Updated: 2026-05-14 -->

# `src/components/pages/`

## Purpose

Page components mounted by Wouter routes in `App.tsx`. Each page composes organisms + molecules and owns top-level page state (URL params, week selection, dialog visibility) through co-located `use-*.ts` hooks. Lazy-loaded; the Suspense fallback is `RouteSpinner`.

## Key Files

### Calendar page

- `CalendarPage.tsx` / `.test.tsx` — Wouter `Route` entry. Composes header, week grid, banners, dialogs.
- `CalendarPageView.tsx` — pure presentational shell.
- `CalendarHeader.tsx` / `.test.tsx` — week-nav header.
- `CalendarWeekGrid.tsx` / `.test.tsx` — 7-day grid (`MatchedSessionCard`, `WorkoutCard`, empty-day-dialog wiring).
- `CalendarDialogs.tsx` — schedule-date / empty-day dialog mounts.
- `CalendarEmptyBanners.tsx` — empty-week / no-profile banners.
- `DateBanner.tsx` — current-week label.
- `calendar-utils.ts` / `.test.ts` — date helpers local to the page.
- `calendar-buckets.ts` / `.test.ts` — buckets activities/workouts into calendar cells.
- `calendar-hooks.ts` — composed hook for the calendar's week data.
- `use-calendar-page.ts` / `.test.tsx` — top-level page hook.
- `use-calendar-state.ts` — page-local state (week id, dialog open).
- `use-calendar-buckets-memo.ts` — memoised bucketing.

### Library page

- `LibraryPage.tsx` / `.test.tsx` — the routed Library page and the only allowed importer of `Library/LibraryContent` (R-LibraryNoDualMount).
- `LibraryPageContent.tsx`, `LibraryPageHeader.tsx`, `LibraryPageGrid.tsx`, `LibraryPageCard.tsx` — sub-parts.
- `use-schedule-template.ts` / `.test.tsx` — schedule-from-library handler.
- `save-as-template.test.ts` — regression test for save-to-library.

### Routes page (the Routes Capability)

- `RoutesPage.tsx` / `.test.tsx` — "Your routes", routed at `capabilityHome("routes")`. Every `RoutesPage.*.test.tsx` drives the screen on the real browser database with synthetic GPX, through `test-utils/routes-page-harness.tsx` (one athlete, the page behind its Feature, `addRouteFiles` waits for Add before choosing files). Do not redeclare the athlete, the table clear or the render in a test file.
- `RoutesPage.add-several.test.tsx`, `RoutesPage.add-several.locale.test.tsx` — adding several files at once: the files that fail, the message, the empty state, in English and Spanish (`test-utils/synthetic-gpx-batch.ts`).
- `RoutesPage.terrain.test.tsx`, `RoutesPage.terrain.locale.test.tsx` — the Terrain traits and the Stretches table on the card, a Route without altitude, and a description from an older Terrain trait list: recomputed before it is shown, tried once when it cannot be (`test-utils/synthetic-terrain-gpx.ts`).
- `RoutesPage.profile.test.tsx`, `RoutesPage.profile.locale.test.tsx` — the elevation profile: the line, one mark per Stretch, and the pointer from the profile to the Stretches table for a screen reader.
- `RoutesPage.export-delete.test.tsx` — Export (the KRD file and its name), Delete with Undo, and a Delete that fails.
- `RoutesPage.stale-delete.test.tsx` — a Route deleted while its description is being worked out again stays deleted. It holds the lazy `@kaiord/core/route` import open with `vi.mock`, which works once per file: keep it the only test there.
- `Routes/AddRouteButton.tsx` — Add, the screen's one primary action: a button over a hidden GPX file input that takes several files. Both are disabled until the active athlete is known.
- `Routes/use-add-route.ts` — calls the `addRoutes` use case through the persistence port and holds the reasons of the files that failed. Only a reason reaches the console, never a name or an exception's text.
- `Routes/RouteAddNotice.tsx` — how many files were not added and why, one line per reason; static wording from the `routes` dictionary, dismissible, replaced by the next Add.
- `Routes/RoutesEmptyState.tsx` — no Routes yet: tells the athlete how to add the first and points at Add.
- `Routes/RouteCard.tsx` — one Route. It shows, in order: the name (or "Route without a name") with Export and Delete beside it; distance and shape; elevation gain and relief class when the relief is known, or a line saying the Route has no relief data; the elevation profile (known relief only); the Terrain traits, each with its measure; the Stretches table. Nothing below the name is shown until the description is current.
- `Routes/RouteTerrain.tsx` — everything on the card below the name, from one description. `Routes/RouteTraits.tsx` — the Terrain traits as a list (a relief class has no measure, tight turns a count, a kind of Stretch its longest). `Routes/RouteStretches.tsx` — the Stretches in Route order as a table: start, length, average gradient.
- `Routes/RouteProfile.tsx`, `Routes/RouteProfileMarks.tsx`, `Routes/route-profile-geometry.ts` — the elevation profile as inline SVG: altitude against distance, one band per Stretch told apart by lightness (the five hues mean training zones), and `aria-details` pointing at the Stretches table.
- `Routes/format-route.ts` — distances, lengths, gains and gradients in the athlete's locale, and `routeNameOf`.
- `Routes/use-current-description.ts` — the description to show. The stored one is a cache; one from an older Terrain trait list is worked out again through `application/routes/refresh-route-description.ts`, which re-reads and writes the Route in one transaction. The effect is keyed on the Route's id and the stored list version, never on the record: do not add the record to its dependencies. `@kaiord/core/route` is only ever `await import`ed here.
- `Routes/RouteActions.tsx` — Export and Delete on the card, each labelled with the Route's name for a screen reader.
- `Routes/export-route.ts` — hands the stored KRD over as a file named after the Route, or `route.krd` when its name leaves nothing a file name can keep.
- `Routes/use-delete-route-with-undo.tsx` — Delete removes the Route at once and shows an Undo toast for 10 s that writes the same record back; a Delete that fails says so with a static message and keeps the Route.

### Editor page

- `EditorPage.tsx` / `.test.tsx` — `/workout/new` and `/workout/:id` entry. Dispatches the new-workout surface via `render-new-workout-surface.tsx`.
- `EditorBody.tsx`, `EditorLoadingState.tsx` — sub-parts. (Send/keep state
  lives in `organisms/EditorStateRibbon/`, which replaced `EditorWorkflowBar`.)
- `render-new-workout-surface.tsx` — pure dispatcher that returns `<ScratchEditorSurface />` for `?source=scratch` and `<ImportDropzoneOverlay />` for `?action=import`. The two surfaces live under `organisms/` (see `../organisms/ScratchEditorSurface/`, `../organisms/ImportDropzoneOverlay/`).
- `use-editor-actions.ts` / `.test.ts` — editor-level action surface.
- `use-dialog-handlers.ts` — dialog open/close handlers used by `WorkoutSection`.
- `use-workout-record.ts` — load a workout record by id.
- `use-selected-activity.ts` / `.test.tsx` — current coaching-activity selection.
- `batch-prepare.ts` / `.test.ts`, `batch-process-one.ts`, `use-batch-runner.ts` / `.test.ts`, `use-batch-state.ts` / `.test.ts` — AI batch-conversion entry.

### Workout section (the in-editor body)

- `WorkoutSection.tsx` / `.test.tsx` (+ `.focus-integration.test.tsx`) — the editor's main scroll surface.

## Subdirectories

- `WorkoutSection/` — the editor body broken into per-concern files (handlers, hooks, selection hints, title, header, steps-list).

## For AI Agents

### Working In This Directory

1. **One Dexie live-query per page** is the rule. Pages compose multiple live-query hooks but each hook owns one query.
2. **Lazy-load pages.** `App.tsx` lazy-loads the three top-level pages; new pages must follow.
3. **Page-local state via hooks.** `use-<page>-state.ts` is the convention; don't put page-level state into the global store.
4. **Analytics:** `analytics.event(...)` + `analytics.pageView(path)` fire from `App.tsx`. Additional per-page events live in the page hook.

### Testing Requirements

- `.test.tsx` per page composed with `renderWithProviders` + an in-memory `PersistencePort`.
- Focus-integration tests pin the `WorkoutSection` focus-after-action behavior.

### Common Patterns

- Page = top-level component + `use-<page>-page.ts(x)` hook + view component (`<Page>View.tsx`) for presentational purity.

## Dependencies

### Internal

- `../organisms/*`, `../molecules/*`, `../atoms/*`.
- `../../hooks/*`, `../../store/*`, `../../application/*`.

### External

- `react`, `wouter`.

<!-- MANUAL: -->

`CalendarPage.tsx`, `LibraryPage.tsx`, and `EditorPage.tsx` are the only Wouter-mounted entries. Any page-like surface that lives elsewhere is a bug.
