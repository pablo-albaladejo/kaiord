import { z } from "zod";

import { reliefClassSchema } from "./relief-class";
import { stretchKindSchema } from "./route-stretch";

/**
 * The version of the Terrain trait list below. It changes whenever an
 * identifier is added, removed or redefined, so a stored description that
 * states an older version is known to need recomputing.
 */
export const TERRAIN_TRAIT_LIST_VERSION = 1;

/**
 * The closed list of Terrain traits a Route can be given from its own
 * path: its relief class, each kind of Stretch, and tight turns. These are
 * identifiers to match and translate, never text to show.
 */
export const terrainTraitIdSchema = z.enum([
  ...reliefClassSchema.options,
  ...stretchKindSchema.options,
  "tight_turns",
]);

export type TerrainTraitId = z.infer<typeof terrainTraitIdSchema>;

/** Every Terrain trait identifier of list version 1, in list order. */
export const TERRAIN_TRAIT_IDS: readonly TerrainTraitId[] =
  terrainTraitIdSchema.options;

/** A relief class says everything by being there: it has no measure. */
const reliefTraitSchema = z.object({
  id: reliefClassSchema,
  measure: z.never().optional(),
});

const stretchTraitSchema = z.object({
  id: stretchKindSchema,
  /** meters: the length of the longest Stretch of that kind */
  measure: z.number().positive(),
});

const turnsTraitSchema = z.object({
  id: z.literal("tight_turns"),
  /** how many tight turns the Route has */
  measure: z.number().int().positive(),
});

/**
 * One Terrain trait of a Route. Which `measure` it carries depends on its
 * identifier: a kind of Stretch always has one, `tight_turns` always has a
 * whole one, and a relief class never has one.
 */
export const terrainTraitSchema = z.discriminatedUnion("id", [
  reliefTraitSchema,
  stretchTraitSchema,
  turnsTraitSchema,
]);

export type TerrainTrait = z.infer<typeof terrainTraitSchema>;
