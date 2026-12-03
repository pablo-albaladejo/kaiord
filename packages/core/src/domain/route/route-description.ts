import { z } from "zod";

import { routeStretchSchema } from "./route-stretch";

/** A Route is a loop when it ends close to where it starts. */
export const routeShapeSchema = z.enum(["loop", "point_to_point"]);

export type RouteShape = z.infer<typeof routeShapeSchema>;

/** How much a Route climbs for its length, from gain per kilometre. */
export const reliefClassSchema = z.enum([
  "flat",
  "rolling",
  "hilly",
  "mountainous",
]);

export type ReliefClass = z.infer<typeof reliefClassSchema>;

/**
 * The relief of a Route. It is `known` only when the file carries enough
 * altitude to speak for the whole Route; otherwise it is `unknown` and no
 * figure is given, because a figure from part of a Route would be a guess.
 */
export const routeReliefSchema = z.discriminatedUnion("status", [
  z.object({
    status: z.literal("known"),
    /** meters climbed */
    gain: z.number().min(0),
    /** meters descended, as a positive number */
    loss: z.number().min(0),
    /** meters climbed per kilometer of Route */
    gainPerKm: z.number().min(0),
    class: reliefClassSchema,
  }),
  z.object({ status: z.literal("unknown") }),
]);

export type RouteRelief = z.infer<typeof routeReliefSchema>;

/**
 * What `describeRoute` says about a Route. It is derived from the KRD
 * course every time and is never stored inside it.
 */
export const routeDescriptionSchema = z.object({
  /** meters */
  distance: z.number().positive(),
  shape: routeShapeSchema,
  relief: routeReliefSchema,
  /** in Route order, never overlapping; empty when relief is unknown */
  stretches: z.array(routeStretchSchema),
});

export type RouteDescription = z.infer<typeof routeDescriptionSchema>;
