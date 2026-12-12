---
"@kaiord/core": minor
"@kaiord/gpx": patch
"@kaiord/trainingpeaks": patch
---

`@kaiord/core` exports `groupFindings` and its `LossFinding` type, the one way to turn the values a writer drops into Loss report items. The GPX and TrainingPeaks loss reporters use it instead of their own copies; their reports are unchanged.
