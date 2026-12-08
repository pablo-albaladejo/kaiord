---
"@kaiord/core": minor
---

`@kaiord/core/route` is a new entry point that holds the Route description alone: `describeRoute`, `routeDescriptionSchema`, `routeReliefSchema`, `routeShapeSchema`, `reliefClassSchema`, `routeStretchSchema`, `stretchKindSchema`, `terrainTraitSchema`, `terrainTraitIdSchema`, `TERRAIN_TRAIT_IDS`, `TERRAIN_TRAIT_LIST_VERSION`, `MAX_ROUTE_LENGTH_M`, `RouteDescriptionError`, `createRouteDescriptionError` and their types. It depends on `zod` and on nothing else of the core, so an application can load it only where a Route is described. `@kaiord/core` keeps exporting every one of them, and both entries share one copy of the code: a `RouteDescriptionError` thrown through one is an instance of the class exported by the other.
