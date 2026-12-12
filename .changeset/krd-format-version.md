---
"@kaiord/core": minor
"@kaiord/fit": minor
"@kaiord/tcx": minor
"@kaiord/zwo": minor
"@kaiord/garmin": minor
"@kaiord/tanita": patch
"@kaiord/trainingpeaks": patch
"@kaiord/mcp": patch
---

The KRD format version is declared once. `CURRENT_KRD_VERSION` (`"2.0"`) and `PUBLISHED_KRD_VERSIONS` (`"1.0"`, `"2.0"`) come from `@kaiord/core`, with `parseKrdVersion` and `compareKrdVersions`. Every KRD the SDK writes is stamped with `CURRENT_KRD_VERSION`, so workouts, activities and courses read from FIT, TCX, ZWO and GCN now say `"2.0"` where they said `"1.0"`. Their shape is unchanged.

New `upcastKrd(input)` reads a KRD document of any published format version as a current one. It returns a new, validated document and never mutates its input. `validateKrd` is unchanged.

Each published format version has a frozen JSON Schema in `schema/krd/<version>/krd.json`, shipped with the package. `schema/krd.json` is still generated from the current schema.
