---
"@kaiord/workout-spa-editor": minor
---

Bring a Platform export: health records read from its FIT files are counted per health kind (sleep, weight, HRV, daily wellness, body composition, stress), and both Convert only and Import handle them. Convert only turns them into KRD; a workout format that cannot hold a health record lists it instead. A JSON file that is not KRD, such as Garmin's health summaries, is listed as not read with that reason: Kaiord reads health records from FIT files only.
