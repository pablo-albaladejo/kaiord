---
"@kaiord/core": minor
"@kaiord/csv": patch
---

`@kaiord/core` exports `LOSS_KINDS`, every Loss kind in the order a Loss notice lists them (`LossKind` is derived from it), and `noLosses()`, the Loss report of a target that carries everything. `@kaiord/csv` orders its loss items by `LOSS_KINDS` instead of its own copy of the list; the order is unchanged.
