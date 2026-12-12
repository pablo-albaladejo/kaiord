import { z } from "zod";

/** What a Stretch is, from a closed list. */
export const stretchKindSchema = z.enum([
  "sustained_climb",
  "short_climb",
  "sustained_descent",
  "gentle_grade",
]);

export type StretchKind = z.infer<typeof stretchKindSchema>;

/**
 * A continuous part of a Route with one character of its own. Gradients
 * are in percent and signed: positive uphill, negative downhill.
 */
export const routeStretchSchema = z.object({
  kind: stretchKindSchema,
  /** meters from the start of the Route to where the Stretch begins */
  start: z.number().min(0),
  /** meters */
  length: z.number().positive(),
  /** altitude change over the whole Stretch, over its length */
  averageGradient: z.number(),
  /** the steepest gradient inside the Stretch, in the Stretch's direction */
  maxGradient: z.number(),
});

export type RouteStretch = z.infer<typeof routeStretchSchema>;
