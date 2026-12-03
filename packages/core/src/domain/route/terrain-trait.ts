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

/**
 * One Terrain trait of a Route. `measure` is present only on a trait that
 * needs one: for a kind of Stretch it is the length in meters of the
 * longest Stretch of that kind, and for `tight_turns` it is how many there
 * are. A relief class has none.
 */
export const terrainTraitSchema = z.object({
  id: terrainTraitIdSchema,
  measure: z.number().positive().optional(),
});

export type TerrainTrait = z.infer<typeof terrainTraitSchema>;
