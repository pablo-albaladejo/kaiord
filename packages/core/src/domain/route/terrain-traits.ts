import type { RouteRelief } from "./route-description";
import type { RouteStretch } from "./route-stretch";
import { stretchKindSchema } from "./route-stretch";
import type { TerrainTrait } from "./terrain-trait";

const reliefTraits = (relief: RouteRelief): TerrainTrait[] =>
  relief.status === "known" ? [{ id: relief.class }] : [];

/** One trait per kind of Stretch present, measured by its longest Stretch. */
const stretchTraits = (stretches: RouteStretch[]): TerrainTrait[] =>
  stretchKindSchema.options.flatMap((kind) => {
    const lengths = stretches
      .filter((stretch) => stretch.kind === kind)
      .map(({ length }) => length);
    return lengths.length > 0
      ? [{ id: kind, measure: Math.max(...lengths) }]
      : [];
  });

const turnTraits = (tightTurns: number): TerrainTrait[] =>
  tightTurns > 0 ? [{ id: "tight_turns", measure: tightTurns }] : [];

/**
 * The Terrain traits of a Route, in the order of the trait list. A trait
 * the Route does not have is absent: there is no trait with a zero measure.
 */
export const terrainTraitsOf = (
  relief: RouteRelief,
  stretches: RouteStretch[],
  tightTurns: number
): TerrainTrait[] => [
  ...reliefTraits(relief),
  ...stretchTraits(stretches),
  ...turnTraits(tightTurns),
];
