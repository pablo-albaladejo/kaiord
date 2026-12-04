---
"@kaiord/core": minor
---

`describeRoute(krd)` now lists the Route's `stretches`, in Route order and never overlapping. Each Stretch has a `kind`, its `start` in metres from the start of the Route, its `length` in metres, and its `averageGradient` and `maxGradient` in percent, positive uphill and negative downhill. The kinds are `sustained_climb` (at least 500 m averaging at least 3 %), `short_climb` (100 m to under 500 m averaging at least 4 %), `sustained_descent` (at least 500 m averaging at most −3 %) and `gentle_grade` (at least 200 m averaging from 1 % to under 3 %). The bands do not meet, so 2 km at 3.2 % is a sustained climb and nothing else. A flat interruption of up to 100 m does not end a Stretch as long as the whole still averages inside its band. A Route whose relief is `unknown` has no Stretches. `routeStretchSchema`, `stretchKindSchema` and the `RouteStretch` and `StretchKind` types are exported.
