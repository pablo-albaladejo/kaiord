---
status: accepted
---

# Kaiord's axis: the athlete's data is theirs, in and out

Kaiord had been described as a framework, an SDK for developers, and a place that gathers data scattered across Platforms. The owner settled one axis that every surface and every feature answers to: "All your training and health data is yours: the plan, what you did, your notes and your health. Bring it from anywhere, take it anywhere." It is for athletes who plan and manage their own training, with or without a coach; developers are a secondary audience, served by the Kaiord SDK.

What that fixes:

- **Four kinds of data, equal weight**: what the athlete planned (Coaching Activities and Workouts), what they did (Activities), their notes, and their health. None is a second-class export.
- **Bring**: a Platform's own export of the athlete's data (a ZIP or folder of FIT, TCX or ZWO files, such as Garmin's "Export your data") is read whole; the extensions are a shortcut, not the only way in.
- **Take**: everything leaves as KRD in one Full export, which loses nothing (0005); and as CSV, one file per kind with one row per item and its totals, optionally the per-second samples of one Activity; and to TrainingPeaks, FIT, TCX, ZWO, Garmin, intervals.icu (through its official API with the athlete's personal key) and GPX.
- **Storage is the athlete's choice**: Convert only, where nothing stays in the browser, or Import into the Kaiord App.
- **Losses are said before they happen**: before an export to a format that cannot carry everything, the athlete sees a Loss notice naming what will be dropped.

## Considered Options

- **Developer-first**, with Kaiord as an SDK and the App as its demo: rejected; developers remain served, but the promise is made to the athlete.
- **Aggregation**, gathering data scattered across Platforms into one view: rejected as the axis because it says nothing about getting the data back out; it survives as one consequence of "bring it from anywhere".

## Consequences

- Every public surface states this axis; the ones that still say "framework", aggregation or developer-first are rewritten.
- A kind of data the App can show but not take out completely is a gap against this record, not a missing nicety.
- No export to a lossy format happens without a Loss notice first.
- Convert only keeps nothing in the browser; a public sentence that says so points to a test that proves it, as every claim does.
