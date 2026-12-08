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

- `RoutesPage.tsx` / `.test.tsx` — "Your routes", routed at `capabilityHome("routes")`. The test drives the screen on the real browser database with synthetic GPX (`test-utils/synthetic-gpx.ts`).
- `RoutesPage.add-several.test.tsx`, `RoutesPage.add-several.locale.test.tsx` — the same seam for adding several files at once: the files that fail, the message, the empty state, in English and Spanish (`test-utils/synthetic-gpx-batch.ts`).
- `Routes/AddRouteButton.tsx` — Add, the screen's one primary action: a button over a hidden GPX file input that takes several files.
- `Routes/use-add-route.ts` — calls the `addRoutes` use case through the persistence port and holds the reasons of the files that failed. Only a reason reaches the console, never a name or an exception's text.
- `Routes/RouteAddNotice.tsx` — how many files were not added and why, one line per reason; static wording from the `routes` dictionary, dismissible, replaced by the next Add.
- `Routes/RoutesEmptyState.tsx` — no Routes yet: tells the athlete how to add the first and points at Add.
- `Routes/RouteCard.tsx`, `Routes/format-route.ts` — the card (name, distance, shape, elevation gain, relief class) and its formatting.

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
