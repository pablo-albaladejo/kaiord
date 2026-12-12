---
"@kaiord/core": minor
"@kaiord/fit": minor
"@kaiord/tcx": minor
"@kaiord/zwo": minor
"@kaiord/garmin": minor
---

Writers report their losses: `@kaiord/core` adds the `LossReporter` port (`LossReport`, `LossItem`, `LossKind`) and `reportLosses(krd, contract)`, which reads what a format drops of a KRD from its Round-trip contract; `DeclaredField` gains an optional `loss`. `@kaiord/fit`, `@kaiord/tcx`, `@kaiord/zwo` and `@kaiord/garmin` export `fitLossReporter`, `tcxLossReporter`, `zwiftLossReporter` and `garminLossReporter`, each proven against a real trip through its writer and reader.
