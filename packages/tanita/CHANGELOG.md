# @kaiord/tanita

## 10.6.0

### Patch Changes

- b11935e: The landing and the READMEs say only what the code makes true, and every claim on them points to its proof in the claims register (`claims/landing.json`, `claims/readme.json`). Kaiord is described as two products, the Kaiord SDK and the Kaiord App, and KRD as the SDK's internal canonical model. "No backend" and "nothing leaves your device" give way to the real statement: no accounts and no user data stored on Kaiord's servers, and data leaves the device only to destinations the athlete set up. "Lossless" and "round-trip safe" are withdrawn until each format has a Round-trip test. The landing's code example now imports `fromBinary` and `toText` from `@kaiord/core`, where they live.
- Updated dependencies [6ed56a4]
- Updated dependencies [b11935e]
- Updated dependencies [222a105]
  - @kaiord/core@10.6.0

## 10.5.2

### Patch Changes

- Updated dependencies [b482dfe]
  - @kaiord/core@10.5.2

## 10.5.0

### Patch Changes

- Updated dependencies [2fe08dc]
  - @kaiord/core@10.5.0

## 10.4.0

### Patch Changes

- Updated dependencies [69dfb8c]
- Updated dependencies [aa47f14]
  - @kaiord/core@10.4.0

## 10.3.0

### Patch Changes

- Updated dependencies [791740f]
- Updated dependencies [8119609]
  - @kaiord/core@10.3.0

## 10.1.2

### Patch Changes

- Updated dependencies [4e1e2f7]
  - @kaiord/core@10.1.2

## 10.1.0

### Minor Changes

- a66396b: Add the `@kaiord/tanita` package: a pure, offline adapter that parses the
  MyTANITA "export-csv" body-composition export into KRD health documents. Each
  measurement row becomes one KRD carrying a `weight` measurement and/or a
  `bodyComposition` snapshot under `extensions.health` (mapping `Weight (kg)`,
  `BMI`, `Body Fat (%)`, `Visc Fat`, `Muscle Mass (kg)`, `Bone Mass (kg)`,
  `BMR (kcal)`, and `Body Water (%)`). Missing `-` cells become `undefined`
  (never `0`), and the naive local `Date` is anchored to UTC as ISO 8601.
  Segmental muscle/fat, muscle quality, metabolic age, physique rating, and
  heart-rate columns are intentionally deferred (no KRD home yet).

### Patch Changes

- Updated dependencies [23974fe]
- Updated dependencies [e33f860]
- Updated dependencies [07a4939]
- Updated dependencies [ec4b349]
  - @kaiord/core@10.1.0
