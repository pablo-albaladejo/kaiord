import { z } from "zod";

/** How much a Route climbs for its length, from gain per kilometre. */
export const reliefClassSchema = z.enum([
  "flat",
  "rolling",
  "hilly",
  "mountainous",
]);

export type ReliefClass = z.infer<typeof reliefClassSchema>;
