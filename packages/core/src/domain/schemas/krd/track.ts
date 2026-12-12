import { z } from "zod";

/**
 * One point of a Route's path. It has no time: a planned Route was never
 * ridden, so a time here would be one nobody recorded.
 */
export const krdTrackPointSchema = z.object({
  /** degrees */
  lat: z.number().min(-90).max(90),
  /** degrees */
  lon: z.number().min(-180).max(180),
  /** meters from the first point, cumulative: never smaller than the point before */
  distance: z.number().min(0),
  /** meters */
  altitude: z.number().optional(),
});

/**
 * TypeScript type for a KRD track point, inferred from {@link krdTrackPointSchema}.
 */
export type KRDTrackPoint = z.infer<typeof krdTrackPointSchema>;

/**
 * Zod schema for KRD `track`: the ordered path of a Route, carried by a KRD
 * of type `course` from format version 2.1.
 *
 * @example
 * ```typescript
 * import { krdTrackSchema } from '@kaiord/core';
 *
 * const track = krdTrackSchema.parse([
 *   { lat: 40.0, lon: -3.0, distance: 0, altitude: 600 },
 *   { lat: 40.001, lon: -3.0, distance: 111.2 },
 * ]);
 * ```
 */
export const krdTrackSchema = z
  .array(krdTrackPointSchema)
  .min(2)
  .superRefine((points, ctx) => {
    points.forEach((point, i) => {
      const before = points[i - 1];
      if (!before || point.distance >= before.distance) return;
      ctx.addIssue({
        code: "custom",
        message: `Track point ${i} has distance ${point.distance}, smaller than the ${before.distance} of the point before it. Distance is cumulative and never decreases.`,
        path: [i, "distance"],
      });
    });
  });

/**
 * TypeScript type for a KRD track, inferred from {@link krdTrackSchema}.
 */
export type KRDTrack = z.infer<typeof krdTrackSchema>;
