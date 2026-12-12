export { describeRoute } from "./domain/route/describe-route";
export type { ReliefClass } from "./domain/route/relief-class";
export { reliefClassSchema } from "./domain/route/relief-class";
export type {
  RouteDescription,
  RouteRelief,
  RouteShape,
} from "./domain/route/route-description";
export {
  routeDescriptionSchema,
  routeReliefSchema,
  routeShapeSchema,
} from "./domain/route/route-description";
export type { RouteStretch, StretchKind } from "./domain/route/route-stretch";
export {
  routeStretchSchema,
  stretchKindSchema,
} from "./domain/route/route-stretch";
export { MAX_ROUTE_LENGTH_M } from "./domain/route/route-thresholds";
export type {
  TerrainTrait,
  TerrainTraitId,
} from "./domain/route/terrain-trait";
export {
  TERRAIN_TRAIT_IDS,
  TERRAIN_TRAIT_LIST_VERSION,
  terrainTraitIdSchema,
  terrainTraitSchema,
} from "./domain/route/terrain-trait";
export type { RouteDescriptionRejection } from "./domain/types/route-errors";
export {
  createRouteDescriptionError,
  RouteDescriptionError,
} from "./domain/types/route-errors";
